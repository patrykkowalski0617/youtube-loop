const PACKAGE = "^packages/instrument/src/";
const TESTS = String.raw`\.test\.tsx?$|^src/testing/`;
const UI = "^src/(App|components|hooks)/";

const only = (folder, allowed, comment) => ({
  name: `${folder}-layer`,
  comment,
  severity: "error",
  from: { path: `^src/${folder}/`, pathNot: TESTS },
  to: { path: "^src/", pathNot: `^src/(${[folder, ...allowed].join("|")})/` },
});

const onlyInPackage = (folder, allowed, comment) => ({
  name: `package-${folder}-layer`,
  comment,
  severity: "error",
  from: { path: `${PACKAGE}${folder}/`, pathNot: TESTS },
  to: {
    path: PACKAGE,
    pathNot: `${PACKAGE}(${[folder, ...allowed].join("/|")}/|types\\.ts$)`,
  },
});

export default {
  forbidden: [
    {
      name: "no-cycles",
      comment: "Modules that import each other cannot be understood or tested apart.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    only("core", [], "core is pure: it knows nothing of the other layers."),
    only("i18n", ["core"], "Texts and their formatters use core only."),
    only("youtube", ["core"], "What knows YouTube's page does not know the extension."),
    only("storage", ["core"], "Storage keeps data, it does not act on it."),
    only("extension", [], "What asks Chrome about the extension itself needs nothing else."),
    only(
      "audio",
      ["core", "extension", "youtube"],
      "The analyser runs apart from the page; its tap asks youtube where the video is.",
    ),
    only("sync", ["core", "storage"], "Sync mirrors the storage."),
    only("background", ["core", "storage", "sync"], "The service worker runs the sync."),
    {
      name: "package-knows-no-app",
      comment: "The instrument package is drawn by the extension and never asks about it.",
      severity: "error",
      from: { path: "^packages/" },
      to: { path: "^src/" },
    },
    onlyInPackage("data", [], "The tables of chords, scales and shapes stand on their own."),
    onlyInPackage("i18n", [], "The package's texts stand on their own."),
    onlyInPackage("utils", ["data"], "Music theory is computed from the tables alone."),
    onlyInPackage("hooks", ["data", "i18n", "utils"], "Shared hooks do not know the components."),
    {
      name: "no-ui-below",
      comment: "Player, stores and shortcuts never import the interface.",
      severity: "error",
      from: { path: "^src/(player|store|shortcuts)/", pathNot: TESTS },
      to: { path: UI },
    },
    {
      name: "no-sdk-on-the-page",
      comment: "src/sync/internal.ts pulls the Firebase SDK and belongs to the service worker.",
      severity: "error",
      from: { path: "^src/", pathNot: `^src/(background|sync)/|${TESTS}` },
      to: { path: "^src/sync/(internal|firebase|firestoreVideos|engine|googleAuth)" },
    },
    {
      name: "no-test-helpers-in-production",
      severity: "error",
      from: { path: "^src/", pathNot: TESTS },
      to: { path: "^src/testing/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
