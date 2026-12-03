// Registre de l'AFFICHAGE (même mécanisme que RULES, voir rules.js et docs/AFFICHAGE.md) : render() et ses
// couches, accueil, fenêtres, réseau. VIEW.layer(nom, {id, order, file, note}, suivante => fonction).
const VIEW=window.RiftboundRuleRegistry.create({read:n=>window[n],write:(n,f)=>{window[n]=f;}});
