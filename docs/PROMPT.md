Projet : simulateur d'entraînement Riftbound (HTML monofichier, en français), site « Riftbound Entraînement ».

Dézippe riftbound-reprise-26-11.zip et lis UNIQUEMENT riftbound_handoff/REPRISE.md avant de commencer (contexte, routine, règles, architecture, ce qui est fait et ce qui reste). Ne lis pas les fichiers JS en entier : extraits ciblés (grep -n, sed -n).

Artefact à mettre à jour : slug be739152-b785-4be9-be9f-8dbd5ed13926 (base_version : la dernière indiquée dans REPRISE.md, sinon vérifie avec get_artifact).

Règles :
- Objectif : que chaque carte suive les rulings RiftJudge (app.riftjudge.com). Aucune interprétation : ne code que ce qu'un ruling ou le Core Rules dit explicitement. Si les rulings se contredisent ou si rien n'est trouvé, ne change rien et dis-le-moi.
- Ne code jamais les cartes bannies. Garde la « Plaine neutre ».
- Dans les textes du site : « le bot », jamais « l'IA ».
- Délègue les recherches de rulings à des sous-agents haiku ou sonnet, par lots d'environ 15 cartes. Toi, tu gères le code, le build, les tests et la publication.
- Après chaque modification : routine de REPRISE.md (build.py, tests rulings.py / simall.py / import.py, publication de l'artefact). Ajoute un test dans tests/rulings.py pour chaque ruling codé.
- Pas besoin de me renvoyer le zip à chaque fois. Pour la version téléphone, dépose le zip Netlify (mknetlify.py) dans mon dossier Mac « /Users/timo/Desktop/Excel zip » sous un nouveau nom daté, sans écraser les anciens (si le dossier n'est pas connecté, envoie-le-moi).
- Mets à jour REPRISE.md à chaque étape.
- Compte rendu court en français : corrections avec le ruling cité, puis les limites restantes. Pas de liste de ce qui est déjà conforme. Si un point n'est pas clair, demande-moi.

Points en attente de ma réponse : bot qui joue ses unités directement sur ses champs, vrais sideboards BO3, défis du jour, passe automatique en ligne.
