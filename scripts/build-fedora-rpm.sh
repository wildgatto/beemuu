#!/usr/bin/env bash
# Build a native Fedora .rpm for BeeEmUu from any Linux host (e.g. Ubuntu server)
# using Podman (auto-selecting runc when installed) or Docker.
# Outputs the finished .rpm into dist/fedora/.
#
# Usage:
#   ./scripts/build-fedora-rpm.sh [--fedora 45] [--rebuild-image] [--skip-tests]

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FEDORA_VERSION="${FEDORA_VERSION:-45}"
REBUILD_IMAGE=0
SKIP_TESTS=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --fedora)
      FEDORA_VERSION="$2"
      shift 2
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
      sed -n '2,8p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -n "${CONTAINER_RUNTIME:-}" ]]; then
  RUNTIME="$CONTAINER_RUNTIME"
elif command -v podman >/dev/null 2>&1; then
  RUNTIME="podman"
elif command -v docker >/dev/null 2>&1; then
  RUNTIME="docker"
else
  echo "Error: neither podman nor docker found in PATH." >&2
  exit 1
fi

container_cmd() {
  if [[ "${RUNTIME}" == "podman" ]]; then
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
    "${RUNTIME}" "$@"
  fi
}

IMAGE_TAG="beemuu-fedora-rpm:f${FEDORA_VERSION}"
OUT_DIR="${REPO_ROOT}/dist/fedora"
mkdir -p "${OUT_DIR}"

if [[ "${REBUILD_IMAGE}" -eq 1 ]] || ! container_cmd image inspect "${IMAGE_TAG}" >/dev/null 2>&1; then
  echo "==> Building Fedora ${FEDORA_VERSION} builder image (${IMAGE_TAG}) with ${RUNTIME}..."
  container_cmd build \
    --build-arg "FEDORA_VERSION=${FEDORA_VERSION}" \
    -f "${REPO_ROOT}/scripts/Dockerfile.fedora-rpm" \
    -t "${IMAGE_TAG}" \
    "${REPO_ROOT}/scripts"
fi

MOUNT_OPT="rw"
if [[ "${RUNTIME}" == "podman" ]]; then
  MOUNT_OPT="rw,Z"
fi

echo "==> Running native Fedora ${FEDORA_VERSION} RPM build..."
container_cmd run --rm \
  -v "${REPO_ROOT}:/src:${MOUNT_OPT}" \
  -v "beemuu-f${FEDORA_VERSION}-cargo:/usr/local/cargo/registry" \
  -v "beemuu-f${FEDORA_VERSION}-target:/target-fedora" \
  -e "CARGO_TARGET_DIR=/target-fedora" \
  -e "SKIP_TESTS=${SKIP_TESTS}" \
  -e "FEDORA_VERSION=${FEDORA_VERSION}" \
  "${IMAGE_TAG}" \
  bash -euo pipefail -c '
    cd /src
    if [[ ! -d node_modules ]]; then
      npm install
    fi
    if [[ "${SKIP_TESTS}" != "1" ]]; then
      cargo test --manifest-path src-tauri/Cargo.toml
      npm run test:js
    fi
    npm run tauri build -- --bundles rpm --config '\''{"bundle":{"createUpdaterArtifacts":false}}'\''
    RPM_FILE="$(ls -t /target-fedora/release/bundle/rpm/BeeEmUu-*.rpm | head -n 1)"
    echo "==> Verifying bundled m54_ms45.toml inside ${RPM_FILE}..."
    rpm -qlp "${RPM_FILE}" | grep -E "m54_ms45\.toml$"
    OUT_NAME="$(basename "${RPM_FILE}" .rpm).fc${FEDORA_VERSION}.rpm"
    cp -f "${RPM_FILE}" "/src/dist/fedora/${OUT_NAME}"
    echo "==> Wrote /src/dist/fedora/${OUT_NAME}"
  '

echo "==> Done. RPMs in ${OUT_DIR}:"
ls -lh "${OUT_DIR}"/*.rpm
