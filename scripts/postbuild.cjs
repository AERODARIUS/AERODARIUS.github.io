const { accessSync, constants, renameSync, rmSync } = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const buildDirectory = path.join(projectRoot, "build");
const docsDirectory = path.join(projectRoot, "docs");

// Verify that a build exists before replacing the GitHub Pages output.
accessSync(path.join(buildDirectory, "index.html"), constants.R_OK);
rmSync(docsDirectory, { recursive: true, force: true });
renameSync(buildDirectory, docsDirectory);
