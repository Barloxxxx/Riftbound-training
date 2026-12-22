// Bac à sable : les expériences guidées, jouées jusqu'au bout (pc).
import { test, after } from "node:test";
import { openGame } from "./lib/harness.mjs";
import { joueScenes } from "./lib/scenes.mjs";

const game = await openGame(), p = game.page, url = await p.eval("location.href");
after(async () => { await game.close(); });
test("expériences (pc)", async t => { await joueScenes(p, url, false, t); });
