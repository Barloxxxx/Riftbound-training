// Les guides des decks ne citent que des cartes présentes dans la liste du deck (voir tools/check-guides.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

test("guides de decks cohérents avec les listes", () => {
  const r = spawnSync(process.execPath, [path.resolve(import.meta.dirname, "../../tools/check-guides.mjs")], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
