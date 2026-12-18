#!/usr/bin/env bash
# Unified multi-distro package builder for BeeEmUu on an Ubuntu build server.
# Builds:
#   - ubuntu   (.deb)        natively via Tauri
#   - fedora   (.rpm)        natively via Tauri (or in a Fedora container with --fedora-container)
#   - appimage (.AppImage)   natively via Tauri
#   - cachyos  (.pkg.tar.zst) in an Arch container via podman (--runtime runc) or docker
# Outputs all finished packages into dist/<target>/.
#
# Usage:
#   ./scripts/build-packages.sh --all
#   ./scripts/build-packages.sh --targets ubuntu,fedora,cachyos,appimage
#   ./scripts/build-packages.sh --targets fedora,cachyos --skip-tests
#   ./scripts/build-packages.sh --targets fedora --fedora-container --fedora 45

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGETS="ubuntu,fedora,cachyos,appimage"
FEDORA_VERSION="${FEDORA_VERSION:-45}"
FEDORA_CONTAINER=0
REBUILD_IMAGE=0
SKIP_TESTS=0
TESTS_RAN=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --all)
      TARGETS="ubuntu,fedora,cachyos,appimage"
      shift
      ;;
    --targets)
      TARGETS="$2"
      shift 2
      ;;
    --fedora)
      FEDORA_VERSION="$2"
      shift 2
      ;;
    --fedora-container)
      FEDORA_CONTAINER=1
      shift
      ;;
    --rebuild-image)
      REBUILD_IMAGE=1
      shift
      ;;
    --skip-tests)
      SKIP_TESTS=1
      shift
      ;;
    -h|--help)
      sed -n '2,15p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

detect_runtime() {
  if [[ -n "${CONTAINER_RUNTIME:-}" ]]; then
    echo "$CONTAINER_RUNTIME"
  elif command -v podman >/dev/null 2>&1; then
    echo "podman"
  elif command -v docker >/dev/null 2>&1; then
    echo "docker"
  else
    echo ""
  fi
}

# Build container command array; when using podman, prefer runc if installed
# (avoids crun OCI runtime spec mismatches on Ubuntu hosts).
container_cmd() {
  local runtime="$1"
  shift
  if [[ "${runtime}" == "podman" ]]; then
    local oci_rt="${PODMAN_RUNTIME:-}"
    if [[ -z "${oci_rt}" ]] && command -v runc >/dev/null 2>&1; then
      oci_rt="$(command -v runc)"
    fi
    if [[ -n "${oci_rt}" ]]; then
      podman --runtime "${oci_rt}" "$@"
    else
      podman "$@"
    fi
  else
    "${runtime}" "$@"
  fi
}

run_host_tests_once() {
  if [[ "${SKIP_TESTS}" -eq 0 && "${TESTS_RAN}" -eq 0 ]]; then
    cd "${REPO_ROOT}"
    cargo test --manifest-path src-tauri/Cargo.toml
    npm run test:js
    TESTS_RAN=1
  fi
}

build_ubuntu_deb() {
  echo "=== [ubuntu] Building native .deb ==="
  mkdir -p "${REPO_ROOT}/dist/ubuntu"
  run_host_tests_once
  cd "${REPO_ROOT}"
  npm run tauri build -- --bundles deb --config '{"bundle":{"createUpdaterArtifacts":false}}'
  cp -f src-tauri/target/release/bundle/deb/*.deb "${REPO_ROOT}/dist/ubuntu/"
}

build_appimage() {
  echo "=== [appimage] Building portable .AppImage ==="
  mkdir -p "${REPO_ROOT}/dist/appimage"
  run_host_tests_once
  cd "${REPO_ROOT}"
  NO_STRIP=true npm run tauri build -- --bundles appimage --config '{"bundle":{"createUpdaterArtifacts":false}}'
  cp -f src-tauri/target/release/bundle/appimage/*.AppImage "${REPO_ROOT}/dist/appimage/"
}

build_fedora_rpm() {
  if [[ "${FEDORA_CONTAINER}" -eq 1 ]]; then
    echo "=== [fedora] Building Fedora ${FEDORA_VERSION} .rpm (container) ==="
    local flags=(--fedora "${FEDORA_VERSION}")
    [[ "${REBUILD_IMAGE}" -eq 1 ]] && flags+=(--rebuild-image)
    [[ "${SKIP_TESTS}" -eq 1 ]] && flags+=(--skip-tests)
    "${REPO_ROOT}/scripts/build-fedora-rpm.sh" "${flags[@]}"
    return
  fi

  echo "=== [fedora] Building native .rpm on host ==="
  mkdir -p "${REPO_ROOT}/dist/fedora"
  run_host_tests_once
  cd "${REPO_ROOT}"
  npm run tauri build -- --bundles rpm --config '{"bundle":{"createUpdaterArtifacts":false}}'
  local rpm_file
  rpm_file="$(ls -t src-tauri/target/release/bundle/rpm/BeeEmUu-*.rpm | head -n 1)"
  if command -v bsdtar >/dev/null 2>&1; then
    echo "==> Verifying bundled m54_ms45.toml inside ${rpm_file}..."
    bsdtar -tf "${rpm_file}" | grep -E "m54_ms45\.toml$"
  elif command -v rpm >/dev/null 2>&1; then
    echo "==> Verifying bundled m54_ms45.toml inside ${rpm_file}..."
    rpm -qlp "${rpm_file}" | grep -E "m54_ms45\.toml$"
  fi
  cp -f "${rpm_file}" "${REPO_ROOT}/dist/fedora/"
}

build_arch_pkg() {
  echo "=== [cachyos/arch] Building native .pkg.tar.zst ==="
  local runtime
  runtime="$(detect_runtime)"
  if [[ -z "${runtime}" ]]; then
    echo "Error: podman or docker required for Arch/CachyOS container build." >&2
    exit 1
  fi

  local image_tag="beemuu-arch-pkg:latest"
  mkdir -p "${REPO_ROOT}/dist/arch"

  if [[ "${REBUILD_IMAGE}" -eq 1 ]] || ! container_cmd "${runtime}" image inspect "${image_tag}" >/dev/null 2>&1; then
    echo "==> Building Arch/CachyOS builder image (${image_tag}) with ${runtime}..."
    container_cmd "${runtime}" build -f "${REPO_ROOT}/scripts/Dockerfile.arch-pkg" -t "${image_tag}" "${REPO_ROOT}/scripts"
  fi

  local mount_opt="rw"
  local extra_run_flags=()
  if [[ "${runtime}" == "podman" ]]; then
    mount_opt="rw,Z"
    extra_run_flags+=(--userns=keep-id)
  fi

  container_cmd "${runtime}" run --rm "${extra_run_flags[@]}" \
    -v "${REPO_ROOT}:/src:${mount_opt}" \
    -v "beemuu-arch-cargo:/home/builder/.cargo/registry" \
    -v "beemuu-arch-target:/target-arch" \
    -e "CARGO_TARGET_DIR=/target-arch" \
    -e "SKIP_TESTS=${SKIP_TESTS}" \
    "${image_tag}" \
    bash -euo pipefail -c '
      cd /src
      if [[ ! -d node_modules ]]; then
        npm install
      fi
      if [[ "${SKIP_TESTS}" != "1" ]]; then
        cargo test --manifest-path src-tauri/Cargo.toml
        npm run test:js
      fi
      npm run build:auto-update
      cargo build --release --manifest-path src-tauri/Cargo.toml
      PKGVER="$(node -e "console.log(require(\"./src-tauri/tauri.conf.json\").version)")"
      WORKDIR="$(mktemp -d)"
      cp /src/scripts/PKGBUILD.arch "${WORKDIR}/PKGBUILD"
      cd "${WORKDIR}"
      BEEEMUU_PKGVER="${PKGVER}" BEEEMUU_SRC="/src" BEEEMUU_BIN="/target-arch/release/beeemuu" makepkg -f --noconfirm
      cp -f "${WORKDIR}"/beeemuu-*.pkg.tar.zst /src/dist/arch/
      rm -rf "${WORKDIR}"
    '
}

IFS=',' read -r -a TARGET_LIST <<< "${TARGETS}"
for raw in "${TARGET_LIST[@]}"; do
  t="$(echo "${raw}" | tr '[:upper:]' '[:lower:]' | xargs)"
  case "${t}" in
    ubuntu|deb)
      build_ubuntu_deb
      ;;
    appimage)
      build_appimage
      ;;
    fedora|rpm)
      build_fedora_rpm
      ;;
    fedora-container)
      FEDORA_CONTAINER=1 build_fedora_rpm
      ;;
    cachyos|arch|pkg)
      build_arch_pkg
      ;;
    "")
      ;;
    *)
      echo "Unknown target: ${t} (valid: ubuntu, fedora, fedora-container, cachyos/arch, appimage)" >&2
      exit 1
      ;;
  esac
done

echo ""
echo "==> Build summary (dist/):"
find "${REPO_ROOT}/dist" -maxdepth 2 -type f -exec ls -lh {} +
