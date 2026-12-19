"use strict";

/* Factory BMW ISTA+ E85 Reference Library (Component Locations, Pinouts & Guides).
 * Extracted directly from BMW Rheingold xmlvalueprimitive_ENGB.sqlite & xmlvalueprimitive_OTHER.sqlite.
 * Pure CSP-safe JavaScript — zero external dependencies.
 */
(function (root) {
  const E85_ISTA_LOCATIONS = [
  {
    "id": "200000482869202",
    "graphicId": "GR_EO_E85_12_0001",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "M119a, X17140",
    "m54Compatible": true
  },
  {
    "id": "200000483984402",
    "graphicId": "GR_EO_E85_12_0002",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "R10, X11400",
    "m54Compatible": true
  },
  {
    "id": "200000485493402",
    "graphicId": "GR_EO_E85_12_0018",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X60541, A8680, X8680, X60531, X6021, A2076, X18326, X64101, X64102",
    "m54Compatible": true
  },
  {
    "id": "200000483590602",
    "graphicId": "GR_EO_E85_12_0019",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "K6300, K6327, X6327, X6300",
    "m54Compatible": true
  },
  {
    "id": "200000484388602",
    "graphicId": "GR_EO_E85_12_0020",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "A6000, X60005, X60004, X60003, X60002, X60001",
    "m54Compatible": true
  },
  {
    "id": "200000485335202",
    "graphicId": "GR_EO_E85_12_0021",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "K6325, X6325",
    "m54Compatible": true
  },
  {
    "id": "200000483696402",
    "graphicId": "GR_EO_E85_12_0024",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X6410, X6960, X6961, X6962, X6458, X6459, X6460",
    "m54Compatible": true
  },
  {
    "id": "200000483054002",
    "graphicId": "GR_EO_E85_12_0025",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "A8680, F01-F05",
    "m54Compatible": true
  },
  {
    "id": "200000484685602",
    "graphicId": "GR_EO_E85_12_0029",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X10808, X10809",
    "m54Compatible": true
  },
  {
    "id": "200000483472802",
    "graphicId": "GR_EO_E85_12_0030",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "A6009, X60194, X60193, X60191, X60192",
    "m54Compatible": true
  },
  {
    "id": "200000483615602",
    "graphicId": "GR_EO_E85_12_0031",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "A13663, X3507, X13663",
    "m54Compatible": true
  },
  {
    "id": "200000483415802",
    "graphicId": "GR_EO_E85_12_0032",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X1893, X1894",
    "m54Compatible": true
  },
  {
    "id": "200000483867402",
    "graphicId": "GR_EO_E85_12_0035",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X6966, X6968, X6460, X6835, X6051, X6811, X6011",
    "m54Compatible": true
  },
  {
    "id": "200000484574402",
    "graphicId": "GR_EO_E85_12_0036",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X10109, X6810, X6815, X10808, X10809, X18831, X18832",
    "m54Compatible": true
  },
  {
    "id": "200000483730802",
    "graphicId": "GR_EO_E85_12_0037",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "M135, X1800",
    "m54Compatible": true
  },
  {
    "id": "200000484958402",
    "graphicId": "GR_EO_E85_12_0038",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "A70010, X70014, X70011",
    "m54Compatible": true
  },
  {
    "id": "200000483519402",
    "graphicId": "GR_EO_E85_12_0040",
    "group": "12",
    "groupLabel": "12 — Engine Electrical (E85)",
    "components": "X70013",
    "m54Compatible": true
  },
  {
    "id": "200000484651202",
    "graphicId": "GR_EO_E85_1246_0001",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "G6524, X6524, Y2a, X8099",
    "m54Compatible": false
  },
  {
    "id": "200000484018002",
    "graphicId": "GR_EO_E85_1246_0002",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "A8683, X8683, F0001",
    "m54Compatible": false
  },
  {
    "id": "200000483830802",
    "graphicId": "GR_EO_E85_1246_0003",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "A2076, X18326, X64101, X64102",
    "m54Compatible": false
  },
  {
    "id": "200000483885402",
    "graphicId": "GR_EO_E85_1246_0004",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "K6326, X6326, K6300, X6300",
    "m54Compatible": false
  },
  {
    "id": "200000483234202",
    "graphicId": "GR_EO_E85_1246_0005",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "X2401, X60541",
    "m54Compatible": false
  },
  {
    "id": "200000485489402",
    "graphicId": "GR_EO_E85_1246_0006",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "X60531, X10109, X6810, X6815",
    "m54Compatible": false
  },
  {
    "id": "200000483682002",
    "graphicId": "GR_EO_E85_1246_0007",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "A8680, X8680, F01-F05, A8582, X8582, F001",
    "m54Compatible": false
  },
  {
    "id": "200000485682002",
    "graphicId": "GR_EO_E85_1246_0008",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "X6356, X6357, X6960, X6962, X6963",
    "m54Compatible": false
  },
  {
    "id": "200000485032202",
    "graphicId": "GR_EO_E85_1246_0009",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "X6966, X6968, X6460, X6835, X6051, X6011",
    "m54Compatible": false
  },
  {
    "id": "200000484666002",
    "graphicId": "GR_EO_E85_1246_0011",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "K6316, X6316",
    "m54Compatible": false
  },
  {
    "id": "2000010683408302",
    "graphicId": "GR_EO_E85_1246_0012",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "A6000, X60004, X60005, X60006, X60007",
    "m54Compatible": false
  },
  {
    "id": "2000010683408402",
    "graphicId": "GR_EO_E85_1246_0013",
    "group": "1246",
    "groupLabel": "12 — Engine Electrical (4-Cyl)",
    "components": "A6000, X60001, X60002, X60003",
    "m54Compatible": false
  },
  {
    "id": "200000486162802",
    "graphicId": "GR_EO_E85_12M54_0001",
    "group": "12M54",
    "groupLabel": "12 — Engine Electrical (M54 / MS45)",
    "components": "X6965",
    "m54Compatible": true
  },
  {
    "id": "200000484140802",
    "graphicId": "GR_EO_E85_12M54_0002",
    "group": "12M54",
    "groupLabel": "12 — Engine Electrical (M54 / MS45)",
    "components": "X8089",
    "m54Compatible": true
  },
  {
    "id": "200000483139802",
    "graphicId": "GR_EO_E85_12M54_0003",
    "group": "12M54",
    "groupLabel": "12 — Engine Electrical (M54 / MS45)",
    "components": "X6011",
    "m54Compatible": true
  },
  {
    "id": "200000483549602",
    "graphicId": "GR_EO_E85_12N46_0014",
    "group": "12N46",
    "groupLabel": "12 — Engine Electrical (N46)",
    "components": "X06810, X6965",
    "m54Compatible": false
  },
  {
    "id": "200000484393202",
    "graphicId": "GR_EO_E85_12N52_0001",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "K6539, X6539",
    "m54Compatible": false
  },
  {
    "id": "200000485234402",
    "graphicId": "GR_EO_E85_12N52_0002",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X60554, X60555, A8685, X8685, X64108",
    "m54Compatible": false
  },
  {
    "id": "200000483992002",
    "graphicId": "GR_EO_E85_12N52_0003",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X10109, X6810, X6815, X10808, X10809",
    "m54Compatible": false
  },
  {
    "id": "200000484421202",
    "graphicId": "GR_EO_E85_12N52_0004",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6038, X6460, X6960, X6961",
    "m54Compatible": false
  },
  {
    "id": "200000485133402",
    "graphicId": "GR_EO_E85_12N52_0005",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6962, X6463, X6461, X6462",
    "m54Compatible": false
  },
  {
    "id": "200000483562802",
    "graphicId": "GR_EO_E85_12N52_0006",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6866, X8090, X8091",
    "m54Compatible": false
  },
  {
    "id": "200000484217402",
    "graphicId": "GR_EO_E85_12N52_0007",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6964, X6356, X6357",
    "m54Compatible": false
  },
  {
    "id": "200000482993802",
    "graphicId": "GR_EO_E85_12N52_0009",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6358",
    "m54Compatible": false
  },
  {
    "id": "200000484804802",
    "graphicId": "GR_EO_E85_12N52_0010",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X6411",
    "m54Compatible": false
  },
  {
    "id": "200000486004002",
    "graphicId": "GR_EO_E85_12N52_0011",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "A8685, X8685, F010",
    "m54Compatible": false
  },
  {
    "id": "200000485025002",
    "graphicId": "GR_EO_E85_12N52_0012",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X06810",
    "m54Compatible": false
  },
  {
    "id": "200000484446802",
    "graphicId": "GR_EO_E85_12N52_0013",
    "group": "12N52",
    "groupLabel": "12 — Engine Electrical (N52)",
    "components": "X8090",
    "m54Compatible": false
  },
  {
    "id": "200000485466802",
    "graphicId": "GR_EO_E85_12S54_0001",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "M6506, X6506",
    "m54Compatible": false
  },
  {
    "id": "200000485535402",
    "graphicId": "GR_EO_E85_12S54_0002",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "X6410, X6461, X6830, X6831",
    "m54Compatible": false
  },
  {
    "id": "200000485726802",
    "graphicId": "GR_EO_E85_12S54_0003",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "X6962, X6963, X6964",
    "m54Compatible": false
  },
  {
    "id": "200000484489002",
    "graphicId": "GR_EO_E85_12S54_0004",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "K6300, K6327, X6327, X6300",
    "m54Compatible": false
  },
  {
    "id": "200000484958602",
    "graphicId": "GR_EO_E85_12S54_0005",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "A2076, X18326, 64102, X64101, X6054",
    "m54Compatible": false
  },
  {
    "id": "200000485461402",
    "graphicId": "GR_EO_E85_12S54_0006",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "X6475, X9641",
    "m54Compatible": false
  },
  {
    "id": "200000483445002",
    "graphicId": "GR_EO_E85_12S54_0007",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "X6460, X6960, X6961, X6021, X6011, X6053",
    "m54Compatible": false
  },
  {
    "id": "200000483498402",
    "graphicId": "GR_EO_E85_12S54_0008",
    "group": "12S54",
    "groupLabel": "12 — Engine Electrical (S54)",
    "components": "A8680, X8680, F01, F02, F03, F04, F05",
    "m54Compatible": false
  },
  {
    "id": "200000485027202",
    "graphicId": "GR_EO_E85_24_0001",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "Y8505, X8505",
    "m54Compatible": true
  },
  {
    "id": "200000483356402",
    "graphicId": "GR_EO_E85_24_0002",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "Y19, X1178, X14002, X1600, X1599, X14002, X1561, S224, S227a",
    "m54Compatible": true
  },
  {
    "id": "200000483220602",
    "graphicId": "GR_EO_E85_24_0003",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "B6574, X6574, X6572, X60532, X6461, X6573",
    "m54Compatible": true
  },
  {
    "id": "2000010126816102",
    "graphicId": "GR_EO_E85_24_0004",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "B6572, B6573",
    "m54Compatible": true
  },
  {
    "id": "200000485948202",
    "graphicId": "GR_EO_E85_24_0005",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "Y8616, X8616",
    "m54Compatible": true
  },
  {
    "id": "200000485481202",
    "graphicId": "GR_EO_E85_24_0006",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "Y6975, X6975",
    "m54Compatible": true
  },
  {
    "id": "200000485824402",
    "graphicId": "GR_EO_E85_24_0007",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "Y6563, X6563, Y6561, X6561",
    "m54Compatible": true
  },
  {
    "id": "200000484813002",
    "graphicId": "GR_EO_E85_24_0008",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "B6571, X6571, Y6562, X6562, Y6564, X6564",
    "m54Compatible": true
  },
  {
    "id": "200000485499802",
    "graphicId": "GR_EO_E85_24_0009",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "A134, X14137, E82, X1599",
    "m54Compatible": true
  },
  {
    "id": "2000014049903602",
    "graphicId": "GR_EO_E85_24_0010",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "A8681, F1a, K6318, X6318, X8681",
    "m54Compatible": true
  },
  {
    "id": "200000482883602",
    "graphicId": "GR_EO_E85_24_0011",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "I01091, X5050, I01092, X01187",
    "m54Compatible": true
  },
  {
    "id": "200000482882402",
    "graphicId": "GR_EO_E85_24_0012",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "S805, X13635, S805a",
    "m54Compatible": true
  },
  {
    "id": "200000484341002",
    "graphicId": "GR_EO_E85_24_0013",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "S602, X5050",
    "m54Compatible": true
  },
  {
    "id": "200000485246202",
    "graphicId": "GR_EO_E85_24_0015",
    "group": "24",
    "groupLabel": "24 — Automatic Transmission (EGS / 5HP19)",
    "components": "S8532, X8532",
    "m54Compatible": true
  },
  {
    "id": "200000484686802",
    "graphicId": "GR_EO_E85_32_0001",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "G5, X01004",
    "m54Compatible": true
  },
  {
    "id": "200000483348202",
    "graphicId": "GR_EO_E85_32_0002",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A158, X10336, X13355",
    "m54Compatible": true
  },
  {
    "id": "200000484274802",
    "graphicId": "GR_EO_E85_32_0003",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A157, X10335, X13353",
    "m54Compatible": true
  },
  {
    "id": "200000484585402",
    "graphicId": "GR_EO_E85_32_0004",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A501, X13756, X10325, X10326, A150a",
    "m54Compatible": true
  },
  {
    "id": "200000485245402",
    "graphicId": "GR_EO_E85_32_0005",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "I01096, X01188, X60233, X60234, A60233",
    "m54Compatible": true
  },
  {
    "id": "200000483718402",
    "graphicId": "GR_EO_E85_32_0006",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "S559, X19565",
    "m54Compatible": true
  },
  {
    "id": "200000485575602",
    "graphicId": "GR_EO_E85_32_0007",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A2a, X11175, I01086",
    "m54Compatible": true
  },
  {
    "id": "200000483017802",
    "graphicId": "GR_EO_E85_32_0008",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "X1884, G15b, S49, X742",
    "m54Compatible": true
  },
  {
    "id": "200000485242602",
    "graphicId": "GR_EO_E85_32_0009",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "G30, X13351, G31, X13352",
    "m54Compatible": true
  },
  {
    "id": "200000483094002",
    "graphicId": "GR_EO_E85_32_0010",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "G6, X782",
    "m54Compatible": true
  },
  {
    "id": "200000485591002",
    "graphicId": "GR_EO_E85_32_0011",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "X256, A163, X744, X10341, X160, M23",
    "m54Compatible": true
  },
  {
    "id": "200000484592802",
    "graphicId": "GR_EO_E85_32_0012",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "X159, X10340, A162, X257",
    "m54Compatible": true
  },
  {
    "id": "200000484212602",
    "graphicId": "GR_EO_E85_32_0015",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B11521, X11521",
    "m54Compatible": true
  },
  {
    "id": "200000484370002",
    "graphicId": "GR_EO_E85_32_0016",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B11520, X11520",
    "m54Compatible": true
  },
  {
    "id": "200000483594202",
    "graphicId": "GR_EO_E85_32_0017",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A174a, X10688",
    "m54Compatible": true
  },
  {
    "id": "200000483874202",
    "graphicId": "GR_EO_E85_32_0018",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "A173a, X10473",
    "m54Compatible": true
  },
  {
    "id": "200000483383402",
    "graphicId": "GR_EO_E85_32_0020",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B10509a, X11512",
    "m54Compatible": true
  },
  {
    "id": "200000483669602",
    "graphicId": "GR_EO_E85_32_0021",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B10508a, X11520",
    "m54Compatible": true
  },
  {
    "id": "200000483699202",
    "graphicId": "GR_EO_E85_32_0022",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "G14b, X1883, M21, X18313, S47, X747",
    "m54Compatible": true
  },
  {
    "id": "200000483029602",
    "graphicId": "GR_EO_E85_32_0023",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "X18314, M23, A163, X256, X10341, X160",
    "m54Compatible": true
  },
  {
    "id": "200000485442202",
    "graphicId": "GR_EO_E85_32_0024",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B78a, X1885",
    "m54Compatible": true
  },
  {
    "id": "200000484966402",
    "graphicId": "GR_EO_E85_32_0025",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "X16705, X16708, A12a, X1441",
    "m54Compatible": true
  },
  {
    "id": "200000484547802",
    "graphicId": "GR_EO_E85_32_0026",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "B79a, X1886",
    "m54Compatible": true
  },
  {
    "id": "200000484238602",
    "graphicId": "GR_EO_E85_32_0027",
    "group": "32",
    "groupLabel": "32 — Steering / EPS / LWS",
    "components": "I01098, X01069, I01099, X01068, X01002",
    "m54Compatible": true
  },
  {
    "id": "200000483094202",
    "graphicId": "GR_EO_E85_34_0001",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B9801, X61035",
    "m54Compatible": true
  },
  {
    "id": "200000485257402",
    "graphicId": "GR_EO_E85_34_0002",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "A68, X1658",
    "m54Compatible": true
  },
  {
    "id": "200000484993002",
    "graphicId": "GR_EO_E85_34_0003",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "X337, X18146",
    "m54Compatible": true
  },
  {
    "id": "200000484258602",
    "graphicId": "GR_EO_E85_34_0004",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B3",
    "m54Compatible": true
  },
  {
    "id": "200000484487602",
    "graphicId": "GR_EO_E85_34_0005",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "X18145, X13395",
    "m54Compatible": true
  },
  {
    "id": "200000483642602",
    "graphicId": "GR_EO_E85_34_0006",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B1",
    "m54Compatible": true
  },
  {
    "id": "200000484794202",
    "graphicId": "GR_EO_E85_34_0007",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B16a, B2",
    "m54Compatible": true
  },
  {
    "id": "200000484124202",
    "graphicId": "GR_EO_E85_34_0008",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B18a, X111",
    "m54Compatible": true
  },
  {
    "id": "200000483209802",
    "graphicId": "GR_EO_E85_34_0009",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "X170, Y16, X1748, B76a, X1747, A65a, X18303",
    "m54Compatible": true
  },
  {
    "id": "200000483008002",
    "graphicId": "GR_EO_E85_34_0010",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "B4",
    "m54Compatible": true
  },
  {
    "id": "200000485993402",
    "graphicId": "GR_EO_E85_34_0011",
    "group": "34",
    "groupLabel": "34 — Brakes / DSC Mk60",
    "components": "Y19, X8513",
    "m54Compatible": true
  },
  {
    "id": "200000483449802",
    "graphicId": "GR_EO_E85_36_0001",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B45b",
    "m54Compatible": true
  },
  {
    "id": "200000483931402",
    "graphicId": "GR_EO_E85_36_0002",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B43b",
    "m54Compatible": true
  },
  {
    "id": "200000483121402",
    "graphicId": "GR_EO_E85_36_0003",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B44b",
    "m54Compatible": true
  },
  {
    "id": "200000483898202",
    "graphicId": "GR_EO_E85_36_0004",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B47b",
    "m54Compatible": true
  },
  {
    "id": "200000483175802",
    "graphicId": "GR_EO_E85_36_0005",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "X10834, B46a, X10815",
    "m54Compatible": true
  },
  {
    "id": "200000483051602",
    "graphicId": "GR_EO_E85_36_0006",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B45a, X18037",
    "m54Compatible": true
  },
  {
    "id": "200000482975202",
    "graphicId": "GR_EO_E85_36_0007",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B44a, X18038",
    "m54Compatible": true
  },
  {
    "id": "200000485086802",
    "graphicId": "GR_EO_E85_36_0008",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "A85a, X18034",
    "m54Compatible": true
  },
  {
    "id": "200000484878202",
    "graphicId": "GR_EO_E85_36_0009",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B47a, X18041",
    "m54Compatible": true
  },
  {
    "id": "200000485163202",
    "graphicId": "GR_EO_E85_36_0010",
    "group": "36",
    "groupLabel": "36 — Wheels / RPA / RDC",
    "components": "B43a, X18040",
    "m54Compatible": true
  },
  {
    "id": "200000485713202",
    "graphicId": "GR_EO_E85_51_0001",
    "group": "51",
    "groupLabel": "51 — Body Equipment",
    "components": "M16, X312",
    "m54Compatible": true
  },
  {
    "id": "200000484656602",
    "graphicId": "GR_EO_E85_51_0002",
    "group": "51",
    "groupLabel": "51 — Body Equipment",
    "components": "S167a, X1191, X138, M17a, X311",
    "m54Compatible": true
  },
  {
    "id": "200000485350402",
    "graphicId": "GR_EO_E85_51_0003",
    "group": "51",
    "groupLabel": "51 — Body Equipment",
    "components": "X19527, H58, X18188, S204, X1295",
    "m54Compatible": true
  },
  {
    "id": "200000484254402",
    "graphicId": "GR_EO_E85_51_0004",
    "group": "51",
    "groupLabel": "51 — Body Equipment",
    "components": "M92, X13103",
    "m54Compatible": true
  },
  {
    "id": "200000485521002",
    "graphicId": "GR_EO_E85_52_0005",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "S56, X604",
    "m54Compatible": true
  },
  {
    "id": "200000484533202",
    "graphicId": "GR_EO_E85_52_0006",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "X10218, X01009, A113",
    "m54Compatible": true
  },
  {
    "id": "200000482883802",
    "graphicId": "GR_EO_E85_52_0007",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "M61a, X7350, M60a, X7340, M59a, X7370, M58a, X7360",
    "m54Compatible": true
  },
  {
    "id": "200000484535202",
    "graphicId": "GR_EO_E85_52_0009",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "E59a, X741, E58a, X740, E56a, X732, E57a, X733",
    "m54Compatible": true
  },
  {
    "id": "200000484571402",
    "graphicId": "GR_EO_E85_52_0010",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "A21, X650, X1465",
    "m54Compatible": true
  },
  {
    "id": "200000485806402",
    "graphicId": "GR_EO_E85_52_0012",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "M50a, X735, M51a, X1469, M53a, X736, M52a, X1468",
    "m54Compatible": true
  },
  {
    "id": "200000485276402",
    "graphicId": "GR_EO_E85_52_0013",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "I01087, X01009",
    "m54Compatible": true
  },
  {
    "id": "200000485819802",
    "graphicId": "GR_EO_E85_52_0014",
    "group": "52",
    "groupLabel": "52 — Seats & Seat Modules",
    "components": "X1533, X1467, X734, X737",
    "m54Compatible": true
  },
  {
    "id": "200000483270802",
    "graphicId": "GR_EO_E85_54_0001",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "X812, X1183, X1244, X1362, X18344",
    "m54Compatible": true
  },
  {
    "id": "200000484058402",
    "graphicId": "GR_EO_E85_54_0002",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "M101, X01189, X01190, X13146",
    "m54Compatible": true
  },
  {
    "id": "2000014389766202",
    "graphicId": "GR_EO_E85_54_0003",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "I01095",
    "m54Compatible": true
  },
  {
    "id": "2000014389766302",
    "graphicId": "GR_EO_E85_54_0004",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "I01094",
    "m54Compatible": true
  },
  {
    "id": "200000484639802",
    "graphicId": "GR_EO_E85_54_0005",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "X201, X01196, X250, M132",
    "m54Compatible": true
  },
  {
    "id": "200000482872402",
    "graphicId": "GR_EO_E85_54_0006",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "E99, X11211",
    "m54Compatible": true
  },
  {
    "id": "200000482858802",
    "graphicId": "GR_EO_E85_54_0007",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "E100, X11208, X11205",
    "m54Compatible": true
  },
  {
    "id": "200000483389002",
    "graphicId": "GR_EO_E85_54_0008",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "S142, S145",
    "m54Compatible": true
  },
  {
    "id": "200000484615402",
    "graphicId": "GR_EO_E85_54_0009",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "X400, X322, X11211, X13037, X200, X11382, X13146, A96",
    "m54Compatible": true
  },
  {
    "id": "200000485822002",
    "graphicId": "GR_EO_E85_54_0010",
    "group": "54",
    "groupLabel": "54 — Soft Top (CVM IV)",
    "components": "S231, X11385",
    "m54Compatible": true
  },
  {
    "id": "200000484430202",
    "graphicId": "GR_EO_E85_61_0001",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X33, X72, X10170, X10171",
    "m54Compatible": true
  },
  {
    "id": "200000483517202",
    "graphicId": "GR_EO_E85_61_0002",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A1, X254, X332, X253",
    "m54Compatible": true
  },
  {
    "id": "200000485830202",
    "graphicId": "GR_EO_E85_61_0003",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X13004",
    "m54Compatible": true
  },
  {
    "id": "200000485679602",
    "graphicId": "GR_EO_E85_61_0004",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X196, X1816, X1218, X1232",
    "m54Compatible": true
  },
  {
    "id": "200000484918402",
    "graphicId": "GR_EO_E85_61_0005",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "F61, F62, F63, F64, F65, X10458, X11008, X11004",
    "m54Compatible": true
  },
  {
    "id": "200000485447802",
    "graphicId": "GR_EO_E85_61_0006",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "F1, F17, F18, F34, F35, F51, F52, F60, X13020",
    "m54Compatible": true
  },
  {
    "id": "200000485570802",
    "graphicId": "GR_EO_E85_61_0007",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A41, K37, K2, K6304a, K6301, K47, K36, K5, K13, K99",
    "m54Compatible": true
  },
  {
    "id": "200000484295402",
    "graphicId": "GR_EO_E85_61_0008",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X11011, X11005, X11012, X11002, A41, X11007, X11003, X11010, X11001",
    "m54Compatible": true
  },
  {
    "id": "200000483753202",
    "graphicId": "GR_EO_E85_61_0009",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1704, X2, X1703",
    "m54Compatible": true
  },
  {
    "id": "200000485758202",
    "graphicId": "GR_EO_E85_61_0010",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1946, X1947, X436, X19016, X13862, X2233",
    "m54Compatible": true
  },
  {
    "id": "200000483358402",
    "graphicId": "GR_EO_E85_61_0011",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X217, X219, X10189, X1019, X10116, X10148, X183, X327",
    "m54Compatible": true
  },
  {
    "id": "200000483175602",
    "graphicId": "GR_EO_E85_61_0012",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X18827, X18826, X1596, X5051, X9457, X181",
    "m54Compatible": true
  },
  {
    "id": "200000485965402",
    "graphicId": "GR_EO_E85_61_0013",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1682, X243, X428, X1149, X1101, X908",
    "m54Compatible": true
  },
  {
    "id": "2000013087472802",
    "graphicId": "GR_EO_E85_61_0014",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A208, K18363, K18364, X10313, X18363, X18364",
    "m54Compatible": true
  },
  {
    "id": "200000485145802",
    "graphicId": "GR_EO_E85_61_0015",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A169, X521, X1869",
    "m54Compatible": true
  },
  {
    "id": "200000482933202",
    "graphicId": "GR_EO_E85_61_0016",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X490, X1106, H51, X18191",
    "m54Compatible": true
  },
  {
    "id": "200000486053402",
    "graphicId": "GR_EO_E85_61_0017",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "S29, X78",
    "m54Compatible": true
  },
  {
    "id": "200000484025602",
    "graphicId": "GR_EO_E85_61_0018",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X10209, X18090, X1770, X13029, A400",
    "m54Compatible": true
  },
  {
    "id": "200000485948802",
    "graphicId": "GR_EO_E85_61_0018",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A18, X10266, X605",
    "m54Compatible": true
  },
  {
    "id": "200000485542202",
    "graphicId": "GR_EO_E85_61_0019",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "S63b, X112",
    "m54Compatible": true
  },
  {
    "id": "200000486068402",
    "graphicId": "GR_EO_E85_61_0020",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "H10, X522, X363, M6506, X6506",
    "m54Compatible": true
  },
  {
    "id": "200000483870402",
    "graphicId": "GR_EO_E85_61_0021",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "H65, X18507, A22, X18246, B57b, X13084",
    "m54Compatible": true
  },
  {
    "id": "2000032773727802",
    "graphicId": "GR_EO_E85_61_0022",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "E34a, I01088, X13362, X336",
    "m54Compatible": true
  },
  {
    "id": "200000484735802",
    "graphicId": "GR_EO_E85_61_0023",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A836, X1659, X173, X1105, X218",
    "m54Compatible": true
  },
  {
    "id": "200000484730602",
    "graphicId": "GR_EO_E85_61_0024",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "G19a, X819, X1867, X6402, X6406, G1",
    "m54Compatible": true
  },
  {
    "id": "200000482845202",
    "graphicId": "GR_EO_E85_61_0025",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "S19a, X161, M3a, X333",
    "m54Compatible": true
  },
  {
    "id": "200000485583202",
    "graphicId": "GR_EO_E85_61_0026",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X165",
    "m54Compatible": true
  },
  {
    "id": "200000482887002",
    "graphicId": "GR_EO_E85_61_0027",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X6454",
    "m54Compatible": true
  },
  {
    "id": "200000484888002",
    "graphicId": "GR_EO_E85_61_0028",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X166",
    "m54Compatible": true
  },
  {
    "id": "200000485564002",
    "graphicId": "GR_EO_E85_61_0029",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "B414, X1558, M9, X1800",
    "m54Compatible": true
  },
  {
    "id": "200000484955802",
    "graphicId": "GR_EO_E85_61_0030",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X4716, X4718",
    "m54Compatible": true
  },
  {
    "id": "200000483844602",
    "graphicId": "GR_EO_E85_61_0031",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "L1, X1764, S2, S5, X295",
    "m54Compatible": true
  },
  {
    "id": "200000484588002",
    "graphicId": "GR_EO_E85_61_0032",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A3a, X12, S28, S7, X32",
    "m54Compatible": true
  },
  {
    "id": "200000482887202",
    "graphicId": "GR_EO_E85_61_0033",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "G6430, X6404, X10272",
    "m54Compatible": true
  },
  {
    "id": "200000484625002",
    "graphicId": "GR_EO_E85_61_0034",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X9420, X9421",
    "m54Compatible": true
  },
  {
    "id": "200000483498802",
    "graphicId": "GR_EO_E85_61_0035",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X9422, X9423",
    "m54Compatible": true
  },
  {
    "id": "200000486148002",
    "graphicId": "GR_EO_E85_61_0036",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X13755",
    "m54Compatible": true
  },
  {
    "id": "200000484738602",
    "graphicId": "GR_EO_E85_61_0037",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "M7, X1011, M4, X107, M63, X1124",
    "m54Compatible": true
  },
  {
    "id": "200000484542602",
    "graphicId": "GR_EO_E85_61_0038",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X106, E52a, E51a, X105",
    "m54Compatible": true
  },
  {
    "id": "200000486174602",
    "graphicId": "GR_EO_E85_61_0039",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "S47, X747, G14b, X1883, M21, X749",
    "m54Compatible": true
  },
  {
    "id": "200000483133602",
    "graphicId": "GR_EO_E85_61_0040",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "H54, X18516, S127, X324, H50a, X18192, E123, X10672",
    "m54Compatible": true
  },
  {
    "id": "200000485404002",
    "graphicId": "GR_EO_E85_61_0041",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "H59a, X18186, E122, X10671, A23a, X887, H55, X18190",
    "m54Compatible": true
  },
  {
    "id": "200000483388202",
    "graphicId": "GR_EO_E85_61_0043",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X19515, X849",
    "m54Compatible": true
  },
  {
    "id": "200000484351402",
    "graphicId": "GR_EO_E85_61_0044",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X19516, X891",
    "m54Compatible": true
  },
  {
    "id": "200000486026002",
    "graphicId": "GR_EO_E85_61_0045",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X10393, X10148, X13862, X3920, X3361, X18726, X10189, X1019, X10116",
    "m54Compatible": true
  },
  {
    "id": "200000483860202",
    "graphicId": "GR_EO_E85_61_0046",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "A1, X254, X253, K18363, X18363, X332",
    "m54Compatible": true
  },
  {
    "id": "200000484308202",
    "graphicId": "GR_EO_E85_61_0047",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "K18364, X18364, K31, X66, X1946, X1947, X19016, X436",
    "m54Compatible": true
  },
  {
    "id": "200000483047802",
    "graphicId": "GR_EO_E85_61_0048",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1682, X908, X9457, X18826, X18827",
    "m54Compatible": true
  },
  {
    "id": "200000484987802",
    "graphicId": "GR_EO_E85_61_0050",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1149, X1101, X181, X5051, X428, X1596, X243",
    "m54Compatible": true
  },
  {
    "id": "200000483048002",
    "graphicId": "GR_EO_E85_61_0053",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X18248",
    "m54Compatible": true
  },
  {
    "id": "200000486164802",
    "graphicId": "GR_EO_E85_61_0054",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1232, X1101, X908, X239, X1218",
    "m54Compatible": true
  },
  {
    "id": "200000483942202",
    "graphicId": "GR_EO_E85_61_0055",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X5051, X3920, X18827, X18826, X1596",
    "m54Compatible": true
  },
  {
    "id": "200000484776802",
    "graphicId": "GR_EO_E85_61_0056",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X9457, X181, X1682, X243, X428",
    "m54Compatible": true
  },
  {
    "id": "200000483625202",
    "graphicId": "GR_EO_E85_61_0057",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "S31, X423",
    "m54Compatible": true
  },
  {
    "id": "200000483528802",
    "graphicId": "GR_EO_E85_61_0058",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "H16025, X16025",
    "m54Compatible": true
  },
  {
    "id": "200000486018002",
    "graphicId": "GR_EO_E85_61_0059",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X13774",
    "m54Compatible": true
  },
  {
    "id": "200000483011002",
    "graphicId": "GR_EO_E85_61_0060",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1893, X1894",
    "m54Compatible": true
  },
  {
    "id": "200000484424002",
    "graphicId": "GR_EO_E85_61_0061",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1232, X1218, X239",
    "m54Compatible": true
  },
  {
    "id": "200000483434802",
    "graphicId": "GR_EO_E85_61_0065",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1894, X1893",
    "m54Compatible": true
  },
  {
    "id": "200000484554602",
    "graphicId": "GR_EO_E85_61_0066",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X239",
    "m54Compatible": true
  },
  {
    "id": "200000485391802",
    "graphicId": "GR_EO_E85_61_0068",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X18358",
    "m54Compatible": true
  },
  {
    "id": "200000485069002",
    "graphicId": "GR_EO_E85_61_0069",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X3369, X4553, X3313, X13650",
    "m54Compatible": true
  },
  {
    "id": "200000483356602",
    "graphicId": "GR_EO_E85_61_0070",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X13048",
    "m54Compatible": true
  },
  {
    "id": "200000485382002",
    "graphicId": "GR_EO_E85_61_0071",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X18343",
    "m54Compatible": true
  },
  {
    "id": "200000484699802",
    "graphicId": "GR_EO_E85_61_0072",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X10659, X18170, X10466, X10612, X1033, X13315",
    "m54Compatible": true
  },
  {
    "id": "200000485417202",
    "graphicId": "GR_EO_E85_61_0073",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X11335",
    "m54Compatible": true
  },
  {
    "id": "200000485590802",
    "graphicId": "GR_EO_E85_61_0075",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X16705, X16708, X10237, X1441, A12a",
    "m54Compatible": true
  },
  {
    "id": "200000484736002",
    "graphicId": "GR_EO_E85_61_0076",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X10612, X10466, X18170, X10659, X1033, X13315",
    "m54Compatible": true
  },
  {
    "id": "200000483326202",
    "graphicId": "GR_EO_E85_61_0078",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "R10, X11400, X9634, X1106",
    "m54Compatible": true
  },
  {
    "id": "200000485100002",
    "graphicId": "GR_EO_E85_61_0079",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X18831, X18832, X327",
    "m54Compatible": true
  },
  {
    "id": "200000485318602",
    "graphicId": "GR_EO_E85_61_0080",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X6493",
    "m54Compatible": true
  },
  {
    "id": "200000484671802",
    "graphicId": "GR_EO_E85_61_0081",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X6491",
    "m54Compatible": true
  },
  {
    "id": "200000485358802",
    "graphicId": "GR_EO_E85_61_0082",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X6082",
    "m54Compatible": true
  },
  {
    "id": "200000485916802",
    "graphicId": "GR_EO_E85_61_0083",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X4119",
    "m54Compatible": true
  },
  {
    "id": "200000484272402",
    "graphicId": "GR_EO_E85_61_0091",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "F100, F101, F102",
    "m54Compatible": true
  },
  {
    "id": "200000483300002",
    "graphicId": "GR_EO_E85_61_0092",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X01185, X01186",
    "m54Compatible": true
  },
  {
    "id": "200000483446602",
    "graphicId": "GR_EO_E85_61_0093",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1209",
    "m54Compatible": true
  },
  {
    "id": "200000483160602",
    "graphicId": "GR_EO_E85_61_0094",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X1426",
    "m54Compatible": true
  },
  {
    "id": "200000486164402",
    "graphicId": "GR_EO_E85_61_0095",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X10467",
    "m54Compatible": true
  },
  {
    "id": "200000483082202",
    "graphicId": "GR_EO_E85_61_0096",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "X013650",
    "m54Compatible": true
  },
  {
    "id": "200000484510402",
    "graphicId": "GR_EO_E85_61_0097",
    "group": "61",
    "groupLabel": "61 — General Electrical (GM5 / Fuses / Relays)",
    "components": "M119a, X17140",
    "m54Compatible": true
  },
  {
    "id": "200000483942002",
    "graphicId": "GR_EO_E85_62_0001",
    "group": "62",
    "groupLabel": "62 — Instrument Cluster (KOMBI)",
    "components": "B17a",
    "m54Compatible": true
  },
  {
    "id": "200000485121802",
    "graphicId": "GR_EO_E85_63_0001",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E43a, X709, E44a, X710",
    "m54Compatible": true
  },
  {
    "id": "200000485347802",
    "graphicId": "GR_EO_E85_63_0002",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E47a, X318",
    "m54Compatible": true
  },
  {
    "id": "200000484892802",
    "graphicId": "GR_EO_E85_63_0003",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "X1846, X01071, N45a, E46a, X319",
    "m54Compatible": true
  },
  {
    "id": "200000484116602",
    "graphicId": "GR_EO_E85_63_0004",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E62a, X745",
    "m54Compatible": true
  },
  {
    "id": "200000484988002",
    "graphicId": "GR_EO_E85_63_0005",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E32, X1741",
    "m54Compatible": true
  },
  {
    "id": "200000485156602",
    "graphicId": "GR_EO_E85_63_0006",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "S13772, X13778, S18, X516",
    "m54Compatible": true
  },
  {
    "id": "200000484878402",
    "graphicId": "GR_EO_E85_63_0007",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "B64, X13251",
    "m54Compatible": true
  },
  {
    "id": "200000485311002",
    "graphicId": "GR_EO_E85_63_0008",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "X13394, B42a, X18032",
    "m54Compatible": true
  },
  {
    "id": "200000483617602",
    "graphicId": "GR_EO_E85_63_0009",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "M81, X1035, X135, H3a, X133, E27, X769",
    "m54Compatible": true
  },
  {
    "id": "200000484265602",
    "graphicId": "GR_EO_E85_63_0010",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "M80, E26, S198, B21a, H2a",
    "m54Compatible": true
  },
  {
    "id": "200000485226802",
    "graphicId": "GR_EO_E85_63_0011",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "X130, X1034, X768, X770, X1148, X132",
    "m54Compatible": true
  },
  {
    "id": "200000484295602",
    "graphicId": "GR_EO_E85_63_0012",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "X389",
    "m54Compatible": true
  },
  {
    "id": "200000483435002",
    "graphicId": "GR_EO_E85_63_0013",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "X390",
    "m54Compatible": true
  },
  {
    "id": "200000486024002",
    "graphicId": "GR_EO_E85_63_0014",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "Y5, H9a",
    "m54Compatible": true
  },
  {
    "id": "200000484183202",
    "graphicId": "GR_EO_E85_63_0015",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "Y6, E71, H8a",
    "m54Compatible": true
  },
  {
    "id": "200000486156202",
    "graphicId": "GR_EO_E85_63_0016",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E61a, X748",
    "m54Compatible": true
  },
  {
    "id": "200000484828802",
    "graphicId": "GR_EO_E85_63_0017",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E82, X1599, E28, X531, H23, X14002",
    "m54Compatible": true
  },
  {
    "id": "200000485010002",
    "graphicId": "GR_EO_E85_63_0018",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E8, E7",
    "m54Compatible": true
  },
  {
    "id": "200000484121602",
    "graphicId": "GR_EO_E85_63_0019",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E145, X13775",
    "m54Compatible": true
  },
  {
    "id": "200000485474202",
    "graphicId": "GR_EO_E85_63_0020",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "S37, X540, E42, X541",
    "m54Compatible": true
  },
  {
    "id": "200000484807602",
    "graphicId": "GR_EO_E85_63_0021",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E146, X13776, S272, X13759",
    "m54Compatible": true
  },
  {
    "id": "200000482949202",
    "graphicId": "GR_EO_E85_63_0022",
    "group": "63",
    "groupLabel": "63 — Lights (LSZ)",
    "components": "E96",
    "m54Compatible": true
  },
  {
    "id": "200000484386602",
    "graphicId": "GR_EO_E85_64_0001",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X11208, X13095",
    "m54Compatible": true
  },
  {
    "id": "200000485969402",
    "graphicId": "GR_EO_E85_64_0002",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "A11a, X610, X4714",
    "m54Compatible": true
  },
  {
    "id": "200000483004402",
    "graphicId": "GR_EO_E85_64_0003",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X412, I01090",
    "m54Compatible": true
  },
  {
    "id": "200000484341802",
    "graphicId": "GR_EO_E85_64_0004",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "I01089",
    "m54Compatible": true
  },
  {
    "id": "200000484790402",
    "graphicId": "GR_EO_E85_64_0005",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X411, I01093",
    "m54Compatible": true
  },
  {
    "id": "200000483687002",
    "graphicId": "GR_EO_E85_64_0006",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "M152, X4705, M31, X4707, X4710",
    "m54Compatible": true
  },
  {
    "id": "200000485285402",
    "graphicId": "GR_EO_E85_64_0007",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "M111, X4704",
    "m54Compatible": true
  },
  {
    "id": "200000484834402",
    "graphicId": "GR_EO_E85_64_0008",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X13365, X13338, X424, M9910",
    "m54Compatible": true
  },
  {
    "id": "200000483629602",
    "graphicId": "GR_EO_E85_64_0009",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "M38, X4708, M30, X4702, N2, X4703",
    "m54Compatible": true
  },
  {
    "id": "200000484625202",
    "graphicId": "GR_EO_E85_64_0011",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X8099, Y2a",
    "m54Compatible": true
  },
  {
    "id": "200000482914402",
    "graphicId": "GR_EO_E85_64_0013",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "Y715, M35a, X4706, B14a",
    "m54Compatible": true
  },
  {
    "id": "200000485202202",
    "graphicId": "GR_EO_E85_64_0014",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "B11c, X4711",
    "m54Compatible": true
  },
  {
    "id": "200000485338602",
    "graphicId": "GR_EO_E85_64_0015",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "M37, X122",
    "m54Compatible": true
  },
  {
    "id": "200000486042002",
    "graphicId": "GR_EO_E85_64_0016",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "Y715, M150, X4709, B14a",
    "m54Compatible": true
  },
  {
    "id": "200000484405202",
    "graphicId": "GR_EO_E85_64_0017",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X4717",
    "m54Compatible": true
  },
  {
    "id": "200000484903602",
    "graphicId": "GR_EO_E85_64_0018",
    "group": "64",
    "groupLabel": "64 — Heating & A/C (IHKA)",
    "components": "X18722",
    "m54Compatible": true
  },
  {
    "id": "200000484508602",
    "graphicId": "GR_EO_E85_65_0001",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "H1a, X372",
    "m54Compatible": true
  },
  {
    "id": "200000486133202",
    "graphicId": "GR_EO_E85_65_0002",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "B28, X1222",
    "m54Compatible": true
  },
  {
    "id": "200000485307202",
    "graphicId": "GR_EO_E85_65_0003",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X13016",
    "m54Compatible": true
  },
  {
    "id": "200000485460202",
    "graphicId": "GR_EO_E85_65_0004",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "H66, X10373, H71a, X13758",
    "m54Compatible": true
  },
  {
    "id": "200000484787602",
    "graphicId": "GR_EO_E85_65_0005",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "H66a, X10372, H70a, X13757",
    "m54Compatible": true
  },
  {
    "id": "200000484798602",
    "graphicId": "GR_EO_E85_65_0006",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "A112a, X1312, X1313, X1839, X13366",
    "m54Compatible": true
  },
  {
    "id": "200000485236402",
    "graphicId": "GR_EO_E85_65_0007",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X18804, X18806, X13348, X13349, A197",
    "m54Compatible": true
  },
  {
    "id": "200000485637402",
    "graphicId": "GR_EO_E85_65_0008",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X13824, X13344, X01075, X01074, X13364, A421, X13049",
    "m54Compatible": true
  },
  {
    "id": "200000485288602",
    "graphicId": "GR_EO_E85_65_0009",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "N22, X9960, X18180, X18729",
    "m54Compatible": true
  },
  {
    "id": "200000483720002",
    "graphicId": "GR_EO_E85_65_0010",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "S253a, X13400",
    "m54Compatible": true
  },
  {
    "id": "200000485981002",
    "graphicId": "GR_EO_E85_65_0011",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X18802",
    "m54Compatible": true
  },
  {
    "id": "200000483071602",
    "graphicId": "GR_EO_E85_65_0012",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "N9, X18805, X18126, A0196",
    "m54Compatible": true
  },
  {
    "id": "200000484132402",
    "graphicId": "GR_EO_E85_65_0013",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "H16025",
    "m54Compatible": true
  },
  {
    "id": "2000032773727902",
    "graphicId": "GR_EO_E85_65_0014",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "N27a, U400a, X13323, X13382, X13392, X14081, X14133, X1765",
    "m54Compatible": true
  },
  {
    "id": "200000483190602",
    "graphicId": "GR_EO_E85_65_0015",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "W18, X13383",
    "m54Compatible": true
  },
  {
    "id": "200000485545402",
    "graphicId": "GR_EO_E85_65_0016",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "H65, X18507",
    "m54Compatible": true
  },
  {
    "id": "200000484136602",
    "graphicId": "GR_EO_E85_65_0017",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X4221",
    "m54Compatible": true
  },
  {
    "id": "200000484080402",
    "graphicId": "GR_EO_E85_65_0018",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X13363, M9910",
    "m54Compatible": true
  },
  {
    "id": "200000483430202",
    "graphicId": "GR_EO_E85_65_0019",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X10744, X14242, X14321, X1839",
    "m54Compatible": true
  },
  {
    "id": "200000485090202",
    "graphicId": "GR_EO_E85_65_0020",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "U6a, X10390, X13322, X4545, X13280",
    "m54Compatible": true
  },
  {
    "id": "2000009554359402",
    "graphicId": "GR_EO_E85_65_0021",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "A18, X10266, X605",
    "m54Compatible": true
  },
  {
    "id": "200000484136402",
    "graphicId": "GR_EO_E85_65_0022",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "W18, X14080",
    "m54Compatible": true
  },
  {
    "id": "200000485640602",
    "graphicId": "GR_EO_E85_65_0024",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X13321, X13342, X13598",
    "m54Compatible": true
  },
  {
    "id": "200000483747202",
    "graphicId": "GR_EO_E85_65_0026",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X4038, U407a",
    "m54Compatible": true
  },
  {
    "id": "200000485536402",
    "graphicId": "GR_EO_E85_65_0027",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "X13346",
    "m54Compatible": true
  },
  {
    "id": "200000483070202",
    "graphicId": "GR_EO_E85_65_0028",
    "group": "65",
    "groupLabel": "65 — Audio / Nav / Safety (SIM / ULF / DSP)",
    "components": "I01109",
    "m54Compatible": true
  },
  {
    "id": "200000484112002",
    "graphicId": "GR_EO_E85_66_0001",
    "group": "66",
    "groupLabel": "66 — Park Distance Control (PDC)",
    "components": "B34a, B35a, B36a, B37a",
    "m54Compatible": true
  },
  {
    "id": "200000484152202",
    "graphicId": "GR_EO_E85_66_0002",
    "group": "66",
    "groupLabel": "66 — Park Distance Control (PDC)",
    "components": "A81, X300, X18013",
    "m54Compatible": true
  },
  {
    "id": "200000484838202",
    "graphicId": "GR_EO_E85_66_0003",
    "group": "66",
    "groupLabel": "66 — Park Distance Control (PDC)",
    "components": "X18020, X18021, X18022, X18023",
    "m54Compatible": true
  },
  {
    "id": "200000482998202",
    "graphicId": "GR_EO_E85_67_0001",
    "group": "67",
    "groupLabel": "67 — Electric Drives / Mirrors",
    "components": "M2, X638",
    "m54Compatible": true
  },
  {
    "id": "200000482947602",
    "graphicId": "GR_EO_E85_67_0002",
    "group": "67",
    "groupLabel": "67 — Electric Drives / Mirrors",
    "components": "X10439",
    "m54Compatible": true
  }
];

  const E85_ISTA_DOCS = [
  {
    "id": "200000468294804",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Central locking",
    "m54Compatible": true,
    "text": "Central locking The central-locking system is controlled by the general module 5. The central locking drives in the vehicle doors are integrated in the system lock and facilitate locking, arming and unlocking of the doors. In additional, the following flaps and compartments are locked and unlocked by means of the central-locking drives: E46 Saloon, Coupé, Touring: fuel tank flap E46 Convertible: fuel tank flap and glove compartment E52 Z8: glove compartment and storage shelf in centre console E83 X3: fuel tank flap E85 Z4: fuel tank flap and storage shelf (with soft top cover) Functions General A differentiation is made between locking and locking with arming with regard to the functions of the central locking system. Locking without arming: The vehicle doors can be opened from the inside by pulling the door handle twice. Locking with arming: The vehicle doors can be opened neither from the inside nor the inside. ”Locking with arming” is implemented when: - The ignition lock is in position 0 and the vehicle key is removed. - The driver's or passenger's door is opened after removing the key - The driver's and passenger's doors are closed - The vehicle is locked via the door lock or remote control Central double-locking of the vehicles also locks the flaps and compartments fitted with central-locking drives (see above). Central locking drives The drives are activated by a relay in the general module. The general module is equipped with a repeat inhibit function in order to protect the drives from thermal overload as the result of frequent use. Operating points The central locking system can be operated from following points: - Door lock of driver's door - Door lock of passenger's door (only if no remote control is installed) - Remote control (country-specific radio or inf"
  },
  {
    "id": "200000439233604",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Base plate with storage tray",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Base plate with storage tray E39, E46, E53, E85 Base plate with storage tray Installation location The base plate with storage tray is installed on the centre console. Index Explanation Index Explanation 1 Base plate 2 Storage tray 3 Eject button 4 Snap-in adapter Design The base plate is part of the delivery specification of the basic telephone preparation. A storage tray is locked on the base plate at vehicle delivery. The storage tray is replaced by a snap-in adapter during installation. An 18-pin plug connection creates the connection to the rest of the vehicle electrical system. Operating principle The base plate creates the connection between the Bluetooth mobile phone (over the snap-in adapter) and the wiring harness to the ULF control unit. Signal path: Bluetooth mobile phone <=> Snap-in adapter <=> Base plate <=> Wiring harness The vehicle voltage is applied to the base plate (terminal 30). The vehicle voltage for the snap-in adapter is processed on the base plate. The following are installed on the base plate for this purpose: Input short-circuit switch Reverse polarity protector Overvoltage protector Transient protector (circuit for routi"
  },
  {
    "id": "200000439440404",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Eject box",
    "m54Compatible": true,
    "text": "SBT EnclosureE39, E46, E53, E85 Eject box Page / E39, E46, E53, E85 Eject box Installation location The eject box is installed in a storage compartment on the centre console. Construction The eject box comprises the following components: Item Explanation Item Explanation 1 Eject button for ejecting the Bluetooth handset from its latch mechanism 2 Plug connector to wiring harness 3 Eject box for holding the Bluetooth handset, the SIM card holder, the SIM card reader and the charger (SIM = Subscriber Identity Module) 4 SIM card holder (pull-out) for holding the SIM card Operating principle Eject button: The Bluetooth handset is ejected from the eject box by pressing the Eject button. Plug connector: The plug connector connects the eject box to the Telematic Control Unit (TCU) via the wiring harness. SIM card holder: The SIM card (SIM = Subscriber Identity Module) is placed in the pull-out SIM card holder. SIM card reader: The SIM card reader scans the data on the SIM card inserted in the SIM card holder (e.g. data relating to the network provider with whom the subscriber is under contract). The scanned data are transmitted to the TCU. Charger: A charger is integrated in the eject box"
  },
  {
    "id": "200000439327404",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 GSM aerial",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 GSM aerial E39, E46, E53, E85 GSM aerial Installation location E39: The GSM aerial is installed at the top edge of the rear window (not illustrated). E46: The GSM aerial is installed on the rear edge of the roof. GSM aerialE46 E53: The GSM aerial is installed on the spoiler (not illustrated). E85: The GSM aerial is installed on the left of the rear side panel. GSM aerialE85 Design E39: The GSM aerial is designed as a short rod aerial (not illustrated). E46: The GSM aerial is designed as a roof aerial for mobile phones. 1) GSM aerialE46 2) Plug connection E53: The GSM aerial is designed as an enclosed housing. E85: The GSM aerial is designed as a unit with the AM/FM aerial. 1) Aerial rodE85 2) Aerial head 3) Body panel 4) Aerial amplifier Operating principle The GSM aerial has the same function for the E39, E46, E53 and E85. Each GSM aerial is a dual-band aerial for mobile phones. The European version of each GSM aerial is configured for the frequency ranges 900/1800 MHz."
  },
  {
    "id": "200000439369004",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Line compensator",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 line compensator E39, E46, E53, E85 Line compensator Installation location The line compensator (optional, optional accessories) is installed in the luggage compartment on the left side wall near the ULF control unit. Design The line compensator is located in an enclosed housing. There is one plug connection for the aerial line from the snap-in adapter and one for the GSM aerial. Via another plug connection, the switching signal is routed from the ULF control unit. Operating principle The compensator can be used to compensate for losses in the aerial line between the snap-in adapter and the GSM aerial. The line compensator increases the transmitting power at the GSM aerial to a maximum of 2 watts. Increasing the gearbox power extends the range within the GSM mobile phone network. The line compensator improves the scope for using the mobile phone, especially in regions where the mobile phone networks are less well developed, and under unfavourable conditions in towns and cities."
  },
  {
    "id": "200000439252404",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Operation of the Professional car phone",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Operation of the Professional car phone Page / E39, E46, E53, E85 Operation of the Professional car phone Storing the Bluetooth handset in the vehicle Attention! Secure the Bluetooth handset in the eject box when driving. This has the following benefits: Reduced risk of injury from loose objects in the passenger compartment in the event of sharp braking. Continuous checking of state of charge (by the Telematic Control Unit, TCU) of the accumulator (e.g. lithium-ion battery) and automatic charging. Sending an emergency call Note: the emergency number (Germany) 112 is stored in memory. The emergency services number in Germany, 112, is saved in the TCU to enable the user to transmit an emergency call. The country-specific emergency services number stored in the TCU memory unit can be called up and transmitted as follows (display depends on vehicle equipment): On vehicles with on-board computer and navigation system: Call up the phone menu. The emergency call number and the vehicle position are displayed. Press the emergency call button. On vehicles with a Multi-Information Display (MFD) Call up the phone menu. The emergency call number is displayed. Pr"
  },
  {
    "id": "200000439310204",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Operation of the ULF",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 ULF operation E39, E46, E53, E85 Operation of the ULF Storing the mobile phone in the passenger compartment Attention! When you are driving, engage the mobile phone in the snap-in adapter. This has the following benefits: Reduced risk of injury from loose objects in the passenger compartment in the event of sharp braking. Less exposure to radiation for the Bluetooth handset user through connection of an external GSM aerial. This helps to reduce the gearbox power radiated into the passenger compartment. Continuous monitoring of accumulator charge state and automatic recharging. Prevention of interference from other vehicle systems through a reduction in radiated gearbox power into the passenger compartment. Sending an emergency call Note: Emergency call number 112. The emergency services number in Germany, 112, is saved in the ULF to enable the user to transmit an emergency call. The country-specific emergency services number stored in the ULF memory unit can be called up and transmitted as follows: On vehicles with BM (on-board computer) and navigation: Call up the phone menuEmergency number and vehicle position are displayed Press the ”emergency ca"
  },
  {
    "id": "200000439379004",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Snap-in adapter on the base plate",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Snap-in adapter on base plate E39, E46, E53, E85 Snap-in adapter on the base plate Installation location The snap-in adapter is clipped into the base plate on the centre console. Design The snap-in adapter is the connecting piece between the base plate and the engaged bluetooth mobile phone. Index Explanation Index Explanation 1 Call button 2 Eject button for Bluetooth mobile phone 3 GSM aerial connection (Global System for Mobile Communication) 4 Charging contacts 5 Base plate 6 Snap-in adapter 7 Eject button for snap-in adapter Operating principle With the snap-in adapter, the Bluetooth mobile phone is connected via the GSM aerial connection to the GSM aerial and the charging contact on the universal charger and hands-free unit (ULF). GSM aerial connection Through the connection to the GSM aerial mounted outside the vehicle, the preconditions for transmission and reception with the Bluetooth mobile phone are improved. Charging the accumulators in the Bluetooth mobile phone The accumulators on the Bluetooth mobile phone are charged automatically. The ULF controls the charging of accumulators in the mobile phone. As soon as the mobile phone clips in"
  },
  {
    "id": "200000439266804",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 System overview ULF",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 System overview ULF E39, E46, E53, E85 System overview ULF This system overview comprises the following overviews: Inputs/outputs System wiring graphic - Inputs/outputs Index Explanation Index Explanation 1 BMW multi-information radio MIR 2 Speakers 3 Bluetooth aerial 4 Base plate with snap-in adapter and Bluetooth mobile phone 5 Compensator (optional) 6 GSM aerial 7 Hands-free microphone 8 ULF control unit - System wiring graphic Index Explanation Index Explanation 1 Radio 2 Speakers 3 Base plate 4 Snap-in adapter 5 GSM aerial GSM.ANT 6 Compensator (optional) 7 ULF control unit 8 Bluetooth aerial BT.ANT 9 Hands-free microphone"
  },
  {
    "id": "200000439456004",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 Universal charger and hands-free kit (ULF) control unit",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 ULF control unit E39, E46, E53, E85 Universal charger and hands-free kit (ULF) control unit Installation location With the exception of the E39 Touring, the ULF control unit is installed in the luggage compartment on the left-hand partition wall or on the left-hand bulkhead. On the E39 Touring, the ULF control unit is located behind the rear seats under the luggage compartment floor. Index Explanation Index Explanation 1 Video module 2 ULF control unit Design The ULF control unit comprises the components with signal inputs, as illustrated in the following block graphic: Index Abbreviation Designation Explanation --- BT.ANT Bluetooth antenna Bluetooth aerial 1 PM Power Management Voltage monitoring 2 MPC Microprocessor Microcontroller 3 EEPROM Electrically Erasable Programmable Read-Only Memory Fault code memory 4 SDRAM Dynamic Random Access Memory Working memory 5 FLASH Data memory 6 BTM Bluetooth module Bluetooth interface 7 DSP Digital Sound Processor Audio interface inputs/outputs (for the hands-free mode function) 8 NF_OUT Speakers Voice output 9 MICRO 1 Hands-free microphone Voice input 10 Call button Call button Button for receiving and ending"
  },
  {
    "id": "200000439290604",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 basic settings on the ULF",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 ULF basic settings E39, E46, E53, E85 basic settings on the ULF Pairing of a Bluetooth mobile phone to the ULF Note: Processes controlled on the vehicle All processes controlled on the vehicle are described in the Owner's Handbook for the ULF enclosed with the vehicle. Each Bluetooth mobile phone must be paired to the ULF before it can be used in the reception area. Pairing assigns the mobile phone to the ULF. After the mobile phone has been assigned it is automatically detected by the ULF whenever it enters the reception area. Note: Pairing of a Bluetooth mobile phone The mobile phone must be in the ULF reception area before it can be paired to the ULF. To establish the connection between a Bluetooth mobile phone and the ULF for the first time: Enter the Bluetooth passkey once on the mobile phone Perform entry of the Bluetooth passkey in pairing mode. Calling up pairing mode: Switch terminal R to OFF (ignition lock position 0) Press and hold down the call button on the base plate Switch terminal R to ON (ignition lock position 1) Release the call button after 2 seconds or In the diagnosis system call up the pairing mode under control unit functions"
  },
  {
    "id": "200000439374404",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 eject box with SIM card holder",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 eject box with SIM card holder Page / E39, E46, E53, E85 eject box with SIM card holder Installation location The eject box is installed in a storage compartment on the centre console. Design The eject box is the connection point between the Bluetooth mobile phone and the Telematic Control Unit (TCU). Connection is established over the contacts on the eject box and SIM card holder (SIM = Subscriber Identity Module). Index Explanation Index Explanation 1 Eject box (card reader and charger integrated) 2 Contacts for the connection charger <=> Bluetooth mobile phone 3 Contacts for the connection SIM card <=> card reader 4 SIM card holder (pulled out) Operating principle In the eject box the locked Bluetooth handset is connected to the SIM card inserted in the SIM card holder. Connection is established by the contacts on the eject box and the contacts on the Bluetooth handset. This is achieved by inserting the SIM card into the SIM card holder in such a way that its connections lie on the contacts of the SIM card holder. When the connections and contacts touch each other for an inserted SIM card, connection to the Telematic Control Unit (TCU) is establi"
  },
  {
    "id": "200000439364404",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "E39, E46, E53, E85 system overview, Professional car phone",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 system overview, Professional car phone Page / E39, E46, E53, E85 system overview, Professional car phone This system overview comprises the following overviews: System overview Inputs/outputs System wiring graphic - System overview Index Explanation Index Explanation 1 BMW multi-information radio (MIR) 2 Speakers 3 Bluetooth handset 4 Bluetooth aerial 5 GSM aerial (Global Standard for Mobile Communications) 6 Hands-free microphone 7 Telematics Control Unit (TCU) - Inputs/outputs Index Explanation Index Explanation 1 Telematics Control Unit (TCU) 2 BMW radio 3 Speakers 4 Eject box with Bluetooth handset 5 Bluetooth handset 6 Bluetooth aerial 7 Card reader 8 GSM aerial E85 (Global Standard for Mobile Communications) 9 Multifunction steering wheel 10 Hands-free microphone - System wiring graphic Index Explanation Index Explanation 1 BMW radio 2 Speakers 3 Eject box with Bluetooth handset 4 Bluetooth aerial 5 Telematics Control Unit (TCU) 6 GSM aerial (Global Standard for Mobile Communications) 7 Hands-free microphone K-bus (body bus) Body bus Terminal 30 Terminal 30 (vehicle voltage) Terminal R Terminal R (ignition lock position 1)"
  },
  {
    "id": "200000467703704",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "General module of ZKE V",
    "m54Compatible": true,
    "text": "General module of ZKE V The general module of the central body electronics ZKE V controls the following functions: - Windscreen wipe and wash - Headlight washer - Power windows - Central locking - Antitheft Alarm System - Interior lighting - Load deactivation - Remote control - Additional as of diagnosis index 42 or 52 (deployment as of 03/2003): Mirror memory, mirror heating and folding mirror Two versions of the general module are available: High version (full equipment) Low version (without rear power windows) Versions of the general module The following development stages exist for the general module: General module with diagnosis index 40 (High version) or 50 (Low version) Deployment up to 09/2002 General module with diagnosis index 41 (High version) or 51 (Low version) Deployment as of 09/2002 Redesign version with the following changes: Revised hardware Output for interior lights clocked to balance our electrical system fluctuations Additional output for consumer shutdown VA2 for control units Rain sensor can switch to wiper stage 2 Adaptations to E85 Z4 and E83 X3 General module with diagnosis index 42 (High version) or 52 (Low version) Deployment as of 03/2003 Same as redesign version but additionally with LIN bus for mirror function and for a central switch block Control of the mirror functions: Mirror memory, mirror heating and folding mirror Saving the mirror position in mirror memory Power supply Electronics The voltage for the general module electronics is supplied via the 54-pin plug connector pin 10 (terminal 31) and pin 47 (terminal 30). Load circuits The load circuits of the consumer loads connected to the module are powered via the 15-pin plug connector. - Pin 1: Terminal 30 for interior lights, wash pump, boot lid release and lights, load cutout. - P"
  },
  {
    "id": "200000468172604",
    "source": "SBT Enclosure",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Information on SBT for convertible top module",
    "m54Compatible": true,
    "text": "Convertible top module Information on SBT for convertible top module Functional description, see Vehicle Technology Diagnosis (VTD): 540204087 Overview of functions The soft top module for the R52 is based on the soft top module of the E85. An additional folding sunroof is integrated. The folding sunroof as well as the soft top control are operated with only two buttons. To open the soft top, the soft-top bow must be locked and the storage shelf located at the bottom. Stowage lock (as of 09/2005) On vehicles as of 09/2005, the soft top has an additional stowage lock. Here, the opened soft top is locked in place when stored. The stowage lock includes two electrical drives, two microswitches and a relay. The locking mechanism is connected via Bowden cables with the electrical drives. In the event of failure of the stowage lock with soft top stored, the stowage lock can be released with an emergency procedure. Emergency release of the stowage lock by pressing the lever (A) with a suitable tool. Information on hazards In the event of a faulty (=sustained operation) microswitch of the storage shelf/soft-top bow, damage can occur on the rear window/soft top when the soft top is opened. F"
  },
  {
    "id": "200000467922604",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Passenger compartment sensor",
    "m54Compatible": true,
    "text": "Passenger compartment sensor The interior protection system is based on a movement detector (microwaves) that detects movements in the vehicle interior and sends corresponding signals to the ZKE general module. On the E46 Convertible, there are two interior protection system control units fitted (1 and 2, front and rear); on the E52 Z8, a control unit for radio-controlled surveillance of interior is fitted; and on the E85 Z4 an interior protection system is fitted. The front control unit is located under the centre console behind the gearshift lever/selector lever. The rear control unit is fitted under the rear seat. Function Passenger compartment (interior) monitoring A transmitter aerial is integrated in the interior protection system control unit and radio-control surveillance of interior for the purpose of generating an electromagnetic field in the vehicle. The reflections are received by the receiving aerial in the control unit and transferred to the integrated electronic circuitry for evaluation. Movements in the vehicle cause a change in the reflections and trigger an alarm via the central body electronics control module (ZKE). Notes on operation For insurance reasons (depending on national legislation), all windows must be closed at all times also when the convertible top is open. This requirement also reduces the risk of a false alarm, e.g. by persons leaning on the car. Large metal objects (e.g. metal case) shield the electromagnetic waves so that in certain areas no alarm can be recognized due to shadow effects. When the convertible top is open, an alarm may be triggered in the following instances: Precipitation (rain, snow, hail etc.) Objects that drop into the car (leaves, branches etc.) Animals that enter the vehicle (dogs, cats, birds, etc.) People who le"
  },
  {
    "id": "200000468025604",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Power windows (window regulator) (FH)",
    "m54Compatible": true,
    "text": "Power windows (window regulator) (FH) The power windows are controlled by the general module 5. The power windows are operated via pull/push switches. An additional feature of the Z8 (E52) is that it is possible to select whether the windows in the driver's and/or passenger's door can be operated from the driver's side by means of the selector switch for mirror adjustment on the driver's side. In conjunction with the ”rear power windows” option (E46), the child safety lock can be switched on and off by means of an additional switch in the centre console. On the E46 Convertible, an additional switch is provided in the centre console (central power window switch) with which all windows can be opened or closed simultaneously. On the E83, a door module is fitted in the driver's door; it incorporates switches that can be used to operate all the power windows of the vehicle. The door module has its own voltage supply. Communication with the general module 5 takes place across the LIN bus. Power window switch Operation The switches feature two switching stages in each operating direction. The first stage is used for conventional power window operation, i.e. provided the window power-window motor is not blocked, it is activated for as long as the switch is pressed or pulled. The one-touch function is activated when the second stage of the switch is operated (overpressed) and then released. The corresponding window regulator is then activated until the corresponding end position is reached. The one-touch function can be interrupted at any time by pressing the switch again in any direction. On the E46 Convertible and E52 Z8 and E85 Z4 models, the ”one-touch function” for closing windows is only available on the driver's door as these models do not have antitrap protection. The on"
  },
  {
    "id": "2000034793813104",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Radio remote control",
    "m54Compatible": true,
    "text": "Radio remote control The radio remote control is integrated in functional terms in the basic module of the ZKE. On the E46 saloon, Touring, Coupé and E83 X3 the aerial integrated in the rear window serves as the aerial. On the E46 convertible, E52, Z8, E85 and Z4, the aerial is located in the interior rear-view mirror. The radio signals are separated out in a wave trap. The wave trap transmits the signals from the radio-operated key to the basic module via a data line. All radio signals are encrypted and transmit a constantly changing code so as to prevent tampering and, consequently, unauthorised opening of the vehicle. National-market versions General Due to differing approval requirements in the various countries, there are two different versions of the radio-operated key and wave trap. Version for 433.92 MHz For all European countries (EUR version) Version for 315 MHz Primarily intended for USA, Canada and Australia. Radio-operated key Two basic types of key fob transmitter must be distinguished: - Up to 9/99, key fob transmitter with replaceable battery (standard lithium battery) - From 9/99 onwards, radio-operated key with permanently fitted, rechargeable battery. The rechargeable battery is charged in the vehicle via the electronic immobiliser ring aerial when it is in the ignition lock and terminal R is switched on (ignition lock in switch position 1 or 2). The different key fob transmitters and the various versions of them are illustrated below. Key fob transmitter with replaceable battery, 433MHz version Key fob transmitter with replaceable battery, 315MHz version Key fob transmitter with rechargeable battery. Visually identical versions for 433MHz and 315MHz. The frequency rating is printed on the back. Button assignment Three buttons on the radio-operated ke"
  },
  {
    "id": "200000467969604",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Reset, service interval indicator",
    "m54Compatible": true,
    "text": "Reset, service interval indicator On vehicles with a diagnosis socket in the engine compartment, the Service Interval Display (SIA) is reset using the familiar SIA reset. In the case of vehicles where the diagnosis socket in the engine compartment has been eliminated,the Service Interval Display is reset using the left-hand button in the instrument cluster (reset button for trip distance recorder) according to a defined sequence. Service Interval Display The Service Interval Display ( SIA ) serves the driver and workshop as a display for the due date of a distance-based inspection (oil service or inspection) or a time-based inspection. The service intervals of the vehicle are calculated not only based on the kilometres covered but they are also related to the fuel consumption. Remaining distance and remaining time to next inspection: As of ignition key position 1 or after starting the engine, the instrument cluster shows the remaining distance to the next inspection or next oil service for a few seconds. By pressing the right-hand button (clock button) in the instrument cluster while the remaining distance to the next due inspection or oil service is indicated the display alternates between the remaining distance display and the time-based inspection display every time the button is pressed. While the Service Interval Display is shown, the distance and trip distance recorders as well as the on-board computer functions are hidden. If the remaining distance is preceded by a minus sign this indicates that the remaining distance has already been exceeded by the indicated amount. The data of the Service Interval Display ( SIA ) is also stored in the light switch centre ( LSZ ). If the instrument cluster is replaced, then coded and assigned by means of the vehicle identificat"
  },
  {
    "id": "200000444439904",
    "source": "FUB/Pinout",
    "category": "Body & Comfort (GM5 / IHKA / ULF)",
    "title": "Sprayer for heating and air conditioning in E85 (store tool)",
    "m54Compatible": true,
    "text": "Enclosure 1 for SI 1 26 03 (044) En Sprayer for heating and air conditioning in E85 (store tool) Sprayer 64 1 490 (for LHD vehicles) Sprayer 64 1 490 consists of the following elements: 1 = 64 1 491 Spray lance 2 = 64 1 492 Guide Sprayer 64 1 250 (for RHD vehicles) Sprayer 64 1 250 consists of the following elements: 1 = 64 1 251 Spray lance 2 = 64 1 252 Guide The shape of the spray lance has been perfectly adapted to the housing of the heating and air-conditioning system. The spray lance is used in conjunction with spray gun 81 45 9 429 217 manufactured by SATA. The cleaning agent \"Seku-Aircond\" can be ordered using part number 81 22 9 410 394. The capacity of the gun and the arrangement of the spray openings in the spray lance allow a spraying time of approx. 1.15 minutes. The necessary preliminary work and the precise application of the sprayer are described in the following Repair Instructions: RAE8564-6451001 ."
  },
  {
    "id": "200000439253404",
    "source": "SBT Enclosure",
    "category": "Bus & Diagnostics",
    "title": "E39, E46, E53, E85 Bluetooth aerial",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Bluetooth aerial Page / E39, E46, E53, E85 Bluetooth aerial Installation location The Bluetooth aerial is dependent on the series installed (without graphic). Model series Body Installation location E39 Saloon/sedan Touring On the back of the roofliner, rear, centre Under the centre console E46 All Under the centre console E53 In the luggage compartment, rear, left E85 In the storage compartment in the partition wall, left beside the navigation computer Design The Bluetooth aerial is located in an enclosed housing. 1) Bluetooth aerial 2) Aerial connector Operating principle The Bluetooth aerial is the transceiver aerial on the Telematic Control Unit (TCU). Bluetooth aerial enables communication with the Bluetooth handset to be conducted. The Bluetooth aerial is designed for a frequency of 2.45 GHz (Gigahertz) (= frequency of the Bluetooth radio standard)."
  },
  {
    "id": "200000439349804",
    "source": "SBT Enclosure",
    "category": "Bus & Diagnostics",
    "title": "E39, E46, E53, E85 Bluetooth handset",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Bluetooth handset Page / E39, E46, E53, E85 Bluetooth handset Installation location The Bluetooth handset is stored in the eject box in the storage tray on the centre console. Item Explanation Item Explanation 1 Eject button 2 Bluetooth handset 3 SIM card holder (SIM card = Subscriber Identity Module) 4 Eject box (card reader and charger integrated) Construction The Bluetooth handset comprises components, only some of which are illustrated here:Not shown here are the following components of the Bluetooth handset: The electronics for phone functions The electronics for Bluetooth technology Power supply (e.g. for the lithium-ion battery) Microphone (on the back of the housing) Speaker (on the back of the housing) Shown here are the following components of the Bluetooth handset: Item Explanation Item Explanation 1 Housing 2 LC display (LCD = Liquid Crystal Display) 3 Keyboard Operating principle The Bluetooth handset locked into the Eject box is released by pressing the Eject button. To make it easier to remove the Bluetooth handset from the Eject box, it can be lifted at one side.With the Bluetooth handset locked into place, the contacts on the Blueto"
  },
  {
    "id": "200000439389204",
    "source": "SBT Enclosure",
    "category": "Bus & Diagnostics",
    "title": "E39, E46, E53, E85 Bluetooth mobile phone in snap-in adapter",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Bluetooth mobile phone in the snap-in adapter E39, E46, E53, E85 Bluetooth mobile phone in snap-in adapter Installation location The Bluetooth mobile phone is clipped into the centre console by means of a snap-in adapter on the base plate. Design With a suitable snap-in adapter for the ULF universal charging and hands-free unit, every Bluetooth mobile phone which fits this snap-in adapter can be used. Index Explanation Index Explanation 1 Snap-in adapter 2 Triband Bluetooth mobile phone Ericsson T39 Note: Approved Bluetooth mobile phones Information about Bluetooth mobile phones and appropriate snap-in adapters can be obtained from the BMW Parts Department. At present, the following Bluetooth mobile phones are approved for vehicles in the BMW Group. Triband Bluetooth mobile phone Nokia 6310 Ericsson T39 Siemens S55 Dual-band Bluetooth mobile phone Nokia 6310 Index Explanation Index Explanation 1 triband Bluetooth mobile phone, Nokia 6310 i 2 Triband Bluetooth mobile phone Ericsson T39 3 Triband Bluetooth mobile phone, Siemens S55 Operating principle When clipped into the snap-in adapter, the Bluetooth mobile phone is connected to the ULF steering wh"
  },
  {
    "id": "200000439408404",
    "source": "SBT Enclosure",
    "category": "Bus & Diagnostics",
    "title": "E39, E46, E53, E85 Bluetooth radio standard",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 Bluetooth radio standard Page / E39, E46, E53, E85 Bluetooth radio standard Bluetooth radio standard Bluetooth is a new short-distance radio standard in which multiple devices with Bluetooth capabilities can communicate with each other simultaneously. Bluetooth allows up to 8 Bluetooth-compatible gearbox/reception devices within the space of up to 10 m to be networked together. On the Telematic Control Unit (TCU) with optional equipment 638 ”Professional car phone” only one single Bluetooth handset is connected up and able to participate in communication. Note: with optional equipment 638 ”Professional car phone”, only operate with a Bluetooth handset is possible. It is not possible to connect up a laptop computer with Bluetooth interface or a Personal Digital Assistant (PDA) with Bluetooth interface. Index Explanation Index Explanation 1 Bluetooth-capable handset 2 Wireless headest with microphone 3 Personal Digital Assistand (PDA) with Bluetooth interface (at present no operation possible with the TCU) 4 Laptop with Bluetooth interface (at present no operation possible with the TCU) Radio frequency With Bluetooth, the licence-free global Industria"
  },
  {
    "id": "2000018653056304",
    "source": "FUB/Pinout",
    "category": "Bus & Diagnostics",
    "title": "Functional description Bluetooth test IMIBR2",
    "m54Compatible": true,
    "text": "Functional description Functional description Bluetooth test IMIBR2 Bluetooth test with the (IMIB) Integrated Measurement Interface BoxR2 Using the Integrated Measurement Interface Box R2 (IMIB) it is possible to perform an independent Bluetooth test of the vehicle components. The IMIB acts in a similar way to a mobile phone, and can be connected to the vehicle to checked in this way. Please refer to the operating instructions of the vehicle for the procedure for establishing a Bluetooth connection to the vehicle, also known as Bluetooth pairing. Note: The result of the Bluetooth test, as an independent version on the IMIB, is not taken over into the diagnosis report. The Bluetooth test is to be used as an additional tool for the diagnosis on the vehicle. If the test is not completed successfully, a vehicle diagnosis must be performed using the diagnosis system! Warranty-related invoicing can only take place after a full diagnosis has taken place. The following general conditions must be taken into account in order to be able to successfully carry out the Bluetooth test. The latest software must be installed on the IMIB. Battery charger connected. Ignition turned on. Perform Bluetooth test with the IMIB on the driver's seat. Determine the Bluetooth passkey if necessary. Note! The Bluetooth passkey to be used can be found in the vehicle documentation or on the label on the telephone control unit for vehicles E46, E83, E53, E85, E86, E65, E66, E67, E68 and RR1, RR2, RR3 (depending on equipment). This can additionally be read out via the control unit functions of the telephone control unit. The examples listed in the description refer only to connections with BMW vehicles. The system behaves identically for vehicles of the type MINI or Rolls-Royce. In the Integrated Measur"
  },
  {
    "id": "2000008383940104",
    "source": "FUB/Pinout",
    "category": "Bus & Diagnostics",
    "title": "Functional description of integrated Bluetooth check",
    "m54Compatible": true,
    "text": "Functional description Functional description of integrated Bluetooth check Bluetooth check for mobile end devices with a Bluetooth connection The Integrated Measurement Interface Box (IMIB) makes it possible to carry out a Bluetooth check in the vehicle. The IMIB acts in a similar way to a mobile phone, and can be connected to the vehicle to checked in this way. Please refer to the operating instructions of the vehicle for the procedure for establishing a Bluetooth connection to the vehicle, also known as Bluetooth pairing. A procedure for carrying out the Bluetooth check is available in the ISTA diagnosis system. Note: It is necessary to connect the IMIB to an ISID via the network in order to carry out the Bluetooth check. The result of the Bluetooth check is recorded in the diagnosis report. The Bluetooth check must be used as an additional tool for performing diagnoses on BMW group vehicles. If the check has not been performed successfully, a vehicle diagnosis must be performed using ISTA! Warranty-related invoicing can only take place after a full diagnosis has taken place. In order to carry out the Bluetooth checks successfully, the following general conditions must be taken into consideration. The latest software must be installed on the IMIB. Battery charger connected. Ignition turned on. During the Bluetooth check, the IMIB must be on the driver's seat of the vehicle being checked. Determine the Bluetooth passkey if necessary. Note: The Bluetooth passkey to be used can be found in the vehicle documentation or on the label on the telephone control unit for vehicles E46, E83, E53, E85, E86, E65, E66, E67, E68 and RR1, RR2, RR3 (depending on equipment). This can additionally be read out via diagnosis and the control unit functions of the telephone control unit. Th"
  },
  {
    "id": "200000439358604",
    "source": "FUB/Pinout",
    "category": "Bus & Diagnostics",
    "title": "Overview of bus structures: E85 until 01/2006",
    "m54Compatible": true,
    "text": "Overview of bus structures: E85 until 01/2006 Page / Overview of bus structures: E85 until 01/2006 E85: Z4, Roadster Manufacturing period: since 2002 Model series E85, Z4 has the following data buses: K-bus: Body bus PT-CAN: Powertrain Controller Area Network Byteflight Note: Abbreviations for control unit names In the following overview, the control units have the current abbreviations from diagnosis and programming. The abbreviations used for the control units are listed in alphabetical order and explained in a separate section. [For more information, please refer to SI Technology (SBT) 00 01 03 035] The following control units are numbered: Control units that cannot be programmed and cannot be encoded and which do not appear in the quick test. These control units do not have an abbreviation, just a number. Control units with control unit designation from the time before electrical system 2000: Besides the abbreviation, these control units have a number for entering in the table. On the history of control unit designations: Since the start of series production of the E65 (electrical system 2000), the control unit designations have been harmonised. Earlier model series have varying control unit designations. For technical reasons associated with the system, these control units have not been renamed. This is because: These control unit designations appear in the quick test on the BMW diagnosis system. Description of bus numbering and labelling systems Item Description Item Description 1 Diagnosis wire The BMW diagnosis system connects the two data connection TxD1 and TxD2 to a single diagnosis wire. 2 OBD: On-board diagnosis For on-board diagnosis, only those control units that are connected to the TxD2 data wire are read off. 3 NAJ: Japan navigation computer (predecess"
  },
  {
    "id": "200000439280404",
    "source": "FUB/Pinout",
    "category": "Chassis & DSC",
    "title": "DSC sensor: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": true,
    "text": "DSC sensor: E85, E86, E87, E90, E91, E92, E93 Page / DSC sensor: E85, E86, E87, E90, E91, E92, E93 Installation location > E85, E86 The DSC sensor is secured to the floor of the vehicle under the front-passenger seat. Item Description Item Description 1 DSC sensor 2 Right-hand doorway >E87, E90, E91, E92, E93 The DSC sensor is located on the seat cross member under the driver's seat. A separate DSC sensor is used for the special equipment ”Active Steering” (redundant sensor system). The illustration shows the installation location on the E90, E91, E92, E93. The installation location is similar on the E87 Item Description Item Description 1 Seat cross-member on driver's side 2 DSC sensor on vehicles without Active Steering (”simple” DSC sensor) 3 DSC sensor on vehicles with Active Steering (”redundant” DSC sensor) Construction The DSC sensor works as a rotation-rate sensor and as an acceleration sensor. The simple DSC sensor consists of: Housing with connector Rubber damper for protection against mechanical overload Sensor element with 2 rotation-rate sensors Board for CAN interface with 1 acceleration sensor and 1 rotation-rate sensor > E85, E86: The longitudinal-acceleration sensor is not part of the DSC unit but rather part of the DSC sensor. The DSC sensor with special equipment ”Active Steering” consists of: Housing with connector Damper to prevent mechanical overstressing Sensor element with 2 rotation-rate sensors Board for CAN interface with 2 acceleration sensors > E85, E86 The DSC sensor is connected to the DSC control unit via a separate CAN. Only the DSC sensor is connected to this CAN. > E87, E90, E91, E92, E93 The DSC sensor is connected to the DSC control unit by the F-CAN (chassis CAN). The illustration shows the DSC sensor on the E90, E91, E92, E93. Item"
  },
  {
    "id": "200000439342804",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 Brake pressure sensors",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 Brake pressure sensors E85 Brake pressure sensors Installation location The two brake pressure sensors are installed on the tandem brake master cylinder in the pressure connection to the front axle brake circuit and to the rear axle brake circuit. Index Explanation Index Explanation 1 Brake pressure sensor 1 (rear axle brake circuit) 2 Brake pressure sensor 2 (front axle brake circuit) Construction The two brake pressure sensors are capacitive sensors. A plate capacitor serves as the pressure sensor. One plate on the plate capacitors is fixed in position. The other plate is mounted moveable on a spring. Operating principle The pressure in the hydraulic circuit generates a force on the plate capacitor. When the force on the moving plate of the plate capacitor changes, the distance between the plates changes. The capacity changes in response to the distance between the plates. The brake pressure sensor delivers an analogue signal in the measuring range from 0 to 250 bar. The DSC uses the signal from the brake pressure sensors to derive: Estimate of values such as cornering force and brake force for all relevant driving conditions (unbraked, partially braked, ABS con"
  },
  {
    "id": "200000439377604",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 DSC sensor",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 DSC sensor E85 DSC sensor Installation location The DSC sensor is secured to the floor assembly under the front passenger seat. Index Explanation Index Explanation 1 DSC sensor 2 Entrance, right Construction The DSC sensor combines the functions of the rotation-rate sensor and the acceleration sensor. The DSC sensor consists of: Housing with plug connector Damper to prevent mechanical overloading Sensor element Housing cover The sensor element consists of 2 piezoelectric acceleration sensors. A spring-mounted weight is hung in the measuring cell of the acceleration sensor. The DSC sensor is connected to the DSC control unit by a separate CAN interface (Private CAN). Operating principle During accelerated motor, 2 spring-mounted weights are accelerated at the same time. The force necessary for this creates a mechanical voltage in the piezoelectrical material. The shift in electrical charge this creates is picked up with electrodes made of metal and processed as an electrical signal. The yaw rate is derived from the difference between the two acceleration signals. The DSC sensor thus delivers a yaw rate and an acceleration signal."
  },
  {
    "id": "200000439340804",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 DSC unit Mk60",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 DSC unit Mk60 E85 DSC unit Mk60 Index Explanation Index Explanation 1 Spring strut dome 2 DSC hydraulic control unit Installation location The DSC unit is located at the front left side of the spring strut dome. Construction The DSC unit comprises the following components: DSC control unit Hydraulic unit with hydraulic valves Integrated return pump The separating line for the DSC unit runs through the solenoid valve: The electrical components on the valves (valve coils) are assigned to the DSC control unit and are directly connected to the printed circuit board (PCB). The mechanical components in the valve (primarily the valve tops with valve tappets) are peened into the hydraulic unit. The valve tappets move in response to the magnetic field generated by the valve coils. The valve tappets lock/open the hydraulic connections via the valve seat. In the hydraulic unit, the return pump is integrated. The return pump has 2 pump elements (driven by eccentrics), which supply fluid into the brake circuit serving the front and rear axles. The return pump is also driven by an electric motor (also refer to notes for service). The DSC control unit is integrated into the vehi"
  },
  {
    "id": "200000439437604",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 Encoding/programming of DSC Mk60",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 Encoding/programming of DSC Mk60 E85 Encoding/programming of DSC Mk60 Encoding of the LWS (steering wheel sensor) Important! Encode the LWS The LWS needs to be encoded again whenever it is replaced. After this encoding operation, the straight-ahead position needs to be calibrated. During calibration, the steering wheel position set is stored in the steering angle sensor as the straight-ahead position. For this reason, the steering wheel must be precisely in the straight-ahead position when the front wheels are calibrated. Calibration must be performed with the BMW diagnosis system. In order to perform its internal calculations, the steering angle sensor requires model-specific data which has to be loaded onto it by means of coding. For this reason, during encoding, the vehicle identification number (VIN) from the instrument panel is permanently saved in the LWS. The vehicle identification number (VIN) is requested after every engine start. Recalibration is required if the two figures do not match. This prevents a new or second-hand LWS being installed before its steering angle signal has been calibrated. Replacement of DSC control unit After replacement of the DSC"
  },
  {
    "id": "200000439352204",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 General notes on DSC Mk60",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 General notes on DSC Mk60 E85 General notes on DSC Mk60 Calibration of sensors for the DSC Adjustment must always be carried out after the following operations: Replacement of DSC control unit Replacement of steering-angle sensor Replacement of a DSC sensor Replacement of a brake pressure sensor Adjusting procedure on the steering geometry Work on the steering unit of the front axle. When adjusting the sensors for the DSC, the actual values are calibrated. Important! Removing DSC control unit Whenever the DSC control unit is replaced, always consult the repair instructions (special tool)."
  },
  {
    "id": "200000439301204",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 Steering angle sensor",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 steering angle sensor E85 Steering angle sensor Installation location The steering angle sensor is fitted to the steering shaft. Index Explanation Index Explanation 1 Steering angle sensor Construction The steering angle sensor is a potentiometer with 2 sliding contacts offset by 90°. The use of 2 sliding contacts allows identification of the direction of rotation. Operating principle The DSC needs the steering angle for its functions. The steering angle determined by the sliding contacts (2 voltage values) comprise a full steering wheel turn. After 360° steering wheel turn, the voltage values are repeated. This means that the steering angle sensor also counts the steering wheel turns. The total steering angle is thus formed from the currently measured steering angle and the number of steering wheel turns. The steering angle sensor converts the signal into a digital protocol (CAN message). Index Explanation Index Explanation 1 Reference voltage 2 Sliding contact 1 voltage 3 Sliding contact 2 voltage 4 GND 5 Steering angle To ensure the steering angle including steering wheel turns are available at ignition ON, the steering angle sensor has a permanent power source"
  },
  {
    "id": "200000439434404",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 System overview DSC Mk60",
    "m54Compatible": true,
    "text": "SBT Enclosure E85 System overview DSC Mk60 E85 System overview DSC Mk60 - Bus connection Index Explanation Index Explanation CID Central information display CDC CD changer (Compact Disc Changer) CVM Soft top module DME Digital Engine Electronics DSC Dynamic Stability Control EGS Electronic gearbox control unit EPS Electric Power Steering (electromechanical power steering) EWS Electronic immobiliser GM Basic module HIFI Top-HiFi amplifier (digital sound processor DSP) IHKA Integrated automatic heating / air conditioning system IHKS Integrated heating and air-conditioning control IHS Integrated heater control LWS Steering angle sensor LSZ Light switch cluster NAV Navigation system PDC Park Distance Control RADIO Radio RLS Rain-light solar sensor SBSL Satellite, B-pillar, left SBSR Satellite, B-pillar, right SIM Safety and information module (national market version US, 2 door pressure sensors on SIM) SM Seat module SMG Sequential Manual Gearbox SMG SZM Centre console control panel TEL Control unit for phone (universal charger and hands-free system ULF or Telematics Control Unit TCU) VM Video module - Inputs/outputs Index Explanation Index Explanation 1 DSC hydraulic unit (consisting"
  },
  {
    "id": "200000439307404",
    "source": "SBT Enclosure",
    "category": "Chassis & DSC",
    "title": "E85 Wheel speed sensors",
    "m54Compatible": true,
    "text": "E85 SBT Enclosure E85 Wheel speed sensors On the DSC Mk60, active speed sensors are employed. The active wheel speed sensors operate in accordance with the magneto-resistive principle (same technology as E46). Magneto-resistive means: a change in electrical resistance in response to a magnetic field. Construction Depending on the type of vehicle or installation location, different designs of wheel speed sensors are used. The encoded connectors on the DSC Mk60 are blue. DSC Mk60 uses the familiar increment gears. Sensor element and evaluation electronics are housed separately inside the sensor housing. This arrangement ensures advantages with regard to temperature characteristics of the sensor. Refer to graphic for precise details of the sensor layout. Index Explanation Index Explanation 1 Increment wheel 2 Sensor cable with grommet 3 Mounting section 4 Contact ring 5 Sensor housing 6 Permanent magnet 7 Sensor element 8 Evaluation electronics 9 Base for the sensor element Operating principle The permanent magnet in the wheel speed sensor creates a magnetic field. The magnetic field lines are positioned at a right angle to the sensor layer on the sensor element. The reluctor ring ind"
  },
  {
    "id": "200000439422404",
    "source": "FUB/Pinout",
    "category": "Chassis & DSC",
    "title": "Inlet valves and distribution valves: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": true,
    "text": "Inlet valves and distribution valves: E85, E86, E87, E90, E91, E92, E93 Page / Inlet valves and distribution valves: E85, E86, E87, E90, E91, E92, E93 Because these solenoid valves work like analogue solenoid valves, they are known as ”analogised” solenoid valves. Installation location The analogised solenoid valves are installed alongside the other solenoid valves in the valve block of the DSC hydraulic unit. The following analogised solenoid valves are installed: Inlet valves to the wheel brakes (4x) Distribution valves (2x) Construction Item Description Item Description 1 Analogised solenoid valve (example: inlet valve) 2 Volumetric flow 3 Pressure difference 4 Valve seat The shape of the valve seat is such that the flow forces effect a proportional characteristic. How it works The inlet and distribution valves in the DSC unit are actuated in such a way that they work like conventional analogue solenoid valves (thus the name ”analogised”). This means that variable maps can be used for the flow volume. In contrast to digitally actuated solenoid valves with the positions OPEN or CLOSED, a much more precise regulation is possible. However, the maps for flow volume must be calibrated in the vehicle. For further information, please refer to: Information for Service staff on DSC Mk60E5. With its analogised solenoid valves, DSC Mk60E5 achieves the following improvements: Enhanced comfort through reduced noise and reduced pulsating of the brake pedal More dynamic regulation at low temperatures Reduced stopping distance as wheel brakes are pre-tensioned New DSC functions, e.g. start-off assistant"
  },
  {
    "id": "200000439442604",
    "source": "FUB/Pinout",
    "category": "Chassis & DSC",
    "title": "Steering-angle sensor: E85, E86",
    "m54Compatible": true,
    "text": "Steering-angle sensor: E85, E86 Page / Steering-angle sensor: E85, E86 Installation location The steering-angle sensor is fitted to the steering spindle. Item Description Item Description 1 Steering-angle sensor Construction The steering-angle sensor is a potentiometer with 2 sliding contacts offset by 90°. The use of 2 sliding contacts allows the direction of turn to be recognised. How it works DSC needs the steering angle for its function. The steering angles detected by the sliding contacts (2 voltage values) make up a complete turn of the steering wheel. Once the steering wheel has been turned through 360°, the voltage values are repeated. The steering-angle sensor thus also counts the number of turns of the steering wheel. The total steering angle is thus formed from the currently measured steering angle and the number of turns of the steering wheel. The signal is converted into a digital protocol (CAN message) by the steering-angle sensor. Item Description Item Description 1 Reference voltage 2 Voltage at sliding contact 1 3 Voltage at sliding contact 2 4 Earth 5 Steering angle To ensure that the steering angle, including the number of turns of the steering wheel, is available when the ignition is ON, the steering-angle sensor is always under voltage from terminal 30. Open circuits would cause the number of turns of the steering wheel in the steering-angle sensor to be lost. To allow the steering-angle sensor to remain operational after an open circuit, the DSC control unit learns the steering angle by means of a plausibility check (initialisation). The DSC control unit derives the steering angle from the wheel speeds on the front axle. The plausibility check is made by comparison with other sensor signals and recognises when the vehicle is being operated with an"
  },
  {
    "id": "200000439306404",
    "source": "FUB/Pinout",
    "category": "Chassis & DSC",
    "title": "System overview - Run Flat Indicator: E46, E53, E83, E85, E86",
    "m54Compatible": true,
    "text": "System overview - Run Flat Indicator: E46, E53, E83, E85, E86 Page / System overview - Run Flat Indicator: E46, E53, E83, E85, E86 - Inputs/outputs Item Description Item Description 1 Wheel-speed sensors 2 DSC control unit 3 Instrument cluster (KOMBI) 4 Diagnosis wire 5 RPA button PT-CAN Powertrain CAN - System circuit diagram Item Description Item Description 1 Wheel-speed sensors 2 DSC control unit 3 Instrument cluster (KOMBI) 4 Diagnosis wire 5 RPA button PT-CAN Powertrain CAN"
  },
  {
    "id": "200000453760604",
    "source": "FUB/Pinout",
    "category": "Connector Pinouts",
    "title": "A11a Heating/air conditioning system",
    "m54Compatible": true,
    "text": "Pin assignments A11a Heating/air conditioning system Plug connector overview Number X-pin, colour Description X610 26-pin, blue Plug connector Heating/air conditioning system X4714 18-pin, blue Plug connector Heating/air conditioning system Pin assignments at plug connector X610 Pin Type Description / Signal type Connection / Measuring notes 1 E Terminal 30 Fuse F39 2 E Terminal 15 Fuse F22 3 E Terminal 58g Light switch cluster 4 M Ground Ground connector 5 Not used 6 A Signal, auxiliary water pump Not M54 Auxiliary water pump 7 Not used 8 A Compressor control Control valve, refrigerant compressor 9 E/A K-bus signal K-bus connector 10 Not used 11 Not used 12 Not used 13 A Signal, rear window defogger Rear defogger relay 14 A Signal, rear window defogger Rear defogger relay 15 E Compressor enable from DME DME control unit 16 A Supply, A/C pressure sensor Coolant pressure sensor 17 E Pressure sensor signal, air conditioning system Coolant pressure sensor 18 M Ground Coolant pressure sensor 19 Not used 20 Not used 21 Not used 22 Not used 23 Not used 24 Not used 25 Not used 26 Not used Pin assignments at plug connector X4714 Pin Type Description / Signal type Connection / Measuring notes 1 A Supply, MI-bus motors Stepper motors 2 E Ground, MI-bus motors Stepper motors 3 E/A MI-bus Stepper motors 4 A Blower control voltage Blower output stage 5 E Evaporator temperature sensor Evaporator temperature sensor 6 M Sensor ground, air conditioning system Evaporator temperature sensor 7 E Signal inputs Microswitch, air distribution 8 M Sensor ground, air conditioning system Microswitch, air distribution 9 Not used 10 Not used 11 Not used 12 Not used 13 A Signal, fresh air/recirculating air flap actuator Fresh air/recirculating air flap motor 14 M Ground signal, fresh air/recirculati"
  },
  {
    "id": "200000454272404",
    "source": "FUB/Pinout",
    "category": "Connector Pinouts",
    "title": "A149a Car access system",
    "m54Compatible": true,
    "text": "Pin assignments A149a Car access system Plug connector overview Number X-pin, colour Description X10318 41-pin, black Component connector Car access system X14027 14-pin, black Component connector Car access system Pin assignments at plug connector X10318 Pin Type Description / Signal type Connection / Measuring notes 1 A Signal, terminal 30G Relay, terminal 30G 2 A Signal, terminal R Brake light switch 3 E Signal Clutch switch module Clutch switch module 4 A Signal, terminal R Passenger's seat occupancy detection 5 Not used 6 Not used 7 A Signal, terminal 15 Relay, fuel injectors M54 engine 8 A Signal, terminal 15 Relay, terminal 15 9 A Signal, terminal 15 Steering column switch cluster 10 Not used 11 Not used 12 M Ground Ground point 13 A Signal, terminal 15 OBDII socket 14 A Signal, terminal 15 Light module 15 Not used 16 Not used 17 Not used 18 A Wake-up signal, terminal 15 Active cruise control 19 A Wake-up signal, terminal 15 Connector , terminal 15 wake-up signal 20 A Signal, electronic vehicle immobilizer DME control unit Digital diesel electronics control unit 21 E Supply Fuse F7 22 A Signal, starter terminal 50 Starter 23 Not used 24 Not used 25 M Ground Ground point 26 A/E CAN bus low CAN-bus connector 27 Not used 28 A Signal, engine start DME control unit Digital diesel electronics control unit 29 E Signal, centre lock Hazard warning/central locking switch 30 Not used 31 E Signal, rear left wheel speed Connector X1101 (rear left wheel speed) 32 E Brake light switch signal Brake light switch 33 E Signal, remote control services Aerial tuner with remote control receiver 34 E Supply Fuse F15 35 A/E Signal, CAN-bus CAN-bus connector 36 A Telephone ON signal TCU 37 Not used 38 E Signal, front lid contact Bonnet contact 39 E Rear lid open signal Rear lid release s"
  },
  {
    "id": "200000454680204",
    "source": "FUB/Pinout",
    "category": "Connector Pinouts",
    "title": "A2 Instrument cluster",
    "m54Compatible": true,
    "text": "Pin assignments A2 Instrument cluster Plug connector overview Number X-pin, colour Description X16 18-pin, black Plug connector Instrument cluster Pin assignments at plug connector X16 Pin Type Description / Signal type Connection / Measuring notes 1 M Control unit ground Ground point Ground connector right-hand drive 2 Not used 3 E Battery charge indicator lamp signal (terminal 61) DME control unit, DDE control unit, Alternator (M54) 4 E Oil pressure indicator lamp Oil pressure switch Without oil pressure switch DME/DDE control unit DME control unit Digital diesel electronics control unit 5 E Hand brake indicator lamp Parking brake switch 6 Not used 7 E Terminal 30 Fuse F24 8 E Night light signal Light module 9 Not used 10 Not used 11 Not used 12 Not used 13 A Airbag indicator lamp Airbag diagnostic module 14 Not used 15 A ABS warning lamp ABS/DSC control unit ABS/ASC control unit 16 Not used 17 E Terminal 15 Fuse F18 18 Not used"
  },
  {
    "id": "200000467535104",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Exhaust flap",
    "m54Compatible": true,
    "text": "Exhaust flap Exhaust flap To realize an active silencer system, the exhaust system was given a controlled electro-pneumatic exhaust flap at the tail pipe of the main silencer. The exhaust flap is open (spring force) in idle setting, the vacuum unit is aerated. The DME control unit actuates an electronic switch-over valve which supplies vacuum to a vacuum unit. If the DME control unit requires that the exhaust flap is closed, the control unit outputs ”earth” and the electric changeover valve is activated. Vacuum from the vacuum accumulator is applied to the vacuum unit and the exhaust flap is closed. A minimum vacuum of approx. 200 mbar is required to close the exhaust flap. The angle of flap movement is approx. 70°. Electrical activation takes place by means of the DME engine control unit after evaluating various input variables: - Road speed signal > 3 km/h - Engine speed signal - Engine load signal - Engine temperature The vacuum reservoir is necessary as the M52 B28, M54 B30 and M56 B25 engines only have a very low vacuum in the intake pipe at full load. The volume of the vacuum reservoir is set in such a way that 5 switching operations of the exhaust flap can be carried out in succession with the throttle valve in full load position. This is sufficient for normal engine operation as the vacuum level is built up in the vacuum reservoir in each temporary partial load setting of the throttle valve."
  },
  {
    "id": "200000468010404",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Ignition coil",
    "m54Compatible": true,
    "text": "Ignition coil Individual ignition coils are installed in the M52 and M54 engine. Ignition current feedback (ZSR) resistance The following faults are detected based on the ZSR resistance: - Short-circuits and open-circuits in the primary ignition circuit - No ignition sparks in secondary circuit"
  },
  {
    "id": "200000455433004",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Installing the blow-by heating - E85",
    "m54Compatible": true,
    "text": "Enclosure 3 to SI 11 02 05 (237) Installing the blow-by heating - E85 Repair instructions for installation of the heated crankcase ventilation line Remove the intake plenum, see 11 61 050 . Remove the power supply for the blow-by heating (E85/part number 7 556 893) from the vehicle-specific installation kit and connect it to the plug connection (1) of the new intake plenum (M54/B25 or M54/B30) at the rear. Install the new intake plenum, see 11 61 050 . Guide the power supply including corrugated tubing along the bulkhead towards the top and secure it to the available wiring harness using cable straps. Open the electronics box. Pull off the relay (1) for the fuel injector (X6327/ white and green). Attention! Do not damage the hose of the brake fluid expansion tank! Position and secure special tool 00 9 350 (template) on the outer wall (1) of the electronics box. Place the cover (2) to protect cables and hoses next to the electronics box. Cut out the outer wall of the electronics box along the inner contour (1) of special tool 00 9 350 using a commercially available hot cutter (2). Remove special tool 00 9 350 and deburr the cut area. Warning! Note risk of burning when handling the hot cutter. Do not breathe in vapours. When working in closed rooms:Extract vapours developing during cutting using an extractor. Note: Additional safety information, see operating instructions of the hot cutter. Insert the corrugated tubing (1) including rubber grommet (2) into the aperture of the electronics box. Screw the grounding cable (3) of the power supply to the bulkhead. Unlock the equipment holder in the electronics box and remove it towards the top. Remove the relay base (X6327) (2) from the equipment holder. Open the secondary lock (1) on the relay base (2) using special tool 61 1"
  },
  {
    "id": "200000468340604",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Intake air temperature sensor",
    "m54Compatible": true,
    "text": "Intake air temperature sensor The intake air temperature sensor is integrated in the mass air flow sensor while on the M52, M54 and M56 engines it is screwed into the air intake manifold. A precision ballast resistor (NTC resistor) is used to convert the temperature into a measurement value which can be evaluated electrically by the DME control unit. The intake air temperature sensor is not required for correction of the injection timing as the intake air temperature is automatically taken into consideration in the air mass measuring procedure. The intake air temperature sensor is required for the start procedure in conjunction with the engine coolant temperature sensor. The resistance values of both sensors supply exact information for calculating the injection timing. In this way hot start problems in particular are avoided. The air column in the mass air flow sensor can oscillate during the start procedure. For this reason, the value output by the mass air flow sensor cannot be used as a correct value for injection timing. During the start procedure, the temperature sensors are therefore used as a measured variable up to a freely programmable engine speed threshold."
  },
  {
    "id": "200000467102704",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "MS45/MSV80: EAC sensor",
    "m54Compatible": true,
    "text": "Functional description MS45/MSV80: EAC sensor The radiator with EAC sensor has a special coating made of manganese oxide that positively influences the reduction of ozone. This reduction in ozone lead to a sustained improvement in the ambient air. The EAC sensor (Environmental Air Catalyst Sensor) can be used to electronically check the fitting of the coated radiator that is prescribed by the exhaust emission regulations. The EAC sensor is connected to the radiator in such a way that it cannot be disconnected. If the EAC sensor fails, it must always be replaced together with the radiator. The EAC sensor continuously transmits signals to the engine control unit. If an uncoated radiator without EAC sensor is fitted after a defect on the vehicle or on the radiator, there are no more signals. The engine control unit recognises this and the emissions warning lamp is switched on."
  },
  {
    "id": "200000467988404",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Oxygen sensors before catalytic converter",
    "m54Compatible": true,
    "text": "Oxygen sensors before catalytic converter In order to maintain optimum efficiency of the catalytic converters, the system endeavours to provide the ideal air-fuel mixture ratio (Lambda = 1) for combustion. Stereo lambda control is used on the M52 with MS42 and M54 with MS43. The oxygen sensors are mounted in the exhaust manifold. There is only one bank on the M43 with BMS46. The oxygen sensors are mounted in the Y-pipe. They measure the residual oxygen in the exhaust gas and send corresponding voltage values to the control unit. Here, if necessary, the mixture composition is corrected accordingly in that the injection timing is varied. In the event of the oxygen sensor failing, the engine control unit assumes emission control with a programmed substitute value (approx. 0.45 V). This location allows the dead times for the individual exhaust paths to be reduced and more precisely monitored. On the M52 and M54, each oxygen sensor registers three cylinders with corresponding exhaust section (cylinders 1-3 and 4-6). Test example: If the injector opening time of the first line of cylinders (cylinders 1-3) is changed, a reaction should be observed on the oxygen sensor of the first line. If this is not the case, renew the probes. On the M43, one oxygen sensor senses all 4 cylinders. The operation of the control oxygen sensor is similarly monitored. Malfunctions of the oxygen sensor, e.g. caused by using leaded fuel, are detected in the engine control unit by a change in the lambda control frequency. The oxygen sensors are heated as a temperature of approx. 300 °C is required for effective operation of the oxygen sensors. The heater is actuated by the engine control unit."
  },
  {
    "id": "200000466767204",
    "source": "FUB/Pinout",
    "category": "Engine (M54 / MS45)",
    "title": "Suction-jet pump system",
    "m54Compatible": true,
    "text": "Suction-jet pump system The suction jet pump serves the purpose of generating the vacuum necessary for the brake booster. When no power is applied, the suction jet pump valve is open and has a brake pressure boosting effect. Depending on the engine temperature and selector-lever setting, the suction-jet-pump valve is supplied with current if the partial vacuum is also sufficient without suction-jet pump. The suction jet pump valve is installed on the M52 with the MS42 only in the E46 up to 4/98 and on the M43 with BMS46 only in vehicles with automatic transmission. On the models not mentioned above and in general on the M54 with MS43, the suction-jet pump runs continuously. In these cases, no suction-jet-pump valve is fitted."
  },
  {
    "id": "200000439445604",
    "source": "SBT Enclosure",
    "category": "General E85 Technical",
    "title": "E39, E46, E53, E85 functional sequences",
    "m54Compatible": true,
    "text": "SBT Enclosure E39, E46, E53, E85 ULF functional sequences E39, E46, E53, E85 functional sequences Automatic prioritisation of connected Bluetooth mobile phones Up to 4 Bluetooth mobile phones can be signed on in sequence to the universal charger and hands-free system. If there are several mobile phones in the reception area of the ULF, the mobile phone most recently connected to the ULF is the one with the highest priority. Only the most recent mobile phone connected to the ULF is linked up if several telephone calls arrive at the same time If 4 mobile phones are already connected to the ULF, at the next logon, the first mobile phone to have logged on is deleted from the list. This mobile phone must be connected first, prior to operation (basic settings). Hands-free mode Voice output The HF signals received by the GSM aerial are (optionally via a line compensator) routed to the Bluetooth mobile phone clipped into the snap-in adapter. In the Bluetooth mobile phone, the incoming voice signals are encoded by the Bluetooth interface of the Bluetooth mobile phone and transmitted by the Bluetooth aerial. From the Bluetooth aerial connected to the ULF unit in the vehicle, the signals are"
  },
  {
    "id": "200000455289604",
    "source": "FUB/Pinout",
    "category": "General E85 Technical",
    "title": "Repair Instructions for E85/Z4",
    "m54Compatible": true,
    "text": "Enclosure 7 to SI 61 01 03 (952) Repair Instructions for E85/Z4 Affected vehicles: E85 Manufacturing period: start of series production up to July 2004 Procedure: 1. Connect BMW diagnosis system (DISplus or GT1) to the vehicle 2. Read off fault memory The following fault codes may be stored in the airbag control unit fault memory: ”02 - Driver-side belt tensioner triggering circuit” ”03 - Passenger-side belt tensioner triggering circuit” 3. Disconnect the vehicle battery. 4. Fit repair wiring harness Important: Comply with safety instructions when handling airbag modules and pyrotechnic belt tensioners. The minimum transition resistance must be achieved when the repair wiring harness is fitted. For this reason it is essential that the hotspots in the Repair Instructions are observed. Service Information bulletin SI 61 01 99 (397) ”Airbag, Repair Instructions for triggering circuits” remains valid for damaged or defective wires and connectors in the triggering circuits of the airbag system. The following special tools from repair set IV for vehicle electrics (order no. 61 9 020) are needed for professional repairs on the wiring: - Hand-held stock (without die) (order no. 61 9 041) - Die for hand-held stock (order no. 61 9 042) - Insulation strippers (order no. 61 9 043) Note: All instructions needed on using the special tools are described in the operating instructions / volume 1 (order no. 61 9 029). A conventional workshop hot-air blower is also required. Remove the front seat concerned. Unlock and separate connector (1) on the belt tensioner. Pull seat wiring harness (2) from retainer (3). Unclip retainer (1) from carrier (2) and unthread seat wiring harness (3). Note: Retainer (1) can be reused. Pull the cover cap from the central seat connector. Cut off the two belt"
  },
  {
    "id": "200000444476304",
    "source": "FUB/Pinout",
    "category": "General E85 Technical",
    "title": "Set of body alignment jigs E85 CELETTE (2002.300)",
    "m54Compatible": true,
    "text": "Enclosure 1 to SI 5 02 02 (915) Set of body alignment jigs E85 CELETTE (2002.300) Order number Description 81 41 0 153 749 Basic set of alignment jigs E85 CELETTE Body jig mounts E85 CELETTE (2002.900) Order number Description 81 41 0 153 750 Body jig mounts E85 CELETTE Set of body alignment jigs E85 CARBENCH (A7233400) Order number Description on request Set of body alignment jigs E85 Car Bench Body jig mounts E85 CAR BENCH (A7233400/T) Order number Description on request Body jig mounts E85 Car Bench"
  },
  {
    "id": "200000663412104",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "(engine dismantled) M52 B20 / M52TU B20 M54 M22 Note:",
    "m54Compatible": true,
    "text": "1. 00 2 590\n2. 00 9 120\n3. 11 2 110\n4. (engine dismantled)\n5. M52 B20 / M52TU B20\n6. M54 M22\n7. Injection nozzles for cooling the pistons are installed in the bores of bearing seats 2 to 7.\n8. M52 B25 / B28\n9. M52TU B25 / B28\n10. M54 B25 / B30"
  },
  {
    "id": "200000671279504",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "A/C system is drawn off . Remove intake hood. M54, M62 only: Remove intake filter housing. Release screws (1) and remove...",
    "m54Compatible": true,
    "text": "1. A/C system is drawn off .\n2. Remove intake hood.\n3. M54, M62 only:\n4. Remove intake filter housing.\n5. Release screws (1) and remove radiator bracket (2).\n6. Detach rubber strip (3).\n7. Release screws (1) and detach lines (2).\n8. Replace sealing rings.\n9. Release screws (3).\n10. Gently press cooler (1) towards rear and lift out A/C condenser (2)."
  },
  {
    "id": "200000671369104",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "M43TU, M52TU, M54, S54, N42 only: Remove intake filter housing . M47 only: Remove acoustic cover at front with intake sn...",
    "m54Compatible": true,
    "text": "1. M43TU, M52TU, M54, S54, N42 only:\n2. Remove intake filter housing .\n3. M47 only:\n4. Remove acoustic cover at front with intake snorkel.\n5. Danger of scalding!\n6. Only perform this work after engine has cooled down.\n7. M47TU only:\n8. Disconnect plug connections (1).\n9. Release hose clamps (2) and detach water hoses.\n10. Lift out water valve for heater (3)."
  },
  {
    "id": "200000666983704",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "M52, M54 only: Remove intake filter housing. Warning!",
    "m54Compatible": true,
    "text": "1. M52, M54 only:\n2. Remove intake filter housing.\n3. Danger of scalding!\n4. Only perform this work after engine has cooled down.\n5. Water valve (Duo) with auxiliary water pump:\n6. Unlock plug connections (1) and disconnect.\n7. Release hose clamps (2) and detach hoses.\n8. Pull water valve for heater (3) in direction of arrow out of rubber mounts.\n9. Ensure guides (1) and (2) are correctly seated.\n10. If necessary, replace rubber mount."
  },
  {
    "id": "200000664274104",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "M54 only: Remove intake filter housing. M62 only: Release screws (1). Remove ground connection (2). Pull main flow oil f...",
    "m54Compatible": true,
    "text": "1. M54 only:\n2. Remove intake filter housing.\n3. M62 only:\n4. Release screws (1).\n5. Remove ground connection (2).\n6. Pull main flow oil filter housing (3) in direction of arrow out of rubber grommet (4) and place to one side.\n7. If necessary, replace faulty rubber grommet (4).\n8. Make sure main flow oil filter housing (3) is correctly seated in rubber grommet (4).\n9. Follow instructions for handling light bulbs (exterior lights).\n10. Headlamp removed for purposes of clarity."
  },
  {
    "id": "200000668420904",
    "source": "Repair Manual",
    "category": "Repair Procedures (M54)",
    "title": "M54 only: Remove intake filter housing. S62 only: Remove left intake filter housing. M62 only: Release screws (1). Remov...",
    "m54Compatible": true,
    "text": "1. M54 only:\n2. Remove intake filter housing.\n3. S62 only:\n4. Remove left intake filter housing.\n5. M62 only:\n6. Release screws (1).\n7. Remove ground connection (2).\n8. Pull main flow oil filter housing (3) in direction of arrow out of rubber grommet (4) and place to one side.\n9. If necessary, replace faulty rubber grommet (4).\n10. Make sure main flow oil filter housing (3) is correctly seated in rubber grommet (4)."
  },
  {
    "id": "200000439306204",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Airbag sensor in B-pillar, driver's and passenger's side E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": true,
    "text": "Airbag sensor in B-pillar, driver's and passenger's side E60, E61, E63, E64, E70, E85, E93 Page / Airbag sensor in B-pillar, driver's and passenger's side E60, E61, E63, E64, E70, E85, E93 Installation location > E60, E61, E63, E64 The B-pillar airbag sensors are installed in the left and right-hand B-pillars. Item Description Item Description 1 B-pillar airbag sensor, driver's side > E70, E85 The B-pillar airbag sensors are installed on the left and right at the B-pillars, in the area of the sill. The illustration shows the E85. The installation location on the E70 is similar. Item Description Item Description 1 B-pillar airbag sensor, driver's side > E93 The B-pillar airbag sensors are installed in the rear side panels on the left and right. Item Description Item Description 1 B-pillar airbag sensor, driver's side Construction The airbag sensor in the B-pillar on the driver's side and the airbag sensor in the B-pillar on the passenger's side are common parts. The airbag sensor in the B-pillar on the driver's side and the airbag sensor in the B-pillar on the passenger's side consist of following components: Transverse acceleration sensor for detecting side impact Longitudinal acceleration sensor for detecting frontal and rear-end collision. Electronic module for signal processing and data transmission The lateral acceleration sensor is fitted transverse the vehicle longitudinal axis. The longitudinal acceleration sensor in located along the vehicle longitudinal axis. How it works The acceleration sensors measure both acceleration and deceleration (deceleration indicates a head-on collision, acceleration indicates a rear-end collision). The side on which the impact occurs is detected by the polarity of the values from the acceleration sensors. The signals from the accel"
  },
  {
    "id": "200000439286804",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Airbag sensor on driver's door and airbag sensor on front-passenger door: E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": true,
    "text": "Airbag sensor in front door, driver's side and passenger side: E60, E61, E63, E64, E70, E85, E93 Page / Airbag sensor on driver's door and airbag sensor on front-passenger door: E60, E61, E63, E64, E70, E85, E93 Installation location The airbag sensor on the driver's side and the airbag sensor on the passenger side are both installed on the inner door panel. > E60, E61, E63, E64, E85, E93 Item Description Item Description 1 Airbag sensor, driver's door > E70 Item Description Item Description 1 Airbag sensor, driver's door Construction The airbag sensor on the driver's door and the airbag sensor on the front-passenger door are identical parts. The airbag sensor on the driver's door and the airbag sensor on the front-passenger door consist of following components: Pressure sensor for detecting side impact Electronic module for signal processing and data transmission How it works If the door outer skin panel is pushed inwards in the event of a side impact, the volume inside the door is reduced. Consequently the pressure increases in the door cavity. This increase in pressure is measured by the pressure sensor. The pressure readings are digitised in the electronic module. The electronic module sends a message to the crash safety module (message sent cyclically). The message is evaluated in the crash safety module."
  },
  {
    "id": "200000439362604",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Front airbag sensors: E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": true,
    "text": "Front airbag sensors: E60, E61, E63, E64, E70, E85, E93 Page / Front airbag sensors: E60, E61, E63, E64, E70, E85, E93 Installation location > E60, E61, E63, E64 The 2 front airbag sensors are bolted to the front bumper bracket. Item Description Item Description 1 Front airbag sensor, driver's side 2 Front airbag sensor, front-passenger side 3 Bumper carrier > E70 The 2 front airbag sensors are bolted to the module carrier. Item Description Item Description 1 Front end 2 Front airbag sensor, driver's side 3 Front airbag sensor, front-passenger side > E85 The 2 front airbag sensors are bolted to the upper section of the bulkhead. Item Description Item Description 1 Front airbag sensor, front-passenger side 2 Front airbag sensor, driver's side 3 Bulkhead 4 Upper section of bulkhead > E93 The 2 airbag front sensors are integrated in the wheel arch capping extensions. Item Description Item Description 1 Engine bonnet 2 Wheel arch capping extension 3 Front airbag sensor Construction The front airbag sensor on the driver's side and the front airbag sensor on the passenger side are common parts. The airbag front sensor comprises the following components: Longitudinal acceleration sensor for detecting frontal and rear-end collision. Electronic module for signal processing and data transmission How it works The longitudinal acceleration sensor detects a head-on or rear-end collision. The signals from the longitudinal acceleration sensor are digitally processed in the electronic module. The electronic module does not analyse this data but rather it sends a message to the crash safety module (messages transferred cyclically). The message is evaluated in the crash safety module. The longitudinal acceleration sensor measures both acceleration and deceleration. This allows it to dist"
  },
  {
    "id": "200000439365404",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Front passenger seat occupancy detection E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": true,
    "text": "Front passenger seat occupancy detection E60, E61, E63, E64, E70, E85, E93 Page/ Front passenger seat occupancy detection E60, E61, E63, E64, E70, E85, E93 Installation location The seat occupancy detector is integrated into the seat surface of the front passenger seat. Index Explanation Index Explanation 1 seat-occupancy mat with pressure sensors 2 Evaluation electronics Construction The seat occupancy mat consists of conductor paths with 24 pressure sensors. The conductor paths are connected to the electronic evaluation unit. Operating principle For the front passenger airbag to be activated, it is sufficient if only one of the 24 pressure sensors is loaded. For the activation of the seatbelt warning, the signal from three right and three left pressure sensors arranged on the seat surface are evaluated. The seatbelt warning only becomes active if at least one of the three pressure sensors on the left and simultaneously one of the three pressure sensors on the right are loaded. When a weight is placed on the seat, resistance in the seat occupancy mat changes. The seat is recognised as being not occupied up to a weight of approx. 12 kg. The seat occupancy detection function, however, also depends on the type of seat. e.g.: The material tension in a leather seat or a taut sports seat is already interpreted as pressure on the sensors. In such cases, a weight below 12 kg can trigger the ”seat occupied” condition. The MRS control unit starts a self-test after the ignition has been switched on. The MRS control unit then monitors the entire airbag system. The seat occupancy mat is also electronically monitored in the process. If the seat occupancy mat is faulty, a fault code entry occurs in the MRS control unit. The airbag warning lamp lights up. The following ignition circui"
  },
  {
    "id": "200000439285804",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Passenger seat occupancy detector, US version: E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": true,
    "text": "Passenger seat occupancy detector, US version: E60, E61, E63, E64, E70, E85, E93 Page / Passenger seat occupancy detector, US version: E60, E61, E63, E64, E70, E85, E93 Installation location The seat occupancy detector is located in the seat cushion of the passenger seat. Item Description Item Description 1 Seat-occupancy mat with pressure sensors Construction The seat occupancy mat consists of conductors and pressure sensors. The conductors are connected to the electronic evaluation unit. How it works The crash safety module detects the seat occupancy status by evaluating the imprint on the seat cushion. The crash safety module consequently decides whether the airbag on the front-passenger side (front-passenger airbag and side airbag) needs to be activated or deactivated. The distances between the seat areas and weight focal points provide an indication as to whether the seat is occupied by a youth, an adult or a small child in its child restraint system. The airbags on the front-passenger side (passenger airbag and side airbag) are deactivated (disabled) automatically when a small child is detected. The indicator lamp showing deactivation of the passenger airbag comes on. The airbags on the front-passenger side (passenger airbag and side airbag) are activated (enabled) when a person of sufficient size (youth/adult) and seated correctly is detected. The indicator lamp for front-passenger airbag deactivation does not come on. The front-passenger airbag could deactivate with a youth or adult seated in certain positions (indicator lamp for front-passenger airbag deactivation comes on). In such cases, the seat position must be varied until the indicator lamp for front-passenger airbag deactivation goes out (front-passenger airbag and side airbag activated). Item Descriptio"
  },
  {
    "id": "2000017585809104",
    "source": "FUB/Pinout",
    "category": "Safety (SIM / Byteflight)",
    "title": "Safety system (airbag) and byteflight",
    "m54Compatible": true,
    "text": "Functional description Safety system (airbag) and byteflight The safety system includes functions like: Battery terminal disconnection Airbag deployment Seat belts Seat occupancy detection Control of the electric fuel pump and switch off of the electric fuel pump The individual functions are specified in the following respective functional descriptions. Brief component description Byteflight and star coupler SIM or SGM The byteflight-system has a star-shaped structure. The individual satellites (= control unit with/without sensors) are connected using a star coupler with optical fibre. The star coupler in the byteflight-system is the Safety and Information Module (SIM) or the safety and gateway module (SGM) . Depending on the vehicle, the star coupler is the SIM or the SGM. Thus in the following description, the term SIM or SGM is always used. Example: E65/E66/E67/RR01: Star coupler, safety and information module (SIM) E85: Star coupler, safety and information module (SIM) E60/E61/E63/E64: Star coupler, safety and gateway module (SGM) Satellites/control units In every satellite, for activation there is a transmitter and receiver as a single unit on the byteflight.In this unit, a transmit diode and receiver diode are integrated. Sensors The safety system uses data from internal and external sensors. Internal sensors: installed in the byteflight-control units, e.g. acceleration sensors External sensors: installed outside of the byteflight-control units, e.g. seat belt buckle switch Main functions Self-test Self-test when switched on from terminal R: A self-test is performed when switched on from terminal R. This self-test lasts for maximum approx. 10 s. During this self-diagnosis, the whole safety system is checked. During these self-tests, the safety system is not ready"
  },
  {
    "id": "200000425761704",
    "source": "FUB/Pinout",
    "category": "Transmission (5HP19 / EGS)",
    "title": "5.0 Automatic transmission fluid for ZF transmission A5S 325Z (5HP-19)",
    "m54Compatible": true,
    "text": "Enclosure 5 to SI 24 05 96 (143) En, edition 09.98 Page 5.0 Automatic transmission fluid for ZF transmission A5S 325Z (5HP-19) Note: The automatic transmissions A5S 325Z are provided with lifetime lubrication. No oil change is required for the entire service life of these transmissions. If repairs have to be made to the transmission or transmission oil cooler, use only the approved lifetime lube oil. Attention! Lifetime lube oil must not be mixed with or replaced by other ATF oils as this results in transmission malfunction. Lifetime lube oil: Tradename BMW Part Number Container size Esso LT 71 141 83 22 9 407 807 20-litre canister"
  },
  {
    "id": "200000467290004",
    "source": "FUB/Pinout",
    "category": "Transmission (5HP19 / EGS)",
    "title": "Kick-down switch",
    "m54Compatible": true,
    "text": "Kick-down switch Vehicles with M43 and M52 engines: The EGS control unit receives the signal for kick-down shifts via a line and a switch to ground. The switch must be adjusted such as to enable driving under full load, i.e. 100 % accelerator pedal position and the kick-down shift only takes place when the accelerator pedal is further pressed. Vehicles with N42, M54 engine as well as diesel models: The signal for kickdown shifting is sent from the accelerator pedal module (FPM) to the engine management system. The engine management system converts the drive control and kickdown detection into a corresponding CAN bus message and sends this to the EGS control."
  },
  {
    "id": "200000439371804",
    "source": "FUB/Pinout",
    "category": "Transmission (5HP19 / EGS)",
    "title": "Selector lever, selector lever position display: E53, E60, E61, E63, E64, E81, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": true,
    "text": "Selector lever, selector lever position display: E53, E60, E61, E63, E64, E81, E83, E85, E86 ... Page / Selector lever, selector lever position display: E53, E60, E61, E63, E64, E81, E83, E85, E86, E87, E90, E91, E92, E93 Installation location The selector lever is installed in the centre console. The selector lever trim holds the illuminated display for the selector lever position. Construction The gate pattern diagram is located in the selector lever trim. The drive position selected is illuminated in the gate pattern diagram. The background lighting is actuated by the sliding contact on the selector lever. Using the Steptronic switch, gears can be shifted up and down manually. > E53, E83, E85, E86 and E60, E61, E63, E64 until 09/2005 Item Description Item Description 1 Gate pattern diagram, illuminated drive position display 2 Sliding contact for gate pattern diagram illumination 3 Selector lever lock (shiftlock) 4 Gearshift mechanism 5 EGS control unit integrated in mechatronics module 6 Steptronic switch Kl. 30 Terminal 30 (power supply) Kl. 31 Terminal 31 (earth) Kl. 58g Terminal 58g (locating lamp) > E81, E87, E90, E91, E92, E93 and E60, E61 from 09/2005 until 03/2007 and E63, E64 from 09/2005 until 09/2007 Item Description Item Description 1 Gearshift mechanism 2 Microswitch of the interlock 3 Signal wire to CAS (Car Access System) 4 Interlock 5 Gate pattern diagram, illuminated drive position display 6 Sliding contact for gate pattern diagram illumination 7 Selector lever lock (shiftlock) 8 EGS control unit integrated in mechatronics module 9 Steptronic switch Kl. 30 Terminal 30 (power supply) Kl. 31 Terminal 31 (earth) Kl. 58g Terminal 58g (locating lamp) How it works The following positions can be selected with the selector lever: P Park R Reverse gear N Neut"
  },
  {
    "id": "200000467712204",
    "source": "FUB/Pinout",
    "category": "Transmission (5HP19 / EGS)",
    "title": "Transmission control, P-code",
    "m54Compatible": true,
    "text": "Instructions for function test Transmission control, P-code Assignment P code to BMW fault location (FC) Model variant: gearbox GM5, engine M54 P Code FC (dec) FC (hex) Defect P0560 096 60 Voltage supply - malfunction P0600 129, 144 81, 90 Serial communication connection - malfunction P0601 080 50 Control unit internal fault - checksum P0603 081 51 Control unit - internal fault - ”Keep Alive Memory” (KAM) P0705 060 3C Transmission position sensor (PRNDL) - malfunction P0709 060 3C Transmission position sensor - sporadic input P0715 033 21 Input speed sensor turbine - malfunction P0717 033 21 Input-speed sensor turbocharger - no signal P0720 032 20 Output-speed sensor - malfunction P0722 032 20 Output-speed sensor - no signal P0727 150 96 Input signal engine speed - no signal P0731 050 32 Wrong gear ratio - 1st gear P0732 052 34 Wrong gear ratio - 2nd gear P0733 053 35 Wrong gear ratio - 3rd gear P0734 054 36 Wrong gear ratio - 4th gear P0735 055 37 Wrong gear ratio - 5th gear P0741 048 30 Converter lockup clutch - power problem or jammed open P0742 048 30 Converter lockup clutch - jammed shut P0743 004 4 Converter lockup clutch - electrical fault P0753 016 10 Solenoid valve 1 - electrical fault P0758 017 11 Solenoid valve 2 - electrical fault P0763 018 12 Solenoid valve 3 - electrical fault P1719 144 90 CAN version fault P1720 129 81 CAN timeout DME P1765 147 93 CAN throttle valve - malfunction P1770 146 92 CAN torque interface - malfunction P1790 080 50 Gearbox control unit - internal checksum error/EPROM P1791 081 51 Gearbox control unit - internal checksum error/EEPROM P1794 080 50 Gearbox control unit - internal checksum error P1801, P0973 016 10 Solenoid valve 1 - low input P1802, P0976 017 11 Solenoid valve 2 - low input P1803, P0979 018 12 Solenoid valve 3 - low"
  },
  {
    "id": "200000439372204",
    "source": "FUB/Pinout",
    "category": "Bus & Diagnostics",
    "title": "Overview of bus structures: E85, E86 from 01/2006",
    "m54Compatible": false,
    "text": "Overview of bus structures: E85, E86 from 01/2006 Page / Overview of bus structures: E85, E86 from 01/2006 E85: Z4, Roadster E86: Z4, Coupé Manufacturing period: since 2002 Model series E85, E86, Z4 have the following data buses: K-bus: Body bus PT-CAN: Powertrain Controller Area Network Note: byteflight discontinued from 01/2006. byteflight and its control units are discontinued from 01/2006. The safety system is controlled by the ACSM control unit. Note: Abbreviations for control unit names In the following overview, the control units have the current abbreviations from diagnosis and programming. The abbreviations used for the control units are listed in alphabetical order and explained in a separate section. [For more information, please refer to SI Technology (SBT) 00 01 03 035] The following control units are numbered: Control units that cannot be programmed and cannot be encoded and which do not appear in the quick test. These control units do not have an abbreviation, just a number. Control units with control unit designation from the time before electrical system 2000: Besides the abbreviation, these control units have a number for entering in the table. On the history of control unit designations: Since the start of series production of the E65 (electrical system 2000), the control unit designations have been harmonised. Earlier model series have varying control unit designations. For technical reasons associated with the system, these control units have not been renamed. This is because: These control unit designations appear in the quick test on the BMW diagnosis system. Description of bus numbering and labelling systems Item Description Item Description 1 Diagnosis wire The BMW diagnosis system connects the two data connection TxD1 and TxD2 to a single diagn"
  },
  {
    "id": "200000439285204",
    "source": "SBT Enclosure",
    "category": "Connector Pinouts",
    "title": "E85 SMG control unit",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG control unit E85 SMG control unit Installation location The SMG control unit is installed in the electronics box at the front left of the engine compartment. Design The SMG control unit is a single-board control unit with a modular connector system. Only 3 of its 5 chambers are assigned. The following graphic illustrates these 5 chambers M1-M5. Pin assignments X70011, chamber M1, 9-pin Pin Type Description I = Input I/O = Input and Output GND = Ground/earth P = Power For current specifications regarding pin assignments, please refer to BMW diagnosis system 1 P Terminal 15 (voltage supply); wake-up line 2 --- --- 3 I/O Diagnostic cable 4 M Terminal 31 (electronics, GND) 5 M Terminal 31 (GND) 6 M Terminal 31 (GND) 7 P Terminal 30 (voltage supply) 8 E Terminal 87 (voltage supply via relay) 9 E Terminal 87 (voltage supply via relay) Pin assignments X70013, chamber M3, 26-pin Pin Type Description O = Output I = Input I/O = Input and Output GND = Ground/earth P = Power For current specifications regarding pin assignments, please refer to BMW diagnosis system 1 --- --- 2 --- --- 3 A Signal from crankshaft sensor to electronic immobiliser EWS 4 --- --- 5 E Toggle swit"
  },
  {
    "id": "200000454107804",
    "source": "FUB/Pinout",
    "category": "Connector Pinouts",
    "title": "M54 Driver's headrest motor",
    "m54Compatible": false,
    "text": "Pin assignments M54 Driver's headrest motor Plug connector overview Number X-pin, colour Description X731 3 -pin, Black Plug connector Driver's headrest motor Pin assignments at plug connector X731 Pin Type Description / Signal type Connection / Measuring notes 1 E Actuating signal Seat/steering column memory (SM/LSM) control unit 2 E Voltage supply terminal 30 Fuse F13 3 M Ground Ground connector"
  },
  {
    "id": "200000439331004",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "6-speed automatic transmission mechatronics module: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "6-speed automatic transmission mechatronics module: E53, E60, E61, E63, E64, E65, E66, E70, E81 ... Page / 6-speed automatic transmission mechatronics module: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93 Installation location The mechatronics module is a combination of hydraulic unit and electronics module. The mechatronics module is installed in the transmission oil pan. Item Description Item Description 1 Torque converter 2 Oil pump 3 Hydraulic control unit 4 Electronics module 5 Transmission oil pan 6 Oil strainer with inlet pipe (integrated in transmission oil pan) 7 Transmission case Construction The illustration shows the upper section of the mechatronics module on the E83 (as example). Item Description Item Description 1 Hydraulic control unit 2 Electronics module 3 Sensor for transmission output speed 4 ATF temperature sensor 5 Selector lever position switch 6 Sensor for transmission input speed 7 Oil channel, delivery end 8 Oil channel, inlet end The illustration shows the underside of the mechatronics module on the E83 (as example). Item Description Item Description 1 Selector lever position switch with 4 Hall sensors (for ”P”, ”R”, ”N”, ”D”) 2 Hydraulic gear selector valve 3 Slide of the selector lever position switch, hooked in at the hydraulic selector valve 4 Electronic pressure control valve 6 5 Solenoid valve (only automatic transmission without TU) or electronic pressure control valve 7 (only automatic transmission with TU) 6 Electronic pressure control valve 4 7 Electronic pressure control valve 5 8 Electronic pressure control valve 3 9 Electronic pressure control valve 2 10 Electronic pressure control valve 1 11 Transmission connector 12 Electronics module 13 Hydraulic control unit The illustration shows the unde"
  },
  {
    "id": "200000439417804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "6-speed automatic transmission, system overview: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "6-speed automatic transmission, system overview: E53, E60, E61, E63, E64, E65, E66, E70, E81 ... Page / 6-speed automatic transmission, system overview: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93 - Mechanical construction Item Description Item Description 1 Torque converter with converter lockup clutch 2 Oil pump 3 Preceding single planetary gear set 4 Input clutch A 5 Input clutch B 6 Input clutch E 7 Brake clutch C 8 Brake clutch D 9 Secondary double planetary gear set (Ravigneaux set) 10 Output flange"
  },
  {
    "id": "200000439244404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "6-speed automatic transmission, system overview: E53, E83, E85, E86",
    "m54Compatible": false,
    "text": "6-speed automatic transmission, system overview: E53, E83, E85, E86 Page / 6-speed automatic transmission, system overview: E53, E83, E85, E86 - Inputs/outputs The illustration shows a simplified representation for the E53, E83 and E85, E86. Item Description Item Description 1 EGS control unit integrated in mechatronics module 2 BMW diagnosis system 3 Instrument cluster 4 Dynamic Stability Control (DSC) 5 Electronic vehicle immobiliser (EWS) 6 Digital engine electronics (DME) or digital diesel electronics (DDE) 7 Selector lever position display with gate pattern diagram in selector lever trim 8 Steering wheel with gearshift paddles > only E85 from 01/2006 and E86 9 Bowden cable for ignition lock interlock 10 Ignition lock with interlock 11 Selector lever 12 Bowden cable for the selector lever position switch and the parking lock PT-CAN Powertrain CAN - System circuit diagram The illustration shows a simplified representation for the E53, E83 and E85, E86. Item Description Item Description 1 Gate pattern diagram, illuminated drive position display 2 Sliding contact for gate pattern diagram illumination 3 Selector lever lock (shiftlock) 4 Steptronic switch 5 Gearshift mechanism 6 EGS control unit 7 Digital engine electronics (DME) or digital diesel electronics (DDE) 8 Accelerator pedal module (FPM) 9 Brake light switch 10 Electronic vehicle immobiliser (EWS) 11 Dynamic Stability Control (DSC) 12 Instrument cluster (KOMBI) 13 Diagnosis wire 14 Steering wheel with gearshift paddles > only E85 from 01/2006 and E86 Kl. 30 Terminal 30 (power supply) Kl. 31 Terminal 31 (earth) Kl. 58g Terminal 58g (locating lamp) PT-CAN Powertrain CAN"
  },
  {
    "id": "200000439398404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "ACSM crash safety module: E60, E61, E63, E64, E85",
    "m54Compatible": false,
    "text": "ACSM crash safety module: E60, E61, E63, E64, E85 Page / ACSM crash safety module: E60, E61, E63, E64, E85 Installation location The crash safety module (ACSM) is mounted centrally in the vehicle on the transmission tunnel. Construction Due to the available package space in the centre console and the installation arrangement of the wiring harness, the following versions of the crash safety module (ACSM) are used: Crash safety module for E60, E61 LHD and for E63, E64, E85 LHD and RHD Crash safety module for E60, E61 RHD The crash safety module contains an ignition capacitor. If the power supply is interrupted in the event of an impact, the ignition capacitor serves as an energy reserve for the crash safety module. The crash safety module is connected to the vehicle wiring harness by means of 2 connectors. Item Description Item Description 1 Crash safety module (ACSM) 2 Connector X10179, 40-pin 3 Connector X18069, 40-pin - Pin assignment (E60, E61, E63, E64) Pin assignment for connector X18069, 40-pin > E60, E61 LHD > E63, E64 Pin Type Description A = Output E = Input E/A = Input and output M = Earth V = Power supply For current specifications regarding pin assignments, please refer to BMW diagnosis system 1 E Signal from front airbag sensor, driver's side (US version only) 2 E Signal from airbag sensor in driver's door 3 E Signal from airbag sensor in B-pillar, driver's side (longitudinal acceleration) 4 E Signal from airbag sensor in B-pillar, driver's side (transverse acceleration) 5 --- --- 6 E/A K-CAN Low 7 A Signal to ”Passenger Airbag Off” light > Only E60, E61, E63, E64 Europe version: Optional equipment > Only E60, E61, E63, E64 US version: Standard equipment 8 E Signal from battery cable monitoring wire 9 E Seat-occupancy detector, driver's side, via seat occupa"
  },
  {
    "id": "200000439370404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "ACSM diagnosis: E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": false,
    "text": "ACSM diagnosis: E60, E61, E63, E64, E70, E85, E93 Page / ACSM diagnosis: E60, E61, E63, E64, E70, E85, E93 Note: Replace crash safety module after 3 crash signals with triggering of the safety system. When the safety system is triggered, the crash safety module stores data in a non-erasable memory. The data memory is full after 3 crash signals. The airbag indicator light will come on. The crash safety module must be replaced."
  },
  {
    "id": "2000008488138204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "DME engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "DME engine N52: E60, E61, E63, E64, E65, E66, E70 ... Page / DME engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 Construction The DME control unit MSV70 and/or MSV80 has 2 plug connections. The graphic shows the engine control unit MSV70. The engine control unit MSV80 is similar. Functions The DME controls the following functions: Ignition control unit Control of the injection system Control of the VTC Control of the engine temperature Control of the electric coolant pump Knock control Oxygen sensor emissions control Control of the tank ventilation Control of the air conditioning compressor with the IHKA control unit Control of the differentiated air intake system (DISA) Electrical automatic air flap control Control of the electric fuel pump Cruise control Control of the alternator Activation of the engine ventilation Recording of the engine oil quantity and oil level Energy management Signal evaluation and calculation of substitute program and emergency operation Self-diagnosis"
  },
  {
    "id": "200000439378604",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "DSC Mk60E5 diagnosis: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "DSC Mk60E5 diagnosis: E85, E86, E87, E90, E91, E92, E93 Page / DSC Mk60E5 diagnosis: E85, E86, E87, E90, E91, E92, E93 Service functions in diagnosis The BMW diagnosis system has the following service functions for the DSC Mk60E5: Brake bleeding procedure: This service function is used to bleed the brake lines. Brake line interchange check: This service function is used to check that the brake lines are correctly connected to the DSC hydraulic unit. Steering-angle sensor calibration: (see also ”General information for Service staff”) DSC unit calibration: This service function is used to calibrate: 5 brake pressure sensor in the DSC unit Solenoid valves in the DSC hydraulic unit (map for flow volume) Longitudinal-acceleration sensor in the DSC unit > not on E85, E86 DSC sensor calibration This service function is used to calibrate the transverse acceleration sensor in the DSC sensor. > E85, E86 This service function is used to calibrate the transverse-acceleration sensor and the longitudinal-acceleration sensor in the DSC sensor."
  },
  {
    "id": "200000439345004",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "DSC unit Mk60E5: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "DSC unit Mk60E5: E85, E86, E87, E90, E91, E92, E93 Page / DSC unit Mk60E5: E85, E86, E87, E90, E91, E92, E93 Installation location > E85, E86 On LHD vehicles, the DSC unit is located: at the front left under the electronics box next to the suspension strut dome. On RHD vehicles, the DSC unit is located at the front right next to the suspension strut dome (turned through 90°). Item Description Item Description 1 Electronics box 2 Suspension strut dome 3 DSC unit > E87, E90, E91, E92, E93 On LHD vehicles, the DSC unit is located: at the front left in the water box, under a cover panel next to the expansion tank. On RHD vehicles, the DSC unit is located at the front right in the water box (turned through 90°). The illustration shows the installation location on the E90, E91, E92, E93. The E87 is similar. Item Description Item Description 1 Expansion tank 2 DSC unit Construction The DSC unit consists of the following components: DSC control unit DSC hydraulic unit with solenoid valves Return pump All 5 brake pressure sensors are in the DSC unit. Item Description Item Description 1 Solenoid valves 2 Contacts for the brake pressure sensors 3 Connector for the DSC control unit 4 Spring element 5 Heat sink 6 Board 7 Housing The DSC control unit is connected to the vehicle electrical system via a 47-pin connector. - Pin assignment Pin assignment X18303, 47-pin Pin Type Description A = Output E = Input E/A = Input and output M = Earth V = Supply For details of current pin assignment, please refer to BMW diagnosis system 1 V Terminal 30 for return pump 2 A TxD data wire (TxD1) > only E85, E86 3 E Signal from brake-fluid-level switch 4 E Signal from brake light switch 5 A Power supply for brake pad wear sensor, front left >E87, E90, E91, E92, E93 6 E Signal from the RPA button in c"
  },
  {
    "id": "2000008049965204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Dynamic Stability Control Mk60 and Mk60E5",
    "m54Compatible": false,
    "text": "Functional description Dynamic Stability Control Mk60 and Mk60E5 The DSC Mk60 is fitted on vehicles with 4-cylinder engines. The DSC Mk60E5 is fitted on vehicles with 6-cylinder engines. A variant of the DSC Mk60E5 is fitted in the E60 M5. This variant is adapted to the M5 / M6. Functional description, see Vehicle Engineering Diagnosis (VTD): 340104107 (DSC Mk60E5, DSC Mk60) or 340103017 (only E85, E86). Procedure for replacement of the DSC unit or DSC control unit (DSC MK60 and DSC MK60E5) After replacement of the DSC unit or of the DSC control unit, the following work is to be performed in the following order: Encode DSC When the DSC is encoded, vehicle-specific data records are entered into the control unit (e.g. size of the brakes). At the same time, the data for encoding for the steering column switch cluster is stored and transferred across the F‐CAN to the SZL (not on the M5/M6). This means that if the SZL is replaced the DSC control unit also has to be encoded. Without successful encoding, no adjustment of the steering angle sensor is possible. Encoding is as a rule also possible when faults are stored in the DSC control unit. Steering angle sensor adjustment The zero point of the steering angle sensor, the vehicle identification number and the serial number of the steering column switch cluster are stored. Adjustment, DSC unit MK60The internal brake pressure sensor is adjusted.: MK60 E5: The internal pressure sensors and the valves (characteristic curve for the flow rate) are calibrated. The internal longitudinal acceleration sensor (not M5/M6) is adjusted. In the event of faults that affect the valves or pressure sensors, the adjustment might not be possible. Brake bleeding procedure for DSC unit Mix-up test, brake lines Initialising Run Flat Indicator (see Ow"
  },
  {
    "id": "200000439281204",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG SPORT button for dynamic driving control FDC",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG SPORT button ... E85 SMG SPORT button for dynamic driving control FDC Installation location The SPORT button is installed in the instrument panel on the centre console. Design 1) SPORT button Kl. 15 Terminal 15 (function indicator light) Kl. 31 Terminal 31 (GND) Kl. 58g Terminal 58g (locator lighting) EPS EPS control unit DME DME control unit SMG SMG control unit The locator lighting (terminal 58g) and the function indicator light of the SPORT button (terminal 15) have separate connections. Operating principle The signal from the SPORT button is read by the DME control unit. The DME control unit sends the signals to the SMG control unit and to the EPS control unit. When no fault signal is sent from the control units, the EPS control unit switches ground and the LED for the function indicator light in the SPORT button comes on. The SMG shortens the gearshift times when dynamic driving control is switched on by means of the SPORT button. SMG switches to 'Drive' mode at higher engine speeds. The DME control unit changes the accelerator pedal values. The engine responds more spontaneously to changes in the position of the pedal travel sensor. The EPS control unit"
  },
  {
    "id": "200000439333204",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG Shift/selector angle actuator",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG Shift/selector angle actuator E85 SMG Shift/selector angle actuator Installation location The shift/selector angle actuator is mounted on the top of the back of the gearbox housing. Design The following graphic shows the design of the shift/selector angle actuator. Index Explanation Index Explanation 1 Piston rod with connection to gearshift shaft 2 Oil duct controlled by solenoid valve MV1 3 Oil duct controlled by solenoid valve MV2 4 Cylindrical pin of piston rod 5 selector angle sleeve with S-shaped contour as cylindrical pin guide 6 Piston of selector angle brake (oil duct controlled by solenoid valve MV3) 7 Piston rod connection to gearshift shaft Operating principle Example: gearshift from 1st gear to 2nd gear Index Explanation Index Explanation 1 Piston rod with connection to gearshift shaft 2 Oil duct controlled by solenoid valve MV1 3 Oil duct controlled by solenoid valve MV2 4 Cylindrical pin of piston rod 5 Piston of selector angle brake (oil duct controlled by solenoid valve MV3) 6 selector angle sleeve The piston of the selector angle brake is not actuated. Oil pressure is switched to the oil duct controlled by solenoid valve MV2 so that the pisto"
  },
  {
    "id": "200000439463204",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG clutch actuator with clutch release travel sensor",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG clutch actuator with ... E85 SMG clutch actuator with clutch release travel sensor Installation location The clutch actuator with clutch release travel sensor is fitted on the left side of the gearbox. Construction Item Explanation Item Explanation 1 Permanent magnet 2 Clutch release travel sensor 3 Clutch slave cylinder The clutch actuator comprises a clutch slave cylinder and an external clutch release travel sensor. The clutch slave cylinder is attached to the solenoid valve MV0 by a hydraulic line. A permanent magnet is attached to the piston in the clutch slave cylinder which acts as a sensor. With the help of the clutch release travel sensor fitted to the housing of the clutch slave cylinder, the release stroke of the piston (identical to the release stroke of the clutch) can be identified inductively. Operating principle The following graphic illustrates how the clutch release travel sensor functions. Item Explanation Item Explanation + Voltage supply (5 V) on the SMG control unit S2 Secondary coil 1 - Ground via SMG control unit S3 Secondary coil 2 A Evaluation electronics S/N Permanent magnet on piston of the clutch slave cylinder As Analogue signal o"
  },
  {
    "id": "200000439358404",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG display in instrument panel",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG Display in ... E85 SMG display in instrument panel Installation location The SMG display is installed centrally on the instrument panel. Index Explanation 1 Display for driving program ”D” or serious gearbox malfunction ”F” 2 Warning light for gearbox fault or emergency program 3 Display of gear engaged (1...6, ”R”, ”N”) Design The following displays are possible in 2 segments: Left-hand segment: The driving program is displayed in the left-hand segment. In Drive mode, a ”D” is displayed. There is no display in manual mode. 'F' is displayed in the event of a 'serious gearbox fault'. Right-hand segment: In the right-hand segment, the engaged gear is displayed (1...6, ”R”, ”N”). Operating principle The gear, driving program and fault messages are processed in the SMG control unit and sent ot the display in the instrument cluster via the Powertrain-CAN."
  },
  {
    "id": "200000439259804",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG gearshift lever with gearshift bracket and gearshift lever cover",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG gearshift lever with ... E85 SMG gearshift lever with gearshift bracket and gearshift lever cover Installation location The gearshift lever with gearshift bracket and gearshift lever cover are installed in the centre console. Index Explanation Index Explanation 1 Gearshift lever 2 Gearshift bracket 3 Gearshift lever cover Design Arrow = direction of travel Index Explanation Index Explanation 1 Gearshift lever position 'R' (in direction of travel) 2 Gearshift lever position '-' (downshift) in direction of travel 3 Gearshift lever position '+' (upshift) in direction of travel 4 Gearshift lever with spring for retention 5 Gearshift lever position manual mode (in direction of travel) 6 Permanent magnet (for acquisition of the gear lever position via the hall effect sensors) 7 4 hall effect sensors for identification of gear change \"+/-\" and mode change \"manual-mode/drive-mode\" 8 Shift lever interlock 9 3 hall effect sensors for identifying the position of the reverse gear 10 Gear lever position 'R' (across the direction of travel) 11 Gear lever position 'N' (across the direction of travel) 12 Gearshift lever position manual mode (across the direction of travel) 13"
  },
  {
    "id": "200000439239604",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG hydraulic unit with sensors",
    "m54Compatible": false,
    "text": "SBT enclosure E85 SMG hydraulic unit with sensors E85 SMG hydraulic unit with sensors Installation location The hydraulic unit is prefilled and checked before being attached to the gearbox together with the actuators for clutch operations and gear changes. Design Index Explanation Index Explanation 1 Shift/selection angle actuator 2 Shift travel sensor 3 Selector angle sensor 4 Pressure accumulator 5 Solenoid valve MV3 for the selector angle brake and the pressure relief valve 6 Pressure sensor 7 Clutch actuator with clutch release travel sensor 8 Voltage supply for the power steering pump with electric motor 9 Central connector 10 Hydraulic pump 11 Sensor for transmission input speed 12 Expansion tank 13 Solenoid valve MV0 for the clutch actuator 14 Solenoid valve MV1 for gearshifts of the 'odd number' gears and reverse gear 15 Solenoid valve MV2 for gearshifts of 'even number' gears 16 Valve block The central connector is located on the left side of the gearbox. The voltage supply connector for the hydraulic pump with electric motor is located above the central connector. The hydraulic pump is earthed (GND) via the gearbox housing."
  },
  {
    "id": "200000439403604",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG shift travel sensor and selector angle sensor",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 sequential Manual Gearbox SMG shift travel sensor and ... E85 SMG shift travel sensor and selector angle sensor Installation location The shift travel sensor and selector angle sensor are fixed onto the top side of the rear half of the gearbox. Index Explanation Index Explanation 1 Selector angle sensor 2 Shift travel sensor Design The 2 sensors are designed as hall effect sensors. Operating principle Arrow = direction of travel Index Explanation Index Explanation 1 Shift travel sensor 2 Selector angle sensor 3 Gearshift shaft 4 Drive hub 5 Shift finger 1st/2nd gear The engaged gear is detected by the shift travel sensor together with the selector angle sensor. The shift travel sensor records the forward and backward movement of the gearshift shaft in each of its shift gates. 4 shift gates are possible: Shift gate for reverse gear Shift gate for 1st and 2nd gear Shift gate for 3rd and 4th gear Shift gate for 5th and 6th gear The selector angle sensor detects the rotation of the gearshift shaft and therefore the change of shift gates. A change of shift gates is implemented for the following gear shifts: Reverse gear into 1st gear and vice versa 2nd gear into 3rd ge"
  },
  {
    "id": "200000439459004",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG steering wheel with shift paddles",
    "m54Compatible": false,
    "text": "SBT system E85 SMG steering wheel with shift paddles E85 SMG steering wheel with shift paddles Installation location In addition to conventional gear selection using the gear lever, the gears can also be selected using the shift paddles on the steering wheel. Index Explanation Index Explanation 1 Shift paddles Design The shift paddles are supplied with voltage by the SMG control unit. The shift paddles on left and right sides share the same functionality and are arranged in tandem. 1) Pull the right-hand shift paddle 2) Pull the left-hand shift paddle 3) Push the right-hand shift paddle 4) Push the left-hand shift paddle R1 = Resistance (0.68 kΩ +/- 2 %) R2 = Resistance (0.33 kΩ +/- 2 %) R3 = Resistance (2.2 kΩ +/- 2 %) SMG = SMG control unit Operating principle Upshifts are performed by pulling one or both shift paddles towards you. Downshifts are performed by pushing one or both shift paddles away from you."
  },
  {
    "id": "200000439421604",
    "source": "SBT Enclosure",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "E85 SMG system overview:",
    "m54Compatible": false,
    "text": "SBT Enclosure E85 SMG System Overview ... E85 SMG system overview: - SMG, general view from right Index Explanation Index Explanation 1 Mounting hole for connecting the gearshift shaft to the selector/selection angle actuator 2 Shift travel sensor 3 Selector angle sensor 4 Sensor for transmission input speed 5 Hydraulic pump 6 Expansion tank 7 Valve block 8 Shift/selection angle actuator SMG, general view from left Index Explanation Index Explanation 1 Selector angle sensor 2 Shift travel sensor 3 Mounting hole for connecting the gearshift shaft to the selector/selection angle actuator 4 Shift/selection angle actuator 5 Pressure accumulator 6 Valve block 7 Connector for shift travel sensor 8 Connector for the selector angle sensor 9 Clutch actuator 10 Clutch release travel sensor 11 Central connector 12 Connector for the voltage supply on the hydraulic pump - Inputs/outputs Index Explanation Index Explanation 1 Power distribution box 2 Brake light switch 3 Basic module 4 SMG steering wheel with shift paddles 5 SMG control unit 6 Instrument panel 7 Gearshift lever 8 Illuminated gear lever position display 9 Electronic immobiliser 10 DME control unit (Digital Engine Electronics) 11 S"
  },
  {
    "id": "2000037413363104",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Electric coolant pump, engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Electric coolant pump, engine N52: E60, E61, E63, E64, E65, E66, E70 ... Page / Electric coolant pump, engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 A quick heating up of the motor following a cold start will significantly decrease the fuel consumption and is helpful for compliance with emissions threshold values. High engine temperatures after shutting the engine off can reduce the engine service life. The functional requirements must be implemented with conventional cooling concepts with high-level expenditures and many compromises. An electrically driven coolant pump delivers the exact coolant quantity that is required in the applicable operating condition. A low coolant flow rate when the engine is cold makes a warm-up possible. Pumping after the engine has been shut off results in a significant reduction of the engine temperature in the engine afterheating phase. Construction Index Explanation Index Explanation 1 Pump 2 Electric motor 3 Control electronics in the electric coolant pump Operating principle The coolant pump of engine N52 is an electrically driven pump. The power output of the electric motor is controlled by a control electronics circuit. This control electronics circuit is connected via the bit-serial data interface with the Digital Engine Electronics (DME). The DME uses the load, operating range and the data of the temperature sensors to determine the required cooling power. The DME issues the corresponding control signals for control of the coolant pump to control electronics circuit. The coolant pump's motor is flushed with coolant. This lubricates the bearings of the electric coolant pump."
  },
  {
    "id": "200000439383804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Encoding/programming DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Encoding/programming DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93 Page / Encoding/programming DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93 Encoding the steering column switch cluster > E87, E90, E91, E92, E93 Important: SZL encoding via DSC control unit from 12/2004 The steering column switch cluster (SZL) must be recoded after replacement. When the DSC control unit is encoded, SZL encoding data is also stored in the DSC control unit. The DSC control unit will then transmit these data to the SZL through the F-CAN. It is only possible to calibrate the steering-angle sensor with the BMW diagnosis system after encoding. The steering-angle sensor requires model-specific data for its internal calculations. These are transmitted during encoding. During encoding, the vehicle identification number is read from the instrument cluster and permanently stored in the steering-angle sensor (automatic recognition of non-encoded SZL). Replacement of DSC control unit Proceed as follows after replacing the DSC control unit: Encoding DSC Calibrate steering-angle sensor (service function) Calibrate DSC unit (service function) Calibrate DSC sensor (service function)"
  },
  {
    "id": "200000439417004",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Encoding/programming crash safety module (ACSM): E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": false,
    "text": "Encoding/programming crash safety module (ACSM): E60, E61, E63, E64, E70, E85, E93 Page / Encoding/programming crash safety module (ACSM): E60, E61, E63, E64, E70, E85, E93 Deactivating the audible seat belt warning Note: Deactivating the acoustic seat belt warning The acoustic seat-belt warning can be deactivated by encoding. This does not affect a legally stipulated seat belt warning."
  },
  {
    "id": "2000008488007404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Engine block, engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Engine block, engine N52: E60, E61, E63, E64, E65, E66, E70 ... Page/ Engine block, engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 The 6-cylinder engine is available in multiple power stages. The displacement and power are adjusted depending on the type or national-market version. Construction Crankcase 1) Upper part of the crankcase 2) Bedplate Magnesium cannot be used in certain areas, such as the cylinder liner. Therefore, the crankcase has a composite design. The aluminium-silicon insert thereby accepts not only the screwed connections to the transmission, cylinder head and crankshaft bearing but also the coolant duct. This ensures that the magnesium cannot come in contact with the coolant and the water contained therein. 1) Use in the crankcase made of aluminium-silicon-alloy 2) Crankcase made of magnesium‐aluminium alloy The crankcase consists of an aluminium‐silicon insert, inseparably and seamlessly cast in with a magnesium alloy. BMW developed his magnesium alloy. Bedplate A divided crankcase is used at the N52. The upper part consists of a magnesium-aluminium alloy constructions. The lower part was constructed as a bedplate to increase rigidity. The bedplate is also made of magnesium. Inserts made of sintered steel are used for the fixture of the main bearing forces."
  },
  {
    "id": "2000008488138304",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Engine intake system N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Engine intake system N52: E60, E61, E63, E64, E65, E66, E70 ... Page / Engine intake system N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 Construction Item Explanation Item Explanation 1 Intake plenum 2 Resonance pipe 3 Over-resonance pipe 4 Resonance pipe DISA servomotor Item Explanation Item Explanation 1 DISA servomotor 2 Throttle valve The actuator and the electric motor comprise one unit. The actuator is driven with an electric motor and a transmission. The control electronics are integrated in the DISA servomotor. The DME controls the DISA servomotors with a pulse-width modulated signal. Only 2 positions are possible. The actuators can be closed or open. The motor drives the actuators into their end positions during the activation. Motors are installed with the following number of DISA servomotors specific to the engine: Engine N52 with 2 DISA servomotors Engine N52 with 1 DISA servomotor Engine N52 without DISA servomotor Operating principle The power and dynamic of an engine is greatly contingent upon the quality of the cylinder charge. The movement of the pistons puts the drawn in air mass into vibration. These vibrations are in turn overlaid by vibrations for the pressure peaks. The engine N52 has a three-phase differentiated air intake system (DISA) to ensure an optimal air intake duct. The air intake duct is realized with a changeover in the intake pipe with two DISA servomotors and one over-vibration pipe. Each of the DISA servomotors are driven by an electric motor. The two DISA servomotors have different sizes. The DISA servomotor 2 is installed in the over-resonance pipe and the DISA servomotor 1 is installed in the intake plenum before the resonance pipe. 1. Stage - Idle / lower engine speed range The DISA serv"
  },
  {
    "id": "200000439453204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "General information for service staff about the 6-speed automatic transmission: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "6-speed automatic transmission, general information: E53, E60, E61, E63, E64, E65, E66, E70 ... Page / General information for service staff about the 6-speed automatic transmission: E53, E60, E61, E63, E64, E65, E66, E70, E81, E83, E85, E86, E87, E90, E91, E92, E93 The following general information about the automatic transmission is provided for service staff: Oil change Interlock emergency release Parking lock emergency release Oil change Important: No oil change needed The automatic transmissions have a lifetime oil filling. The automatic transmissions do not need an oil change for their entire service life. Interlock emergency release > E60, E61 from 09/2005 until 03/2007 > E63, E64 from 09/2005 until 09/2007 > E81, E87, E90, E91, E92, E93 In an emergency, the selector lever can be moved from selector lever position ”P” by pressing the interlock locking device. The selector lever cover must be removed for this emergency release. Item Description Item Description 1 Interlock locking pawl Parking lock emergency release > E60, E61 from 03/2007 > E63, E64 from 09/2007 > E65, E66 > E70 If the parking lock can no longer be released hydraulically, a mechanical emergency release device is still possible. This allows the vehicle to be pushed or pulled if necessary. How to release the parking lock is described in the Owner's Handbook. Important: Manually release the parking lock when towing the vehicle. If the vehicle is to be pulled (towed) on all four wheels and the transmission is operational, the parking lock must be manually released with the emergency release. This prevents the drive wheels from locking. Important: Reapply the parking lock after parking the vehicle. The parking lock must be applied again when the vehicle is parked. If the parking lock is not applied, t"
  },
  {
    "id": "200000439299604",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "General information for service staff on television: E60, E61, E63, E64, E65, E66, E70, E71, E83, E85, E86, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "General information about Television: E60, E61, E63, E64, E65, E66, E70 ... Page / General information for service staff on television: E60, E61, E63, E64, E65, E66, E70, E71, E83, E85, E86, E90, E91, E92, E93 The following general information is provided for servicing the television: Retrofitting digital television Upgrading analogue television to digital television If a video module is already fitted to a vehicle, digital television can be retrofitted. Minimum requirements for retrofitting: The vehicle must have a CCC (Car Communication Computer). Digital television can be retrofitted in 2 ways: Retrofit set-top box: The set-top box converts the TV signals for digital television reception into analogue TV signals for the analogue video module. The set-top box is wired into the aerial cables. Signal path: TV aerial -> Coaxial cables -> Set-top box -> Coaxial cables -> Video module. The set-top box has a remote control (see system overview of inputs/outputs). Retrofit new video module (video module 5 hybrid or video module 5 hybrid DRIVE). In this case, the bracket for the video module also needs to be exchanged. If a video module 5 hybrid DRIVE is retrofitted, the 3rd TV aerial also needs to be retrofitted."
  },
  {
    "id": "200000439436804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "General information on DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "General information on DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93 Page / General information on DSC Mk60E5: E85, E86, E87, E90, E91, E92, E93 Steering-angle sensor >E87, E90, E91, E92, E93 The relative steering angle gives the angular position of the steering wheel. A steering angle of ±180° can be measured. The information always remains stored, even when there is no current applied to the SZL. Zero balancing must be performed with the BMW diagnosis system in the following cases: Replacement of steering column switch cluster (SZL) Encoding steering column switch cluster (SZL) via the DSC control unit Replacement of DSC control unit Adjusting work on the steering geometry Work on the front-axle or steering The SZL is permanently supplied with voltage via terminal 30. This allows steering wheel movements for be detected even when the ignition is OFF. The neutral position of the steering wheel remains stored even after a power interruption. However, the current number of steering-wheel turns will be lost. The current steering-wheel turn is calculated again during a journey from the two front-wheel speeds. If this process has not been completed when a speed of approx. 25 km/h has been reached, the DSC indicator and warning light will light up The number of current steering-wheel turns can be calculated as follows after a power interruption: Turn the steering wheel from stop to stop DSC unit Important: Replace the complete DSC unit In the DSC Mk60E5 launch phase, only complete DSC units are available as new parts. This will ensure better fault analysis of damaged parts. At a later date it will be possible to replace the DSC control unit separately. In the event of a fault in the hydraulics, the complete DSC unit must always be replaced. The DSC unit has different part nu"
  },
  {
    "id": "200000439295804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "General information on the crash safety module ACSM for service staff: E60, E61, E63, E64, E70, E85, E93",
    "m54Compatible": false,
    "text": "General information on crash safety module ACSM: E60, E61, E63, E64, E70, E85, E93 Page / General information on the crash safety module ACSM for service staff: E60, E61, E63, E64, E70, E85, E93 The following general information is provided for servicing the ACSM: Disconnecting the battery terminals Checking crash safety components Triggering rollover protection system through BMW diagnosis system Mechanical release of rollover protection system Disconnecting the battery terminals Important: After disconnecting the battery terminals, wait 1 minute before starting work on the safety system ACSM. After the battery terminals have been disconnected, you must wait 1 minute before starting work on the safety system ACSM. The waiting time is necessary to ensure that the capacitors with the energy reserve for the system fully discharged. Accidental triggering of the airbags or belt tensioners can thus be prevented. Checking crash safety components ACSM Important: Do not test the components of the safety system with a multimeter or other universal test equipment. If you make checks using a multimeter or other universal test tool, you could accidentally trigger the restraint systems and cause injuries. Only use the BMW diagnosis system for system diagnosis. Important: Do not connect electrical test equipment to the wiring harness on the safety system. Do not connect electrical test equipment to the wiring harness on the safety system ACSM if the wiring harness is connected to a component in the safety system. This could accidentally trigger the restraint systems and cause injuries. Only use the BMW diagnosis system for system diagnosis. Important: The safety battery terminal must be replaced if it has been triggered. If the safety battery terminal has been triggered the battery c"
  },
  {
    "id": "2000008487729104",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "General notes for servicing the engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "General notes for engine service N52: E60, E61, E63, E64, E65, E66, E70 ... Page/ General notes for servicing the engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 Special considerations when handling magnesium Compliance with several precautionary measures is required in addition to the extraordinary properties of magnesium and its alloys. Most work with magnesium in the service area is not critical. The low quantity of swarf, e.g. when re-cutting threads, does not require any special precautionary measures. Compliance with the specified safety precautions is absolutely necessary when large quantities of components made of magnesium are reworked. Warning! Processing of magnesium presents an explosion hazard! Compliance with the notes in the repair instructions for handling of magnesium and its alloys is absolutely necessary! Be careful when collecting swarf in containers. Explosive hydrogen may develop Important! Never extinguish a magnesium fire with water! Never use water or extinguishants containing water! Hydrogen will develop and result in a hydrogen explosion! Use only fire extinguishers with metal fire extinguishing powder to extinguish the fire! Wet machining The material properties of magnesium alloys offer a good initial position for dry processing. However, the current state-of-the-art is wet machining. Either cutting oil or emulsion is thereby be used. The swarf as a result of machining presents the greatest risk of accident. Especially dried swarf is dangerous. Swarf that is moistened with oil is difficult to ignite. A direct ignition of the swarf during wet machining is not to be expected. Magnesium and water can interact with each other. This reaction results in magnesium hydroxide and hydrogen. Wet machining"
  },
  {
    "id": "200000467452504",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "H sequential M gearbox",
    "m54Compatible": false,
    "text": "Functional description H sequential M gearbox Functional description, see Vehicle Technology Diagnosis (VTD): Enter 230103002 (E46) or 230203021 (E85) Sequential manual gearbox SMG means that in contrast to conventional manual gearboxes the clutch control and gear changes are automated. An electrohydraulic control system handles the functions that are otherwise performed by the driver shifting with the clutch pedal, gear lever and accelerator pedal."
  },
  {
    "id": "2000008488138104",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Oil condition sensor, N52 engine: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Oil condition sensor, N52 engine: E60, E61, E63, E64, E65, E66, E70 ... Page/ Oil condition sensor, N52 engine: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 Construction The graphic shows the construction of the oil condition sensor Item Explanation Item Explanation 1 Housing 2 Outer tube 3 Inner tube 4 Engine oil 5 Oil level measuring range 6 Engine oil condition measuring range. 7 Evaluation electronics 8 Oil sump 9 Temperature sensor Operating principle The oil condition sensor consists of two cylinder capacitors arranged one above the other. The engine oil quality is measured by the lower, smaller capacitor. Two metal tubes are arranged one inside the other as capacitor electrodes. The engine oil is located between the electrodes as an electrical non-conductor (insulator). The electrical material property of the engine oil changes with increasing wear and dissipation of the fuel additive. The changed electrical material properties of the engine oil change the capacitance of the capacitor. This capacitance value is processed in the integrated electronic evaluation unit into a digital signal. The digital sensor signal is passed on as an indication of the engine oil quality to the digital motor electronics (DME). This actual value is processed in the DME for calculating the next engine oil service. The oil level is determined in the upper part of the sensor. This part of the sensor is located at the height of the oil level in the oil pan. As the oil level falls, the capacitance of the capacitor falls accordingly. This capacitance value is processed by the electronic evaluation unit into a digital signal and also sent to the DME. A temperature sensor has been fitted to the electronic evaluation unit to measure the engine oil temper"
  },
  {
    "id": "2000008488007204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Oil pump, N52 engine: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "Oil pump, N52 engine: E60, E61, E63, E64, E65, E66, E70 ... Page/ Oil pump, N52 engine: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 The oil pump must ensure a reliable oil supply under all operating conditions. The N52 engine has a volume flow-controlled oil pump. This pump only delivers exactly as much oil as each operating range of the engine requires. Construction The oil pump in the N52 engine is a reciprocating slide vane pump. Item Explanation Item Explanation 1 Impeller 2 Pendulum slide 3 Control piston 4 Compression spring 5 Pump shaft 6 Rotor 7 Rotational axis Operating principle The oil pump is driven by a chain from the crankshaft. The oil pressure generated affects the control piston with oblique thrust face (hinged bracket) against the force of a compression spring. The hinged bracket varies the location of the reciprocating slide. If the pump shaft is located centrally on the reciprocating slide, changes in volume and the delivery capacity will be small. If the pump shaft is located away from the middle, changes in volume and the delivery capacity will be larger. If the oil requirement of the engine rises, the pressure in the lubricating system falls and thus also at the control piston. The pump increases the delivery volume and restores the pressure conditions. If the oil requirement of the engine falls, the pump regulates a low delivery volume towards zero delivery accordingly. Item Explanation Item Explanation 1 Control piston 2 Compression spring"
  },
  {
    "id": "200000467207804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "SMG control unit/various gearshift problems",
    "m54Compatible": false,
    "text": "Notes on BMW diagnosis system SMG control unit/various gearshift problems Vehicles of the model series E46 and E85 within the period 03/03 and 07/03 can be affected by the measure. Within the framework of measure 278992, SMG control units with the following part numbers must be replaced if they have no blue point (2): - 7530821 (1) - no ”blue point” (2) Only SMG control units with the above part number have to be replaced if the blue point (2) is missing. The following control units with different part numbers do not have to be replaced, even if they do not have a blue point on the housing of the control unit."
  },
  {
    "id": "200000439245804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview for Dynamic Stability Control Mk60E5: E85, E86",
    "m54Compatible": false,
    "text": "DSC Mk60E5 system overview: E85, E86 Page / System overview for Dynamic Stability Control Mk60E5: E85, E86 This system overview contains the following overviews of the Dynamic Stability Control (DSC): Bus system Inputs/outputs System circuit diagram Hydraulic circuit diagram - Bus system Explanatory notes on highlighted sections Item Description Item Description 1 Diagnosis wire The BMW diagnosis system connects the two data connection TxD1 and TxD2 to a single diagnosis wire. 2 OBD: On-board diagnosis For on-board diagnosis, only those control units that are connected to the TxD2 data wire are read off. DME Digital engine electronics DSC Dynamic Stability Control KOMBI Instrument cluster LWS Steering-angle sensor NAV Navigation system NAJ Japan navigation system SVS Voice recognition system TCU Telematics control unit TxD1 TxD1 is one of the two data wires for diagnosis. TxD is derived from ”transmit data”. TxD2 TxD2 is the data wire used for diagnosis of the diagnosis-relevant control units DME and EGS. (EGS: Electronic transmission control OBD: On-board diagnosis) K-bus Body bus PT-CAN Powertrain CAN - Inputs/outputs Item Description Item Description 1 DSC unit (comprises DSC control unit and DSC hydraulic unit) 2 Power distributor with terminal 30 (3-fold) and terminal 15 3 4 wheel speed sensors 4 Brake-fluid-level switch 5 Parking brake warning switch 6 DSC sensor 7 Brake light switch 8 Steering-angle sensor 9 DTC button 10 RPA button 11 Digital engine electronics (DME) or digital diesel electronics (DDE) 12 Instrument cluster (KOMBI) 13 Navigation system 14 Control unit for folding exterior mirrors 15 Powertrain CAN (PT-CAN) 16 BMW diagnosis system - System circuit diagram Item Description Item Description 1 DSC unit (comprises DSC control unit and DSC hydraulic u"
  },
  {
    "id": "2000008487729204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview for engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "System overview for engine N52: E60, E61, E63, E64, E65, E66, E70 ... Page/ System overview for engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 The system overview is split up as follows: Inputs/outputs System wiring diagram, part 1 System wiring diagram, part 2 Overview of bus system Cooling system - Inputs/outputs Item Explanation Item Explanation 1 Digital engine electronics 2 Temperature sensor in the DME 3 Digital Motor Electronics main relay 4 Diagnostic module for tank leaks (US version only) 5 Integrated automatic heating / air conditioning system (IHKA) 6 Electric fan 7 E-box fan 8 Characteristic map thermostat 9 Engine ventilation heating relay 10 Engine ventilation heating 11 Secondary air pump relay 12 Secondary air pump 13 DISA servomotors 14 Tank vent valve 15 VANOS solenoid valve, inlet 16 VANOS solenoid valve, exhaust 17 > with MSV70 Passive automatic air flap control with solenoid > with MSV80 Active air-flap control with servomotor (installation contingent upon series and engine version) 18 Fuel injectors (6 pieces) 19 Relay for fuel injectors 20 Single-spark ignition coil (6 pieces) 21 Electric coolant pump 22 Valvetronic relay 23 Valvetronic servomotor 24 Alternator 25 Diagnosis connection 26 Ambient pressure sensor 27 Oxygen sensor (variable characteristic curve) 28 Oxygen sensor (steady characteristic curve) 29 Thermal oil-level sensor 30 Intelligent battery sensor 31 Knock sensor (cylinder 1-3) 32 Knock sensor (cylinder 4-6) 33 Eccentric shaft sensor 34 Hot-film air mass meter 35 Exhaust camshaft sensor 36 Intake camshaft sensor 37 Crankshaft sensor 38 Secondary air hot film air mass meter 39 Electromotive throttle actuator 40 Accelerator pedal module 41 Sport button 42 Coolant temperature sensor (co"
  },
  {
    "id": "200000439248404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview of N45 and N46 engine management: E46, E83, E85",
    "m54Compatible": false,
    "text": "System overview, N45 and N46 engine management: E46, E83, E85 Page / System overview of N45 and N46 engine management: E46, E83, E85 The following overviews show: Inputs/outputs - Digital engine electronics for N45: E46 Inputs/outputs - Digital engine electronics for N46: E46, E83, E85 Digital engine electronics system circuit diagram for N46 - part 1: E46, E83, E85 Digital engine electronics system circuit diagram for N46 - part 2: E46, E83, E85 - Inputs/outputs - Digital engine electronics for N45: E46 Item Description Item Description 1 Digital engine electronics (DME) 2 DME main relay 3 Fuel pump relay 4 Radiator fan 5 A/C compressor relay 6 Fuel evaporation control valve 7 Suction-jet-pump valve 8 VANOS solenoid valve (2 parts) 9 Ignition coils (4 units) 10 Fuel injectors (4 units) 11 Electric throttle-valve actuator 12 Electronic vehicle immobiliser (EWS) 13 Starter motor 14 Alternator with bit-serial data interface 15 Diagnosis connection 16 Temperature sensor in DME control unit 17 Ambient pressure sensor in the DME control unit 18 Oxygen sensor (1 control sensor upstream of catalytic converter and 1 monitoring sensor downstream of catalytic converter) 19 Knock sensor (2 parts) 20 Air mass meter 21 Coolant temperature sensor 22 Exhaust camshaft sensor 23 Inlet camshaft sensor 24 Crankshaft sensor 25 Thermal oil level sensor 26 Multi-function steering wheel (cruise control) 27 Accelerator pedal module 28 Temperature sensor on radiator outlet 29 Dynamic Stability Control (DSC) 30 Brake light switch 31 Clutch module 32 Ignition starter switch PT-CAN Powertrain CAN - Inputs/outputs - Digital engine electronics for N46: E46, E83, E85 Item Description Item Description 1 Digital engine electronics (DME) 2 DME main relay 3 Fuel pump relay 4 Radiator fan 5 > E46, E83 A/C"
  },
  {
    "id": "200000439433604",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview of front TV with Japan navigation system E83, E85, E86",
    "m54Compatible": false,
    "text": "System overview: Front TV with JNAV: E83, E85, E86 Page / System overview of front TV with Japan navigation system E83, E85, E86 - Inputs/outputs - Television in front with Japan navigation system Item Description Item Description 1 Video module (VM) 2 Central Information Display (CID) 3 Control panel for Central Information Display (CID) 4 Loudspeaker 5 > only E83: Exterior mirror camera in passenger-side exterior mirror 6 Japan navigation system (JNAV) 7 TV aerial (TV 1) > E83: in side window, rear left > E85, E86: in bumper trim, rear left 8 TV aerial (TV 2) > E83: in side window, rear right > E85, E86: in bumper trim, rear right 9 Instrument cluster (KOMBI) 10 TV aerial amplifier (TV 2) 11 TV aerial amplifier (TV 1) - System circuit diagram for television in front with Japan navigation system Item Description Item Description 1 Instrument cluster (KOMBI) 2 Central Information Display (CID) 3 > only E83: Exterior mirror camera in passenger-side exterior mirror 4 TV aerial (TV 2) 5 TV aerial amplifier (TV 2) 6 TV aerial amplifier (TV 1) 7 TV aerial (TV 1) 8 Video module (VM) 9 Japan navigation system (JNAV) 10 Basic interface telephone in Japan version (JBIT) 11 Radio with control panel for Central Information Display (CID) K-bus Body bus Kl. 30 Terminal 30 Kl. 58g Terminal 58g, locating lamp Kl. R Terminal R PT-CAN Powertrain CAN"
  },
  {
    "id": "200000439256804",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview of front TV: E83, E85, E86",
    "m54Compatible": false,
    "text": "System overview of front TV: E83, E85, E86 Page / System overview of front TV: E83, E85, E86 - Inputs/outputs: Front TV Item Description Item Description 1 Hybrid video module (VM) 2 Central Information Display (CID) 3 Control panel for Central Information Display (CID) 4 Loudspeaker 5 Navigation system (NAV) 6 TV aerial (TV 1) > E83: in side window, rear left > E85, E86: in bumper trim, rear left 7 TV aerial amplifier (TV 1) 8 TV aerial (TV 2) > E83: in side window, rear right > E85, E86: in bumper trim, rear right 9 TV aerial amplifier (TV 2) 10 Instrument cluster (KOMBI) - System circuit diagram: Front TV Item Description Item Description 1 Instrument cluster (KOMBI) 2 Central Information Display (CID) 3 Radio with control panel for Central Information Display (CID) 4 Navigation system (NAV) 5 Hybrid video module (VM) 6 TV aerial (TV 2) 7 TV aerial amplifier (TV 2) 8 TV aerial amplifier (TV 1) 9 TV aerial (TV 1) K-bus Body bus Kl. 30 Terminal 30 Kl. 58g Terminal 58g, locating lamp Kl. R Terminal R PT-CAN Powertrain CAN"
  },
  {
    "id": "200000439268204",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "System overview of the crash safety module (ACSM): E85",
    "m54Compatible": false,
    "text": "System overview - crash safety module (ACSM): E85 Page / System overview of the crash safety module (ACSM): E85 - Inputs/outputs Item Description Item Description 1 Crash safety module (ACSM: Advanced Crash Safety Module) 2 Airbag warning lamp in the instrument cluster 3 Seat belt warning lamp in the instrument cluster 4 Instrument cluster (KOMBI) 5 Indicator lamp for front-passenger airbag deactivation 6 Front-passenger airbag 7 Driver's airbag 8 Front-passenger knee airbag > US version only 9 Driver's knee airbag > US version only 10 Side airbag, front-passenger side 11 Side airbag, front driver's side 12 Belt tensioner for front-passenger seat belt 13 Belt tensioner for driver's seat belt 14 Safety battery terminal 15 Telematics control unit (TCU) 16 Seat-occupancy detector (SBE), front-passenger, via seat-occupancy mat (US version only) 17 Seat-occupancy detector (SBE), front-passenger, via seat-occupancy mat (Europe version) 18 Battery cable with monitoring wire 19 B-pillar airbag sensor, driver's side 20 B-pillar airbag sensor, front-passenger side 21 Seat belt buckle switch for driver's seat belt 22 Seat belt buckle switch for front-passenger seat belt 23 Airbag sensor, front-passenger side door 24 Airbag sensor, driver's door 25 Front airbag sensor, front-passenger side (US version only) 26 Front airbag sensor, driver's side (US version only) 27 Switch for disabling front-passenger airbag (Europe version) K-bus Body bus Kl. R Terminal R - System circuit diagram Item Description Item Description 1 Crash safety module (ACSM: Advanced Crash Safety Module) 2 Driver's airbag, 2-stage 3 Indicator lamp for front-passenger airbag deactivation 4 Front-passenger airbag, 2-stage 5 Seat-occupancy detector (SBE), front-passenger, via seat-occupancy mat (US version only) 6 Ai"
  },
  {
    "id": "200000439316004",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Television diagnosis: E60, E61, E63, E64, E65, E66, E70, E71, E83, E85, E86, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "TV diagnosis: E60, E61, E63, E64, E65, E66, E70 ... Page / Television diagnosis: E60, E61, E63, E64, E65, E66, E70, E71, E83, E85, E86, E90, E91, E92, E93 The following information is available for diagnosis on the television: Measuring with and without adapter Check signal paths of FBAS signal and RGB signal Self-diagnosis for TV aerials and TV aerial amplifiers Measuring with and without adapter Important: Only connect control units to oscilloscope using adapter. If measurements are made without an adapter, the voltage values will be twice as high as they would be with an adapter. The adapter works as a power diplexer. Measuring without adapter When measuring without an adapter, the second control unit (SG2, e.g. NAV) is disconnected. The signal is only measured using the resistance R. This means that the signal a voltage that is twice as high as it would be if measured with an adapter. The illustration shows a measurement without adapter R Resistance in control unit SG1 Control unit 1 (e.g. video module) V Measuring equipment, oscilloscope RGB RGB wire (RGB: red-green-blue). FBAS FBAS wire (FBAS: Composite Video Burst Synchronisation) ... and this is the signal path of an FBAS signal on the oscilloscope, measured without an adapter: 1. 0 volts 2. 0.6 V measurement without adapter 0.3 V measurement with adapter 3. The signal path marked with number 3 is for a measurement taken without an adapter and goes off the top of the oscillograph. For oscillograph for measurement with adapter, see below 4. Voltage between 1st and 2nd control unit Measuring with adapter When measuring with an adapter, the second control unit (SG2, e.g. NAV) remains connected. The signal is only measured across the parallel circuit of the two resistances R1 and R2. This means that the signal a vol"
  },
  {
    "id": "2000008488007304",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "VTC engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93",
    "m54Compatible": false,
    "text": "VTC engine N52: E60, E61, E63, E64, E65, E66, E70 ... Page / VTC engine N52: E60, E61, E63, E64, E65, E66, E70, E81, E82, E83, E85, E86, E87, E90, E91, E92, E93 The Valvetronic consists of fully variable control of the valve lift combined with the variable camshaft control unit (double VANOS). Beginning with engine N52, the 6-cylinder spark ignition engine is equipped with VTC. The advantages of this technology are as follows: Increased engine dynamics Improved emission levels Construction Item Explanation Item Explanation 1 Servomotor 2 Worm shaft 3 Return spring 4 Gate block 5 Intake camshaft 6 Ramp 7 Hydraulic valve clearance compensation for the intake valve 8 Intake valve 9 Exhaust valve 10 Roller cam follower for exhaust valve 11 Hydraulic valve clearance compensation for the exhaust valve 12 Roller cam follower of intake valve 13 Intermediate lever 14 Eccentric shaft 15 Worm wheel 16 Exhaust camshaft The fully variable valve control Item Explanation Item Explanation 1 Setting for minimum valve lift 2 Setting for maximum valve lift The following components are used to implement the fully variable VTC: Servomotor Eccentric shaft Intermediate lever Return spring Roller cam followers The servomotor is installed above the camshafts in the cylinder head. The servomotor serves to adjust the eccentric shaft. The worm shaft of the electric motor engages in the first worm wheel that is attached to the eccentric shaft. No special retaining measures are required for the eccentric shaft following the adjustments because the worm gear has a sufficient self-locking facility. The eccentric shaft adjust the valve lift on the intake side. The intermediate lever changes the gear ratio between the camshaft and roller cam follower. In the full load position, the valve lift and operat"
  },
  {
    "id": "200000439351404",
    "source": "FUB/Pinout",
    "category": "Other E85 Variants (N52 / SMG / 6AT)",
    "title": "Video module: E83, E85, E86",
    "m54Compatible": false,
    "text": "Video module, analogue and digital TV: E83, E85, E86 Page / Video module: E83, E85, E86 The hybrid video module (VM) for analogue and digital TV reception is the master control unit for the television. Installation location > E83: The video module is located at the rear left in the luggage compartment. > E85, E86: The video module is located centrally on the partition wall in the luggage compartment. Construction The video module is connected to the rest of the vehicle electrical system by 2 plug connectors. Item Description Item Description 1 Video module 2 Connector X18804 3 Connector X18806 2 Aerial connector X13349 (TV 2) 5 Aerial connector X13348 (TV 1) - Pin assignment Pin assignment for connector X18804, 18-pin Pin Type Description A = Output E = Input E/A = Input and output M = Earth V = Supply For current specifications regarding pin assignments, please refer to BMW diagnosis system 1 V Power supply 2 A >only E83 Japan version Power supply (6.5 volt) for exterior mirror camera in passenger-side exterior mirror 3 E/A Body bus 4 --- --- 5 A Video signal green (50 Ω) to Central Information Display (CID) 6 A Video signal blue (50 Ω) to Central Information Display (CID) 7 A Video signal red (50 Ω) to Central Information Display (CID) 8 --- --- 9 A Low-frequency output (+) to radio 10 M Earth 11 E >only E83 Japan version Pulse signal from switch for exterior mirror camera in centre console switch cluster 12 A Earth to LCD in Central Information Display 13 --- --- 14 A Earth for video signal red (50 Ω) to Central Information Display (CID) 15 A Earth for video signal green (50 Ω) to Central Information Display (CID) 16 A Earth for video signal blue (50 Ω) to Central Information Display (CID) 17 --- --- 18 A Low-frequency output (-) to radio Pin assignment for connector"
  }
];

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStats() {
    let m54Locations = 0;
    for (let i = 0; i < E85_ISTA_LOCATIONS.length; i++) {
      if (E85_ISTA_LOCATIONS[i].m54Compatible) m54Locations++;
    }
    let m54Docs = 0;
    let pinouts = 0;
    let repairs = 0;
    for (let i = 0; i < E85_ISTA_DOCS.length; i++) {
      const d = E85_ISTA_DOCS[i];
      if (d.m54Compatible) m54Docs++;
      if (d.category === "Connector Pinouts") pinouts++;
      if (d.source === "Repair Manual") repairs++;
    }
    return {
      locations: E85_ISTA_LOCATIONS.length,
      m54Locations,
      docs: E85_ISTA_DOCS.length,
      m54Docs,
      pinouts,
      repairs,
    };
  }

  function listLocationGroups(m54Only) {
    const map = new Map();
    for (let i = 0; i < E85_ISTA_LOCATIONS.length; i++) {
      const loc = E85_ISTA_LOCATIONS[i];
      if (m54Only && !loc.m54Compatible) continue;
      if (!map.has(loc.group)) {
        map.set(loc.group, { group: loc.group, label: loc.groupLabel, count: 0 });
      }
      map.get(loc.group).count++;
    }
    return Array.from(map.values()).sort((a, b) => a.group.localeCompare(b.group));
  }

  function listDocCategories(m54Only) {
    const map = new Map();
    for (let i = 0; i < E85_ISTA_DOCS.length; i++) {
      const doc = E85_ISTA_DOCS[i];
      if (m54Only && !doc.m54Compatible) continue;
      if (!map.has(doc.category)) {
        map.set(doc.category, { category: doc.category, count: 0 });
      }
      map.get(doc.category).count++;
    }
    return Array.from(map.values()).sort((a, b) => a.category.localeCompare(b.category));
  }

  function searchLocations(query, opts) {
    const o = opts || {};
    const q = String(query || "").trim().toLowerCase();
    const group = String(o.group || "").trim();
    const m54Only = Boolean(o.m54Only);
    const out = [];
    for (let i = 0; i < E85_ISTA_LOCATIONS.length; i++) {
      const loc = E85_ISTA_LOCATIONS[i];
      if (m54Only && !loc.m54Compatible) continue;
      if (group && loc.group !== group) continue;
      if (q) {
        const hay = (loc.components + " " + loc.graphicId + " " + loc.groupLabel).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      out.push(loc);
    }
    return out;
  }

  function searchDocs(query, opts) {
    const o = opts || {};
    const q = String(query || "").trim().toLowerCase();
    const category = String(o.category || "").trim();
    const m54Only = Boolean(o.m54Only);
    const out = [];
    for (let i = 0; i < E85_ISTA_DOCS.length; i++) {
      const doc = E85_ISTA_DOCS[i];
      if (m54Only && !doc.m54Compatible) continue;
      if (category && doc.category !== category) continue;
      if (q) {
        const hay = (doc.title + " " + doc.category + " " + doc.text).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      out.push(doc);
    }
    return out;
  }

  function initIstaReference() {
    if (typeof document === "undefined") return;
    const tabLocBtn = document.getElementById("ista-ref-tab-loc");
    const tabDocBtn = document.getElementById("ista-ref-tab-doc");
    const m54Toggle = document.getElementById("ista-ref-m54-only");
    const filterSel = document.getElementById("ista-ref-filter");
    const searchInput = document.getElementById("ista-ref-search");
    const summaryEl = document.getElementById("ista-ref-summary");
    const listEl = document.getElementById("ista-ref-list");
    const detailEl = document.getElementById("ista-ref-detail");
    const svgInput = document.getElementById("ista-ref-svg-file");
    const svgPreview = document.getElementById("ista-ref-svg-preview");

    if (!listEl || !searchInput) return;

    let mode = "docs"; // "docs" | "locations"
    let activeObjectUrl = null;

    function rebuildFilterOptions() {
      if (!filterSel) return;
      const m54Only = m54Toggle ? m54Toggle.checked : true;
      const prev = filterSel.value;
      filterSel.innerHTML = "";
      const allOpt = document.createElement("option");
      allOpt.value = "";
      allOpt.textContent = mode === "locations" ? "All BMW Functional Groups" : "All Technical Categories";
      filterSel.appendChild(allOpt);

      if (mode === "locations") {
        const groups = listLocationGroups(m54Only);
        groups.forEach((g) => {
          const opt = document.createElement("option");
          opt.value = g.group;
          opt.textContent = `${g.label} (${g.count})`;
          filterSel.appendChild(opt);
        });
      } else {
        const cats = listDocCategories(m54Only);
        cats.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.category;
          opt.textContent = `${c.category} (${c.count})`;
          filterSel.appendChild(opt);
        });
      }
      filterSel.value = prev;
      if (filterSel.value !== prev) filterSel.value = "";
    }

    function renderDocDetail(doc) {
      if (!detailEl) return;
      if (!doc) {
        detailEl.innerHTML = '<p class="muted" style="margin:0;">Select a factory BMW document above to read its full technical description or connector pinout.</p>';
        return;
      }
      const badge = doc.m54Compatible
        ? '<span class="pill" style="font-size:0.8em;">2005 E85 2.5i M54/MS45</span>'
        : '<span class="pill" style="font-size:0.8em;opacity:0.75;">Other E85 Variant</span>';
      detailEl.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">` +
        `<strong>${escHtml(doc.title)}</strong>` +
        `<div style="display:flex;gap:6px;align-items:center;"><span class="muted" style="font-size:0.85em;">${escHtml(doc.source)} &middot; ${escHtml(doc.category)}</span> ${badge}</div>` +
        `</div>` +
        `<div style="white-space:pre-wrap;font-size:0.9em;line-height:1.45;max-height:220px;overflow-y:auto;padding:8px;border:1px solid var(--border,#334155);border-radius:6px;">${escHtml(doc.text)}</div>`;
    }

    function render() {
      const m54Only = m54Toggle ? m54Toggle.checked : true;
      const q = searchInput.value || "";
      const filterVal = filterSel ? filterSel.value : "";

      if (tabLocBtn && tabDocBtn) {
        tabDocBtn.classList.toggle("btn-primary", mode === "docs");
        tabLocBtn.classList.toggle("btn-primary", mode === "locations");
      }

      if (mode === "locations") {
        const rows = searchLocations(q, { group: filterVal, m54Only });
        if (summaryEl) {
          summaryEl.textContent = `Showing ${rows.length} of ${E85_ISTA_LOCATIONS.length} factory E85 installation location maps (search by connector e.g. X60001, module A6000, fuse F01, or relay K6300).`;
        }
        if (!rows.length) {
          listEl.innerHTML = '<p class="muted" style="margin:6px 0;">No matching E85 component locations found.</p>';
          return;
        }
        let html = '<table class="data-table" style="width:100%;font-size:0.88em;"><thead><tr><th>BMW Graphic ID</th><th>Group</th><th>Components / Connectors / Fuses</th></tr></thead><tbody>';
        rows.slice(0, 150).forEach((loc) => {
          html += `<tr><td><code>${escHtml(loc.graphicId)}</code></td><td>${escHtml(loc.groupLabel)}</td><td><code>${escHtml(loc.components)}</code></td></tr>`;
        });
        html += "</tbody></table>";
        if (rows.length > 150) {
          html += `<p class="muted" style="margin:6px 0 0;">Showing first 150 of ${rows.length} matches — narrow with search or functional group filter.</p>`;
        }
        listEl.innerHTML = html;
        if (detailEl) {
          detailEl.innerHTML = '<p class="muted" style="margin:0;">Tip: Use the Graphic ID (e.g. <code>GR_EO_E85_12_0020</code> for MS45 DME <code>A6000</code>) to open the matching wiring/location SVG from your local <code>e85_svgs/</code> folder below.</p>';
        }
      } else {
        const rows = searchDocs(q, { category: filterVal, m54Only });
        if (summaryEl) {
          summaryEl.textContent = `Showing ${rows.length} of ${E85_ISTA_DOCS.length} factory BMW ISTA+ E85/M54 technical guides, connector pinouts & procedures.`;
        }
        if (!rows.length) {
          listEl.innerHTML = '<p class="muted" style="margin:6px 0;">No matching factory BMW documents found.</p>';
          renderDocDetail(null);
          return;
        }
        let html = '<table class="data-table" style="width:100%;font-size:0.88em;"><thead><tr><th>Category</th><th>Source</th><th>Factory BMW Document Title</th><th>Action</th></tr></thead><tbody>';
        rows.forEach((doc, idx) => {
          html += `<tr><td>${escHtml(doc.category)}</td><td><code>${escHtml(doc.source)}</code></td><td>${escHtml(doc.title)}</td><td><button class="btn btn-small ista-ref-open-doc" type="button" data-doc-idx="${idx}">Read</button></td></tr>`;
        });
        html += "</tbody></table>";
        listEl.innerHTML = html;

        const btns = listEl.querySelectorAll(".ista-ref-open-doc");
        btns.forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-doc-idx"));
            if (!Number.isNaN(idx) && rows[idx]) {
              renderDocDetail(rows[idx]);
            }
          });
        });
        renderDocDetail(rows[0]);
      }
    }

    if (tabDocBtn) {
      tabDocBtn.addEventListener("click", () => {
        mode = "docs";
        rebuildFilterOptions();
        render();
      });
    }
    if (tabLocBtn) {
      tabLocBtn.addEventListener("click", () => {
        mode = "locations";
        rebuildFilterOptions();
        render();
      });
    }
    if (m54Toggle) {
      m54Toggle.addEventListener("change", () => {
        rebuildFilterOptions();
        render();
      });
    }
    if (filterSel) {
      filterSel.addEventListener("change", render);
    }
    searchInput.addEventListener("input", render);

    if (svgInput && svgPreview) {
      svgInput.addEventListener("change", () => {
        const file = svgInput.files && svgInput.files[0];
        if (!file) return;
        if (activeObjectUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
          URL.revokeObjectURL(activeObjectUrl);
        }
        activeObjectUrl = URL.createObjectURL(file);
        svgPreview.innerHTML =
          `<div style="margin-top:8px;">` +
          `<div class="muted" style="font-size:0.85em;margin-bottom:4px;">Previewing local BMW SVG: <code>${escHtml(file.name)}</code></div>` +
          `<img src="${escHtml(activeObjectUrl)}" alt="${escHtml(file.name)}" style="max-width:100%;max-height:420px;background:#fff;border-radius:6px;padding:6px;border:1px solid var(--border,#334155);" />` +
          `</div>`;
      });
    }

    rebuildFilterOptions();
    render();
  }

  const api = {
    E85_ISTA_LOCATIONS,
    E85_ISTA_DOCS,
    getStats,
    listLocationGroups,
    listDocCategories,
    searchLocations,
    searchDocs,
    initIstaReference,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.E85IstaReference = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initIstaReference);
      } else {
        initIstaReference();
      }
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
