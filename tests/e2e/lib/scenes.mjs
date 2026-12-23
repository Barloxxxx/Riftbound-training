// Bac à sable : chaque expérience jouée jusqu'au bout avec de vrais appuis (ordinateur et téléphone), dans la vue 3D, la vue de base.
import assert from "node:assert/strict";
import { joueur } from "./lecons.mjs";

const vise = async (J, k, w) => { await J.p.sleep(450); if (await J.p.eval("!!G.choose")) await J.cible(k, w); };
const paie = async J => { await J.p.sleep(450); if (await J.p.eval(`!!document.getElementById("payOk")`)) await J.paie(); };
const attaque = async (J, k, n = 1) => { await J.u(k); await J.m(n); };
const sort = async (J, k, c, w) => { await J.c(k); await vise(J, c, w); await paie(J); await vise(J, c, w); };
export const SCENES = {
  combat: async J => { await attaque(J, "o232"); await J.passe(); },
  "combat+": async J => { await attaque(J, "o232"); await J.passe(); },
  tank: async J => { await attaque(J, "s127"); await J.passe(); },
  "tank+": async J => { await attaque(J, "s127"); await J.att("G.combat&&!G.busy"); await sort(J, "disc", "s127", "P"); await J.passe(); },
  reagir: async J => { await attaque(J, "o232"); await J.att("G.combat&&!G.busy"); await sort(J, "disc", "o232", "P"); await J.passe(); },
  contre: async J => { await sort(J, "hextech", "s113", "O"); },
  "contre+": async J => { await sort(J, "hextech", "s113", "O"); },
  runes: async J => { await sort(J, "u159", "s113", "O"); },
  equiper: async J => { await J.c("bfsword"); await paie(J); await J.att(`document.querySelector("#modal.show")&&/quiper/.test(document.getElementById("mbox").innerText)`); await J.b("/choisir l'unité/i"); await vise(J, "s113", "P"); await paie(J);
    await J.att("SANDBOX.exp.i===1&&!G.busy"); await attaque(J, "s113"); await J.passe(); },
  tour: async J => { await J.c("o175"); await J.opt("/jouer|base/i"); await paie(J); await J.att("SANDBOX.exp.i===1"); await J.fin(); await J.att("SANDBOX.exp.i===2&&!G.busy"); await J.fin(); await J.att("SANDBOX.exp.i===3&&!G.busy"); await attaque(J, "o175", 0); await J.p.sleep(900); if (await J.p.eval("!!G.combat")) await J.passe(); },
  huit: async J => { await attaque(J, "o175", 0); await J.att("SANDBOX.exp.i===1&&!G.busy"); assert.equal(await J.p.eval("G.P.score"), 7); await attaque(J, "s127", 1); }
};
export async function joueScenes(p, url, tel, t) {
  const J = joueur(p, tel); await J.ecran(url); await p.eval(`rbVue.choisis("relief")`); const nom = tel ? "téléphone" : "ordinateur";
  const ids = await p.eval(`rbLabo.EXP().flatMap(e=>e.si?[e.id,e.id+"+"]:[e.id])`);
  assert.deepEqual([...ids].sort(), Object.keys(SCENES).sort(), "toutes les expériences ont leur test");
  for (const id of ids) await t.test(`${nom} : ${id}`, async () => {
    if (id.endsWith("+")) await J.t(`document.querySelector('#sbx [data-la="si"]')`); // la variante se lance depuis la fin de l'expérience
    else await p.eval(`(()=>{setAnim("off");rbLabo.experience("${id}")})()`);
    await J.att(`SANDBOX.exp&&SANDBOX.exp.i===0&&G.phase==="action"&&document.getElementById("sbx")`); await p.sleep(500); assert.equal(await p.eval("rbRelief.actif()"), true);
    await SCENES[id](J);
    await J.att(`SANDBOX.exp.i>=SANDBOX.exp.pas.length`, 15000); await p.sleep(300);
    const r = await p.eval(`({ko:!!SANDBOX.exp.ko,fin:!!document.querySelector("#sbx .lbb-fin"),vu:!!RiftboundStorage.getItem("rb_labo_vu"),err:ERRS})`);
    assert.deepEqual(r, { ko: false, fin: true, vu: true, err: [] });
  });
}
