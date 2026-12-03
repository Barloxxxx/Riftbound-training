// Fin du chargement : toutes les fonctions de règle doivent encore passer par le registre.
// (Une affectation directe « kill=function... » ailleurs effacerait silencieusement les couches.)
(function(){const p=RULES.verify();if(p.length)console.error("Registre des règles :",p.join(" | "));window.__rulesProblems=p;})();
