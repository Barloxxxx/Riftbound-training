// Fin du chargement : toutes les fonctions de règle et d'affichage doivent encore passer par leur registre.
// (Une affectation directe « kill=function... » ailleurs effacerait silencieusement les couches.)
(function(){const p=[...RULES.verify(),...VIEW.verify()];if(p.length)console.error("Registres :",p.join(" | "));window.__rulesProblems=p;})();
