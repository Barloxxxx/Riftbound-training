// Registre des règles du moteur (src/engine/RuleRegistry.js) — voir docs/REGLES.md.
// Chaque fonction de règle (kill, moveFx, resolveCombat, hooks XH...) reçoit ses couches par
// RULES.layer(nom, {id, order, file, note}, suivante => fonction). La position « order » décide de
// l'ordre d'application, indépendamment de l'ordre de chargement des fichiers.
const RULES=window.RiftboundRuleRegistry.create({
  read:n=>n.startsWith("XH.")?XH[n.slice(3)]:window[n],
  write:(n,f)=>{if(n.startsWith("XH."))XH[n.slice(3)]=f;else window[n]=f;}
});
