// =====================================================================
// « Signaler un bug / une idée » : le formulaire est envoyé depuis le site et arrive par e-mail à MAIL (via FormSubmit).
// L'état de la partie (tour, phase, score, champs, dernières lignes du journal) est joint si le joueur le veut.
// Si l'envoi échoue (hors ligne, service indisponible), le joueur peut copier le rapport et l'adresse.
// Ouverture : tout élément [data-retour] (valeur = type proposé : bug, regle, idee, autre) ou window.openRetour().
// =====================================================================
(function(){
  const MAIL="riftboundtraining@gmail.com";
  // FormSubmit (formsubmit.co) transfère le formulaire par e-mail à MAIL. Activation une seule fois : au premier envoi,
  // FormSubmit écrit à MAIL ; cliquer « Activate Form » dans ce mail. Les envois suivants arrivent directement.
  const SEND="https://formsubmit.co/ajax/"+MAIL, FORM="https://formsubmit.co/"+MAIL, MAX_IMG=8*1024*1024;
  const LABEL={bug:"Bug",regle:"Règle mal appliquée",idee:"Idée",autre:"Retour"};
  const KINDS=[["bug","Un bug"],["regle","Une règle mal appliquée"],["idee","Une idée"],["autre","Autre chose"]];
  const strip=s=>String(s||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim();
  const escH=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  function context(){
    const L=[];
    const app=[...document.scripts].map(s=>s.src).find(s=>/app\.[0-9a-f]+\.js/.test(s));
    L.push(`Version : ${app?app.split("/").pop():"dev"} · écran ${innerWidth}×${innerHeight}`);
    try{
      if(typeof G!=="undefined"&&G&&!document.body.classList.contains("athome")){
        const nmx=k=>{try{return C[k].name;}catch(e){return k;}};
        L.push(`Partie : ${G.P&&G.P.deckKey||"?"} contre ${G.O&&G.O.deckKey||"?"} · niveau du bot ${typeof AI_LEVEL!=="undefined"?AI_LEVEL:"?"}`);
        L.push(`Tour ${G.turnNo||"?"} · ${G.active==="P"?"à toi":"au bot"} · phase ${G.phase||"?"}${G.combat?" · combat sur le champ "+(G.combat.b+1):""} · score ${G.P&&G.P.score}-${G.O&&G.O.score}`);
        (G.bfs||[]).forEach((b,i)=>L.push(`Champ ${i+1} ${b.name||""} (contrôle : ${b.ctrl||"libre"}) : ${(b.units||[]).map(u=>(u.owner==="P"?"toi:":"bot:")+nmx(u.k)).join(", ")||"vide"}`));
        if(G.P) L.push(`Ta main : ${(G.P.hand||[]).map(c=>nmx(c.k||c)).join(", ")}`);
        L.push("Journal (du plus récent au plus ancien) :");
        (G.log||[]).slice(0,40).forEach(e=>L.push("  "+strip(e.t)));
      }
    }catch(e){L.push("(état de la partie illisible : "+e.message+")");}
    return L.join("\n");
  }

  function open(kind){
    if(typeof openModal!=="function") return;
    const inGame=typeof G!=="undefined"&&G&&!document.body.classList.contains("athome");
    const ctx=context();
    openModal(`<div class="rbretour"><h3>Signaler un bug ou proposer une idée</h3>
<p class="sum">Ton message nous arrive directement, pas besoin de compte ni de messagerie. Merci, ça nous aide beaucoup !</p>
<label>De quoi s'agit-il ?<select id="rtkind">${KINDS.map(([k,l])=>`<option value="${k}" ${k===(kind||"bug")?"selected":""}>${l}</option>`).join("")}</select></label>
<label>Explique ce qui s'est passé<textarea id="rtmsg" rows="5" maxlength="3000" placeholder="Ex. : j'ai joué Gust sur mon unité au champ 2, elle n'est pas revenue dans ma main."></textarea></label>
<label>Pour qu'on puisse te répondre (facultatif)<input id="rtcontact" maxlength="120" placeholder="Ton e-mail ou ton pseudo Discord"></label>
<div class="rtimg"><span>Une image ? (facultatif)</span>
<div class="hrow"><label class="btn small rtpick">📎 Ajouter une image<input type="file" id="rtfile" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label><span class="sum">ou colle une capture d'écran avec Ctrl+V</span></div>
<div id="rtprev" hidden><img alt="Aperçu de l'image jointe"><span class="sum" id="rtfname"></span><button type="button" class="btn small" id="rtrm">Retirer</button></div></div>
${inGame?`<label class="chk"><input type="checkbox" id="rtctx" checked> Joindre l'état de la partie (tour, cartes sur le plateau, journal)</label>`:""}
<details><summary>Voir ce qui sera joint</summary><pre id="rtpre">${escH(ctx)}</pre></details>
<p class="rtst" id="rtst" role="status"></p>
<div class="hrow"><button class="btn primary" id="rtsend" type="button">Envoyer</button><button class="btn" id="rtcopy" type="button">Copier le rapport</button><button class="btn" id="rtclose" type="button">Fermer</button></div></div>`);
    const $$=id=>document.getElementById(id), st=$$("rtst");
    const report=()=>{const c=$$("rtctx");return {kind:$$("rtkind").value,message:$$("rtmsg").value.trim(),page:location.pathname+location.hash,context:(!c||c.checked)?ctx:"(non joint)"};};
    const asText=r=>`${r.message}\n\n--- Informations jointes ---\nType : ${LABEL[r.kind]||r.kind}\nPage : ${r.page}\n${r.context}`;
    $$("rtclose").onclick=()=>{document.removeEventListener("paste",onPaste);closeModal();};
    // Image jointe : bouton ou Ctrl+V (capture d'écran)
    let file=null, url=null;
    const clearImg=()=>{file=null;if(url)URL.revokeObjectURL(url);url=null;$$("rtprev").hidden=true;$$("rtfile").value="";};
    const setImg=f=>{
      if(!f||!/^image\//.test(f.type)){st.textContent="Ce fichier n'est pas une image.";return;}
      if(f.size>MAX_IMG){st.textContent="Image trop lourde (8 Mo maximum).";return;}
      clearImg(); file=f; url=URL.createObjectURL(f);
      $$("rtprev").querySelector("img").src=url; $$("rtfname").textContent=`${f.name||"capture.png"} · ${Math.max(1,Math.round(f.size/1024))} Ko`;
      $$("rtprev").hidden=false; st.textContent="";
    };
    $$("rtfile").onchange=e=>setImg(e.target.files[0]);
    $$("rtrm").onclick=clearImg;
    const onPaste=e=>{if(!document.getElementById("rtfile")){document.removeEventListener("paste",onPaste);return;}
      const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.kind==="file"&&/^image\//.test(i.type)); if(!it) return;
      e.preventDefault(); const f=it.getAsFile(); setImg(new File([f],"capture-"+Date.now()+".png",{type:f.type}));};
    document.addEventListener("paste",onPaste);
    $$("rtcopy").onclick=async()=>{try{await navigator.clipboard.writeText(asText(report()));st.textContent=`Rapport copié : colle-le dans un e-mail à ${MAIL}.`;}catch(e){st.textContent="Copie impossible : sélectionne le texte dans « Voir ce qui sera joint ».";}};
    $$("rtsend").onclick=async()=>{
      const r=report(); if(r.message.length<3){st.textContent="Écris quelques mots pour expliquer le problème.";$$("rtmsg").focus();return;}
      const b=$$("rtsend"); b.disabled=true; st.textContent="Envoi…";
      const contact=$$("rtcontact").value.trim();
      const data={_subject:`[Riftbound Entraînement] ${LABEL[r.kind]||"Retour"} : ${r.message.replace(/\s+/g," ").slice(0,60)}`,
        _template:"box",_captcha:"false",Type:LABEL[r.kind]||r.kind,Message:r.message,Contact:contact||"(non donné)",Page:r.page,"État de la partie":r.context};
      if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) data._replyto=contact;
      if(file){ sendWithImage(data,file,()=>{st.textContent="Merci ! Ton message et ton image sont partis.";b.hidden=true;$$("rtmsg").value="";clearImg();}); return; }
      try{
        const res=await fetch(SEND,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)});
        const d=await res.json().catch(()=>({}));
        if(res.ok&&String(d.success)==="true"){st.textContent="Merci ! Ton message est bien parti.";b.hidden=true;$$("rtmsg").value="";return;}
        st.innerHTML=`L'envoi n'a pas marché pour l'instant. Copie le rapport et envoie-le à <b>${MAIL}</b>.`;
      }catch(e){st.innerHTML=`Pas de connexion : copie le rapport et envoie-le plus tard à <b>${MAIL}</b>.`;}
      b.disabled=false;
    };
    setTimeout(()=>$$("rtmsg")&&$$("rtmsg").focus(),50);
  }
  // Avec une image : FormSubmit n'accepte les fichiers que par un vrai formulaire (multipart), pas par l'envoi AJAX.
  // On poste donc un formulaire caché dans un cadre invisible : le joueur reste sur la page.
  function sendWithImage(data,file,done){
    let fr=document.getElementById("rtframe");
    if(!fr){fr=document.createElement("iframe");fr.name=fr.id="rtframe";fr.hidden=true;fr.setAttribute("aria-hidden","true");document.body.appendChild(fr);}
    const f=document.createElement("form"); f.method="POST"; f.action=FORM; f.enctype="multipart/form-data"; f.target="rtframe"; f.hidden=true;
    for(const [k,v] of Object.entries(data)){const i=document.createElement("input");i.type="hidden";i.name=k;i.value=v;f.appendChild(i);}
    const fi=document.createElement("input"); fi.type="file"; fi.name="attachment";
    const dt=new DataTransfer(); dt.items.add(file); fi.files=dt.files; f.appendChild(fi);
    document.body.appendChild(f);
    fr.onload=()=>{fr.onload=null;f.remove();done();};
    f.submit();
  }
  window.openRetour=open;
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-retour]"); if(!a) return; e.preventDefault(); open(a.dataset.retour);});

  // Bouton dans la partie : en tête du journal
  function addGameBtn(){
    const h=document.querySelector("#rb-panel-log h3"); if(!h||h.querySelector(".rtbtn")) return;
    const b=document.createElement("button"); b.type="button"; b.className="rtbtn"; b.dataset.retour="bug"; b.textContent="🐞 Signaler"; b.title="Signaler un bug ou proposer une idée";
    h.appendChild(b);
  }
  VIEW.layer("render",{id:"feedback:1",order:397,file:"legacy/feedback.js",note:"bouton Signaler un bug"},_r=>function(){const r=_r.apply(this,arguments);try{addGameBtn();}catch(e){}return r;});

  const st=document.createElement("style");
  st.textContent=`
.rbretour{max-width:560px;display:flex;flex-direction:column;gap:10px}
.rbretour h3{margin:0}
.rbretour label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#a9a6b5}
.rbretour label.chk{flex-direction:row;align-items:center;gap:8px;color:var(--ink,#eee)}
.rbretour select,.rbretour textarea,.rbretour input:not([type=checkbox]){font:inherit;font-size:14px;color:var(--ink,#eee);background:#14121c;border:1px solid #3a3c50;border-radius:8px;padding:8px 10px}
.rbretour textarea{resize:vertical;min-height:90px}
.rbretour .rtimg{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#a9a6b5}
.rbretour .rtimg .hrow{align-items:center;gap:10px;flex-wrap:wrap}
.rbretour label.rtpick{display:inline-flex;flex-direction:row;cursor:pointer;color:var(--ink,#eee)}
.rbretour label.rtpick:focus-within{outline:2px solid var(--gold,#e2b75a);outline-offset:2px}
#rtprev:not([hidden]){display:flex;align-items:center;gap:10px}
#rtprev img{max-width:120px;max-height:80px;border-radius:6px;border:1px solid #3a3c50;object-fit:contain;background:#0e0d14}
.rbretour details{font-size:12.5px;color:#a9a6b5}
.rbretour pre{max-height:160px;overflow:auto;white-space:pre-wrap;font-size:11.5px;background:#0e0d14;border-radius:8px;padding:8px;margin:6px 0 0}
.rbretour .rtst{min-height:1.2em;margin:0;color:var(--gold,#e2b75a);font-size:13px}
#rb-panel-log h3{display:flex;align-items:center;justify-content:space-between;gap:6px}
.rtbtn{font:inherit;font-size:11px;letter-spacing:0;text-transform:none;background:transparent;border:1px solid #3a3c50;color:#a9a6b5;border-radius:999px;padding:2px 9px;cursor:pointer}
.rtbtn:hover,.rtbtn:focus-visible{color:var(--ink,#eee);border-color:var(--gold,#e2b75a)}
`;
  document.head.appendChild(st);
})();
