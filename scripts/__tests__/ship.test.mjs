import test from "node:test";
import assert from "node:assert/strict";
import {
  buildShipPlan,
  findForbiddenFiles,
  parsePorcelainPaths,
  parseShipArgs,
  resolveBaseTarget,
  slugify,
} from "../lib/ship-helpers.mjs";

test("slugify normalizes arbitrary text cleanly", () => {
  assert.equal(slugify("Add 3D Retro TV & Rail!"), "add-3d-retro-tv-rail");
  assert.equal(slugify("   "), "");
});

test("resolveBaseTarget always targets staging unless promote", () => {
  assert.equal(resolveBaseTarget("ship"), "staging");
  assert.equal(resolveBaseTarget("interactive"), "staging");
  assert.equal(resolveBaseTarget("promote"), "main");
});

test("parseShipArgs handles feat, bug, issue, chore, promote, and flags", () => {
  const feat = parseShipArgs(["feat", "add", "3d", "hero", "--dry-run"]);
  assert.deepEqual(feat, {
    mode: "ship",
    type: "feat",
    issueNumber: null,
    message: "add 3d hero",
    dryRun: true,
    noMerge: false,
  });

  const issue = parseShipArgs(["issue", "#14", "fix drawer focus", "--no-merge"]);
  assert.deepEqual(issue, {
    mode: "ship",
    type: "issue",
    issueNumber: "14",
    message: "fix drawer focus",
    dryRun: false,
    noMerge: true,
  });

  const promote = parseShipArgs(["promote"]);
  assert.equal(promote.mode, "promote");
  assert.equal(promote.noMerge, true);
});

test("buildShipPlan produces conventional commit and staging base", () => {
  const plan = buildShipPlan({ type: "issue", issueNumber: "7", message: "fix nav rail" });
  assert.equal(plan.branch, "issue/7-fix-nav-rail");
  assert.equal(plan.commitTitle, "fix: fix nav rail");
  assert.equal(plan.commitBody, "Closes #7");
  assert.equal(plan.baseBranch, "staging");
});

test("findForbiddenFiles blocks secrets/dumps while allowing .env.example", () => {
  const paths = parsePorcelainPaths(
    "?? .env\n M portfolio-web/.env.local\n?? .env.example\n?? keys/prod.pem\n?? dump.sql\n M portfolio-web/app/page.tsx\n"
  );
  const blocked = findForbiddenFiles(paths);
  assert.deepEqual(blocked, [".env", "portfolio-web/.env.local", "keys/prod.pem", "dump.sql"]);
});
