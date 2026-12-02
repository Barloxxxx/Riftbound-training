// Refonte accueil (maquette Claude Design) — CSS du thème classique
(function(){
const css=`
body.athome #fxplays{display:none!important}
#home .hrelay{display:flex;align-items:center;gap:7px;margin-left:auto;font-size:13px;color:#9a97a6;white-space:nowrap}
#home .hrelay i{width:8px;height:8px;border-radius:50%;background:#6b6878}
#home .hrelay.on i{background:#4ac07a;box-shadow:0 0 8px #4ac07a}
#home .hrelay.ko i{background:#e0884a}
#home .hrelay+.hme{margin-left:12px}
#home .htoprow{display:grid;grid-template-columns:minmax(0,2.55fr) minmax(260px,1fr);gap:22px;align-items:stretch}
#home .htoprow .hhero{margin:0}
#home .hhero .hrmain{flex:1 1 320px;min-width:0}
#home .hhero .hkicker{display:block;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:10px}
#home .hhero .hrow{margin-top:20px;gap:12px}
#home .hghost{background:transparent;border:1px solid #3a3a48;color:var(--ink)}
#home .hghost:hover{border-color:#e0675a;color:#ff9a8e}
#home .hcardx.htutocard{background:#14152a;border:1px solid #2c2a4e;border-radius:18px;padding:26px 28px;justify-content:flex-start}
#home .hcardx.htutocard:hover{border-color:#8b6cf0}
#home .hcardx.htutocard .hico{background:#25203f;color:#b49cff}
#home .hcardx.htutocard b{font-family:var(--display);font-size:20px;color:var(--ink);font-weight:700;letter-spacing:.02em}
#home .hprog{display:flex;flex-direction:column;gap:9px;margin-top:auto;padding-top:18px}
#home .hprog>span{display:flex;justify-content:space-between;font-size:13px}
#home .hcardx .hprog>span b{font-family:var(--body-font)!important;font-size:13px;color:var(--ink);font-weight:700}
#home .hprog i{display:block;height:5px;border-radius:3px;background:#2a2a40;overflow:hidden}
#home .hprog em{display:block;height:100%;background:#8b6cf0;border-radius:3px;min-width:4%}
#home .hlabel+.hgrid{margin-top:0}
#home .hlabel{font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#9a97a6;margin:30px 0 12px;font-family:var(--body-font)}
#home .hgrid4{grid-template-columns:repeat(4,minmax(0,1fr))}
#home .hcardx.hnew{position:relative}
#home .hcardx .harrow{position:absolute;top:24px;right:22px;color:#77748a;font-size:17px;transition:transform .15s,color .15s}
#home .hcardx.hnew:hover .harrow{transform:translateX(3px);color:var(--gold)}
#home .hcols{display:grid;grid-template-columns:minmax(0,2.55fr) minmax(260px,1fr);gap:22px;margin-top:28px;align-items:start}
#home .hside{display:flex;flex-direction:column;gap:22px}
#home .hphead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:16px}
#home .hphead h3{margin:0!important;font-family:var(--display)!important;font-size:19px}
#home .hphead a{color:var(--gold);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
#home .hstatrow{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px}
#home .hstatrow>div{background:#1a1c2a;border-radius:10px;padding:14px 16px}
#home .hstatrow b{display:block;font-family:var(--display);font-size:24px;color:var(--ink)}
#home .hstatrow b.g{color:#4ac07a}#home .hstatrow b.o{color:var(--gold)}
#home .hstatrow span{font-size:13px;color:#9a97a6}
#home .hhtable td:first-child{white-space:nowrap}
#home .hhtable .hres{display:inline-block;border-left:3px solid currentColor;padding-left:9px;font-weight:700}
#home .hhtable tr.w .hres{color:#4ac07a}#home .hhtable tr.l .hres{color:#ef6b5e}
#home .hhtable tr td:first-child b{color:var(--ink)!important;margin-left:6px}
#home .hhtable td:nth-child(5){color:#9a97a6}
#home .hmyd{display:flex;align-items:center;gap:12px;width:100%;background:#1a1c2a;border:1px solid #262838;border-radius:12px;padding:10px 12px;margin-bottom:10px;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
#home .hmyd:hover{border-color:var(--gold)}
#home .hmydimg,#home .hfav{flex:none;width:40px;height:56px;border-radius:7px;overflow:hidden;background:repeating-linear-gradient(135deg,#2a2c3a 0 6px,#22242f 6px 12px);border-top:3px solid #e0675a}
#home .hmydimg img,#home .hfav img{width:100%;height:100%;object-fit:cover}
#home .hmydt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
#home .hmydt b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#home .hmydt>span{font-size:13px;color:#9a97a6;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
#home .hmydt .hon{color:#4ac07a}
#home .hdot{width:9px;height:9px;border-radius:2px;display:inline-block;background:#888}
#home .hdot.d-F{background:#e0544a}#home .hdot.d-M{background:#4a8fe0}#home .hdot.d-Ca{background:#4ac07a}#home .hdot.d-Ch{background:#9a5ae0}#home .hdot.d-Or{background:#e0c04a}#home .hdot.d-B{background:#e0883a}
#home .hbadge{flex:none;font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px}
#home .hbadge.ok{background:#173323;color:#5fd28d}#home .hbadge.ko{background:#3a2c12;color:#e8b04a}
#home .hfrow{display:flex;align-items:center;gap:12px;margin-bottom:12px}
#home .hfav{width:44px;height:44px;border-radius:50%;border:2px solid #3a3a48}
#home .hfav.on{border-color:#4ac07a}
#home .hinv{width:100%;margin-top:4px}
#home .hfoot{margin:36px 0 8px;font-size:13px;color:#77748a}
@media (max-width:1000px){#home .htoprow,#home .hcols{grid-template-columns:1fr}#home .hgrid4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){#home .hgrid4{grid-template-columns:1fr}#home .hrelay{display:none}#home .hstatrow b{font-size:19px}#home .hhtable td:nth-child(4),#home .hhtable th:nth-child(4){display:none}}
`;
const st=document.createElement("style");st.id="refonte-home-css";st.textContent=css;document.head.appendChild(st);
})();
