const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-postbuild-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "scripts"));
  fs.copyFileSync(__dirname + "/postbuild.cjs", path.join(root, "scripts/postbuild.cjs"));
  fs.mkdirSync(path.join(root, "docs"));
  fs.writeFileSync(path.join(root, "docs/old.html"), "existing site");
  return {
    root,
    run: () => spawnSync(process.execPath, [path.join(root, "scripts/postbuild.cjs")], {
      cwd: os.tmpdir(),
      encoding: "utf8",
    }),
  };
}

test("preserves the existing site when the build is missing or incomplete", (t) => {
  const { root, run } = fixture(t);
  for (const incomplete of [false, true]) {
    if (incomplete) fs.mkdirSync(path.join(root, "build"));
    assert.notEqual(run().status, 0);
    assert.equal(fs.readFileSync(path.join(root, "docs/old.html"), "utf8"), "existing site");
  }
});

test("replaces stale output with the complete build regardless of working directory", (t) => {
  const { root, run } = fixture(t);
  fs.mkdirSync(path.join(root, "build/static"), { recursive: true });
  fs.writeFileSync(path.join(root, "build/index.html"), "new site");
  fs.writeFileSync(path.join(root, "build/static/main.js"), "bundle");
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(path.join(root, "docs/index.html"), "utf8"), "new site");
  assert.equal(fs.readFileSync(path.join(root, "docs/static/main.js"), "utf8"), "bundle");
  assert.equal(fs.existsSync(path.join(root, "docs/old.html")), false);
  assert.equal(fs.existsSync(path.join(root, "build")), false);
});
