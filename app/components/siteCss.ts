export const css = `
*{box-sizing:border-box}
body{margin:0}
a{color:inherit;text-decoration:none}
.site{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;line-height:1.5;background:#FBF7FA;color:#2A1E27;min-height:100vh;overflow-x:clip;text-rendering:optimizeLegibility;font-kerning:normal;font-feature-settings:'kern' 1,'liga' 1;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
.site :is(h1,h2,h3,h4):where(:not(.mq-card *)){font-weight:700;line-height:1.2}
.site :is(h1,h2):where(:not(.mq-card *)){font-weight:700}
.hl,.jt,.nct,.xcard h3,.sh h2,.jsec h2,.scard h3,.prose h2,.pagehead h1,.xph,.xcv .big,.xsvc h3,.xf .t{font-weight:700;line-height:1.25}
.wrap{width:100%;max-width:none;margin:0 auto;padding:0 clamp(12px,2.2vw,32px)}
.xtop{background:#4A0029;color:#fff;font-size:14px}
.xtopin{display:flex;align-items:center;justify-content:space-between;min-height:42px;gap:12px}
.xann{display:flex;align-items:center;gap:8px;font-weight:500}
.xtr{display:flex;align-items:center;gap:14px}
.xtl{display:none;gap:12px;align-items:center}
.xtl i{width:1px;height:14px;background:rgba(255,255,255,.4)}
@media (min-width:760px){.xtl{display:inline-flex}}
.xtl a:hover{text-decoration:underline}
.xsoc{display:inline-flex;gap:8px}
.xsb{width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;background:rgba(255,255,255,.14);transition:background .2s}
.xsb.big{width:38px;height:38px}
.xsb:hover{background:rgba(255,255,255,.28)}
@media (max-width:520px){.xtr .xsoc{display:none}.xann{font-size:13px}}
.xhdr{position:sticky;top:0;z-index:50;background:#fff;box-shadow:0 2px 14px rgba(61,10,42,.09)}
.xbar{display:flex;align-items:center;justify-content:space-between;height:76px;gap:12px}
.xlogo{display:flex;flex-direction:column;gap:3px;flex:0 0 auto}
.xlogo img{height:clamp(30px,9vw,44px);width:auto;display:block}
.xlogo small{display:block;width:74%;margin-left:26%;margin-top:-2px;font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;font-size:11.5px;font-weight:700;font-style:italic;color:#222;letter-spacing:.35px;line-height:1.15;white-space:nowrap;text-align:center}
@media (max-width:520px){.xlogo small{font-size:10px;letter-spacing:.6px}}
@media (max-width:399px){.xlogo small{display:none}}
.xnav{display:flex;align-items:center;gap:2px;font-size:16px;font-weight:500}
.xnav>a,.xdd>a{padding:9px 13px;border-radius:999px;display:inline-flex;align-items:center;gap:5px}
.xnav a:hover{background:#FBE4F1}
.xnav a.on{background:#B0006D;color:#fff;font-weight:600}
.xdd{position:relative}
.xdm{display:none;position:absolute;top:100%;left:0;min-width:190px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;box-shadow:0 14px 30px rgba(61,10,42,.15);padding:8px;z-index:60}
.xdd:hover .xdm,.xdd:focus-within .xdm{display:block}
.xdm a{display:block;padding:10px 14px;border-radius:10px;font-size:15px;white-space:nowrap}
.xsrch{width:44px;height:44px;border-radius:50%;background:#FBE4F1;color:#8A0053;display:inline-flex;align-items:center;justify-content:center}
.xburger{display:none;width:44px;height:44px;border:1px solid #EBDDE6;border-radius:12px;background:#fff;align-items:center;justify-content:center;cursor:pointer}
.xmnav{display:none;position:absolute;left:0;right:0;top:76px;background:#fff;border-top:1px solid #F1E6ED;padding:6px clamp(12px,2.2vw,32px) 12px;box-shadow:0 14px 24px rgba(61,10,42,.12);max-height:75vh;overflow:auto}
.xmnav a{display:block;padding:13px 0;border-bottom:1px solid #F1E6ED;font-size:18px;font-weight:500}
.xmnav a.sub{padding:9px 0 9px 18px;font-size:16px;color:#5B4A55}
.xmnav a.on{color:#B0006D;font-weight:700}
@media (max-width:1100px){.xnav{display:none}.xburger{display:flex}.xmnav.open{display:block}}
.xhero picture{display:contents}
.xhero{position:relative;isolation:isolate;overflow:hidden;color:#fff;padding:32px 0 68px;background:linear-gradient(90deg,#4C0231 0%,#58023A 55%,#5E0238 100%)}
.xheroimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:68% 8%}
.xhero::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(60,0,36,.55) 0%,rgba(60,0,36,.28) 38%,rgba(60,0,36,0) 62%)}
.xhero>.wrap{position:relative;z-index:2}
.xhgrid{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:24px;align-items:center;min-height:300px}
.xpill{display:inline-block;padding:7px 18px;border:1px solid rgba(255,255,255,.45);border-radius:999px;background:rgba(255,255,255,.08);font-size:15px;margin-bottom:12px}
.xhero h1{margin:0 0 8px;font-size:clamp(34px,4.2vw,56px);line-height:1.15;font-weight:700}
.gold{color:#FFC21A;display:block}
.xsub{font-size:19px;margin:0 0 16px;color:#fff;line-height:1.45}
.xhs{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:7px 8px 7px 14px;max-width:540px;border:3px solid rgba(255,255,255,.55);background-clip:padding-box;box-shadow:0 10px 28px rgba(0,0,0,.28);color:#8A7783}
.xhs input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:16px;padding:0 6px;color:#2A1E27;min-height:44px}
.xhs button{border:0;border-radius:10px;background:#B0006D;color:#fff;font:inherit;font-size:17px;font-weight:700;padding:0 26px;cursor:pointer;min-height:44px}
@media (max-width:860px){
.xhero{padding:16px 16px 40px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr);column-gap:6px;align-items:start}
.xhgrid,.xhgrid>div:first-child{display:contents}
.xhgrid>div:last-child{display:none}
.xpill{grid-column:1;justify-self:start;font-size:12.5px;padding:5px 12px;margin-bottom:8px;line-height:1.4}
.xhero h1{grid-column:1;font-size:clamp(21px,5.8vw,34px);line-height:1.22;margin:0 0 6px}
.xsub{grid-column:1;font-size:clamp(12.5px,3.4vw,16px);margin:0 0 12px;line-height:1.45}
.xheroimg{position:absolute;inset:auto;right:0;top:0;width:48%;height:calc(100% - 40px);max-height:none;aspect-ratio:auto;object-fit:cover;object-position:62% center;-webkit-mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.35) 14%,#000 38%);mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.35) 14%,#000 38%)}
.xhero::before{background:none}
.xhs{grid-column:1/-1;max-width:none;margin-top:6px;position:relative;z-index:2}
}
.mcqbar{position:relative;z-index:3;margin:-22px auto 0;max-width:760px;display:grid;grid-template-columns:1.15fr 1fr 1.15fr;padding:8px 2px;background:#fce4f2;border:1px solid #f6c3e3;border-radius:18px;box-shadow:0 8px 20px rgba(76,2,49,.2)}
.mcqbar>*{display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;color:#3a1030;text-decoration:none}
.mcqbar>*+*{border-left:1px solid #eaa8d0}
.mcqbar i{flex:none;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#B0006D;color:#fff;font-style:normal;font-weight:800;font-size:16px}
.mcqbar span{font-size:clamp(10px,2.8vw,13px);line-height:1.3;white-space:nowrap}
.mcqbar b{display:block;color:#B0006D;font-size:clamp(13px,3.9vw,18px)}
.mcqbar a:active,.mcqbar a:hover{background:#f9d0e9;border-radius:12px}
@media (min-width:761px){.mcqbar{padding:12px 8px}.mcqbar>*{gap:12px}.mcqbar i{width:42px;height:42px;font-size:21px}.mcqbar span{font-size:14px}.mcqbar b{font-size:22px}}
.xfeat{position:relative;margin-top:-44px;display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.xf{background:#fff;border-radius:14px;padding:12px 8px 11px;display:flex;flex-direction:column;align-items:center;gap:0;text-align:center;box-shadow:0 4px 14px rgba(61,10,42,.10);transition:transform .2s}
@media (hover:hover){.xf:hover{transform:translateY(-2px)}}
.xf .ic{width:48px;height:48px;border-radius:50%;background:#FBE4F1;color:#B0006D;display:flex;align-items:center;justify-content:center;margin-bottom:6px}
.xf .ic svg{width:25px;height:25px}
.xf .t{font-size:clamp(17px,1.75vw,21px);font-weight:700;line-height:1.3;color:#2A1E27;text-wrap:balance}
.xf .d{font-size:clamp(12.5px,1.15vw,14px);color:#6B5863;line-height:1.35;min-height:2.7em;margin:2px 0 8px;text-wrap:balance}
.xf .go{width:24px;height:24px;border-radius:50%;background:#F9D7EA;color:#B0006D;display:flex;align-items:center;justify-content:center;margin-top:auto}
@media (min-width:761px) and (max-width:1100px){
.xf .d{min-height:2.7em}
}
@media (max-width:760px){
.xfeat{margin-top:-28px;grid-template-columns:repeat(3,1fr);gap:6px}
.xf{padding:10px 4px 9px}
.xf .ic{width:42px;height:42px;margin-bottom:4px}
.xf .ic svg{width:22px;height:22px}
.xf .t{font-size:16px;line-height:1.2}
.xf .d{font-size:12.5px;min-height:2.7em;line-height:1.35;margin:2px 0 7px}
.xf .go{width:22px;height:22px;margin-top:auto}
}
.xg2{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:900px){.xg2{grid-template-columns:1fr}}
.xph{background:linear-gradient(90deg,#A60063,#C1117A);color:#fff;padding:12px 18px;border-radius:16px 16px 0 0;display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:700;font-size:clamp(21px,2.4vw,25px)}
.xph a{font-size:14px;font-weight:500;white-space:nowrap}
.xpb{background:#fff;border:1px solid #EBDDE6;border-top:0;border-radius:0 0 16px 16px;padding:14px 16px 18px}
.xdl{background:#FDE7F2;color:#B0004F;border:1px solid #F6C3DC;border-radius:12px;padding:6px 14px;text-align:center;font-size:13px;line-height:1.45}
.xmore{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 26px;border-radius:999px;background:#8E0058;color:#fff;font-weight:700}
.xcard{background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:16px 18px}
.xcard h3{margin:0 0 6px;font-size:clamp(21px,2.2vw,24px);font-weight:700;display:flex;align-items:center;gap:8px;color:#8A0053;justify-content:space-between}
.xcard h3 a{font-size:13px;font-weight:500}
.xli{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #F5ECF1;line-height:1.5}
.xli:last-child{border-bottom:0}
.xli i{flex:0 0 8px;height:8px;border-radius:50%;background:#B0006D;margin-top:9px}
.xcv{border-radius:16px;padding:20px;color:#fff;background:linear-gradient(120deg,#5E0038,#B0006D);display:flex;gap:14px;align-items:center}
.xcv .big{font-size:21px;font-weight:700;line-height:1.35}
.xgold{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 18px;border-radius:999px;background:#FFC21A;color:#4A0029;font-weight:700;font-size:15px}
.xstats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.xstc{background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:16px 10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;box-shadow:0 4px 14px rgba(61,10,42,.07)}
.xstc .ic{width:46px;height:46px;border-radius:50%;background:#FBE4F1;color:#B0006D;display:flex;align-items:center;justify-content:center}
.xstc b{font-size:28px;color:#8A0053;line-height:1.2}
.xstc span:last-child{font-size:15px;color:#4B3A45}
@media (max-width:560px){.xstats{gap:8px}.xstc{padding:12px 4px}.xstc b{font-size:22px}.xstc span:last-child{font-size:12.5px}.xstc .ic{width:38px;height:38px}}
.xnews{display:flex;flex-direction:column;gap:8px;align-items:stretch;width:100%;min-width:0}
.xnews .ph{flex:none;width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;object-fit:cover;background:linear-gradient(120deg,#6A0043,#B0006D);display:flex;align-items:center;justify-content:center}

.xsvc{position:relative;overflow:hidden;background:linear-gradient(180deg,#FDE9F4,#F9D4E8);border:1px solid #F3C4DD;border-radius:16px;padding:20px}
.xsvc h3{margin:0 0 8px;font-size:22px;color:#6A0043}
.xchk{display:flex;gap:10px;align-items:flex-start;padding:7px 0}
.xchl{color:inherit;text-decoration:none;align-items:center;border-radius:10px;padding:8px 6px;margin:0 -6px}
.xchl:hover{background:rgba(176,0,109,.09)}
.xchl .xar{margin-left:auto;color:#B0006D;display:inline-flex;flex:0 0 auto}
.xchk .ck{flex:0 0 22px;height:22px;border-radius:50%;background:#B0006D;color:#fff;display:flex;align-items:center;justify-content:center;margin-top:2px}
.xfoot{background:linear-gradient(180deg,#7E0049,#4C0230);color:#fff;padding:22px 0 0;margin-top:24px}
.xfgrid{display:grid;grid-template-columns:1.4fr 1fr 1.2fr;gap:20px 28px;align-items:start}
@media (max-width:900px){.xfgrid{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.xfgrid{grid-template-columns:1fr}}
.xfbot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 10px;margin-top:18px;padding-top:12px;padding-bottom:14px;border-top:1px solid rgba(255,255,255,.18);color:#EBC3D9;font-size:14px}
.xfl{display:flex;flex-wrap:wrap;gap:4px 16px}
.fl a{display:flex;gap:8px;align-items:center}
.fl.xcol{gap:8px}
.xci{display:flex;gap:8px;align-items:flex-start;line-height:1.45;overflow-wrap:anywhere;word-break:break-word}
.xci svg{flex:0 0 18px;margin-top:2px}
.xcol .xsoc{margin-top:2px}

.fl{display:flex;flex-direction:column;gap:8px;color:#F3D9E8;line-height:1.45}
.xfoot .xfgrid p{margin:8px 0 0!important;line-height:1.5!important;font-size:15.5px!important}
.fh{font-weight:700;color:#fff;font-size:18px;line-height:1.25;margin-bottom:2px}
.ad{min-height:90px;border:1.5px dashed #D9B8CB;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;color:#6B5863;font-size:14px;text-align:center;padding:8px}
.job{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:16px 18px;margin-bottom:12px}
.job:hover{border-color:#B0006D}
.lg{flex:0 0 52px;height:52px;border-radius:14px;background:#B0006D;color:#fff;font-weight:700;font-size:22px;display:flex;align-items:center;justify-content:center}
.olg{display:inline-flex;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(135deg,#B0006D,#7E0049);flex:0 0 52px}
.olg.has{background:#fff;border:1px solid #EBDDE6}
.olg img{width:100%;height:100%;object-fit:contain;padding:4px;display:block}
.jm{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.jt{font-size:clamp(19px,2vw,22px);font-weight:700;line-height:1.25}
.jo{font-size:15px;color:#4B3A45;font-weight:700;line-height:1.35}
.jo .jd{font-weight:500;color:#6B5863}
.jr{display:flex;flex-direction:column;align-items:flex-end;gap:6px}
@media (max-width:700px){.jr{display:none!important}}
.tg{font-size:13px;font-weight:600;padding:3px 12px;border-radius:999px;background:#FBE4F1;color:#8A0053}
.dl{font-size:13px;color:#8A4B00}
.panel{background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:18px}
.rw{display:flex;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid #F1E6ED}
.rw:last-child{border-bottom:0}
.mu{color:#6B5863;font-size:14px;white-space:nowrap}
.sh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px}
.sh h2{margin:0;font-size:clamp(24px,3vw,32px);font-weight:700;line-height:1.2}
.sh a{color:#B0006D;font-weight:600}
.pagehead{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(115deg,#45002A,#8E0058 62%,#B0006D);color:#fff;padding:10px 0 36px;min-height:124px;box-sizing:border-box}
.pagehead::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(115deg,transparent 54%,rgba(255,255,255,.09) 54%,rgba(255,255,255,.03) 78%,transparent 78%)}
.pagehead .wrap{position:relative;z-index:1}
.ph-photo{position:absolute;top:0;right:0;bottom:0;width:48%;z-index:0;pointer-events:none;-webkit-mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.4) 22%,#000 55%);mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.4) 22%,#000 55%)}
.ph-photo img{width:100%;height:100%;object-fit:cover;display:block}
.ph-txt{max-width:100%}
.pagehead.hp .ph-txt{max-width:62%}
.pagehead h1{margin:0;font-size:clamp(23px,5.4vw,34px);line-height:1.2}
.ph-intro{margin:3px 0 0;color:#F8DCEB;font-size:clamp(13.5px,3.5vw,16px);line-height:1.4;max-width:640px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.ph-line{display:block;width:40px;height:3px;border-radius:3px;background:#FFC2E2;margin-top:7px}
.crumb{font-size:13px;color:#F0C8DD;margin-bottom:3px;line-height:1.3}
.crumb a{color:#fff;font-weight:600}
@media (min-width:861px){.pagehead{padding:16px 0 42px;min-height:152px}.pagehead.hp .ph-txt{max-width:56%}}
.filters{display:flex;flex-wrap:wrap;gap:10px;background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:12px;margin-top:-36px;position:relative;box-shadow:0 10px 30px rgba(61,10,42,.12)}
.fi{flex:1 1 180px;min-height:48px;border:1px solid #E0CCD8;border-radius:10px;padding:0 14px;font:inherit;font-size:16px;background:#fff;color:#2A1E27;min-width:0}
.fi:focus{outline:2px solid #B0006D;outline-offset:1px}
.pill{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid #E0CCD8;background:#fff;font:inherit;font-size:15px;cursor:pointer;color:#2A1E27}
.pill.on{background:#B0006D;border-color:#B0006D;color:#fff}
.cgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
.scard{background:#fff;border:1px solid #EBDDE6;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.scard h3{margin:0;font-size:21px;color:#B0006D}
.scard p{margin:0;color:#5B4A55;line-height:1.5}
.price{font-weight:700;font-size:18px}
.btnp{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 28px;background:#B0006D;color:#fff;border-radius:12px;font-weight:700;font-size:17px}
.btnp:hover{background:#8A0053}
.btno{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 28px;border:1.5px solid #B0006D;color:#B0006D;border-radius:12px;font-weight:700;font-size:17px;background:#fff}
.prose h2{font-size:22px;margin:16px 0 6px}
.prose p,.prose li{line-height:1.6;color:#3D2E38;font-size:17px;margin:0 0 6px}
.step{display:flex;gap:14px;align-items:flex-start;margin-bottom:16px}
.num{flex:0 0 40px;height:40px;border-radius:50%;background:#B0006D;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}
.soon{display:inline-block;font-size:13px;padding:3px 10px;border-radius:999px;background:#F3EDF1;color:#6B5863}

.cpt{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#2A1E27;color:#fff;padding:10px 20px;border-radius:999px;z-index:9999;font-weight:600;font-size:15px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.ncards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px}
.nc{background:#fff;border:1px solid #EBDDE6;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.nc:hover{border-color:#B0006D}
.ncl{display:flex;flex-direction:column;flex:1;color:inherit}
.ncl>img,.ncph{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#F3EDF1}
.ncph{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#B0006D,#480078)}
.ncb{display:flex;flex-direction:column;gap:4px;padding:10px 12px}
.nct{font-weight:700;font-size:clamp(19px,1.8vw,22px);line-height:1.25;color:#2A1E27}
.ncs{font-size:14.5px;line-height:1.5;color:#4B3A45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ncf{padding:0 12px 8px;display:flex;justify-content:flex-end}
.jpanel{padding:16px 20px 18px}
@media (max-width:560px){.jpanel{padding:14px 14px 16px}}
.jg{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-bottom:8px}
.jb{display:flex;gap:10px;align-items:center;background:#FDF4F9;border:1px solid #F1DCE9;border-radius:12px;padding:8px 12px;min-width:0}
.jb .ji{flex:0 0 32px;height:32px;border-radius:9px;background:#fff;border:1px solid #F1DCE9;display:flex;align-items:center;justify-content:center}
.jb small{display:block;font-size:12.5px;color:#6B5863;line-height:1.3}
.jb b{display:block;font-size:16px;line-height:1.3;color:#2A1E27;overflow-wrap:anywhere}
.jb.vac{background:linear-gradient(135deg,#B00070,#480078);border-color:transparent}
.jb.vac .ji{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.3)}
.jb.vac small{color:#F6D7EA}.jb.vac b{color:#fff;font-size:20px}
.jb.dead{background:#FEE2E2;border-color:#FCA5A5}
.jb.dead b{color:#DC2626}
.jb.dead .ji{border-color:#FCA5A5}
.jsec{border-top:1px solid #F1E6ED;padding-top:10px;margin-top:10px}
.jsec h2{margin:0 0 6px;font-size:20px;color:#8A0053;display:flex;align-items:center;gap:8px;font-weight:700;line-height:1.25}
.jsec p{margin:0;white-space:pre-wrap;line-height:1.6;font-size:17px;color:#3D2E38}
.shrow{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.jhead{display:inline-flex;align-items:center;gap:10px;min-width:0;font-size:17px;line-height:1.3;color:#2A1E27}
.shbar{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.shl{font-size:13px;font-weight:600;color:#6B5863;margin-right:2px}
.shb{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:0;padding:0;cursor:pointer;color:#fff;transition:transform .15s,filter .15s}
.shb:hover{transform:translateY(-1px);filter:brightness(1.08)}
.shb.fb{background:#1877F2}.shb.wa{background:#25D366}.shb.ms{background:linear-gradient(135deg,#00B2FF,#006AFF)}.shb.xx{background:#111}
.shb.cp{background:#fff;color:#B0006D;border:1.5px solid #E0CCD8;width:32px;height:32px}
.shb.cp:hover{border-color:#B0006D;background:#FDF4F9}
.shc{position:relative;display:inline-flex}
.shb.ci{background:transparent;color:#B0006D;width:36px;height:36px}
.shb.ci:hover{background:#FBE4F1;transform:none;filter:none}
.shpop{position:absolute;right:0;bottom:calc(100% + 6px);display:flex;gap:6px;background:#fff;border:1px solid #EBDDE6;border-radius:999px;padding:6px 8px;box-shadow:0 10px 26px rgba(61,10,42,.18);z-index:40}
.shpop .shb{width:32px;height:32px}
.gs-ov{position:fixed;inset:0;z-index:9990;background:rgba(42,10,30,.55);display:flex;align-items:flex-start;justify-content:center;padding:72px 14px 14px;overflow:auto}
.gs-box{width:100%;max-width:640px;background:#fff;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden}
.gs-in{display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid #F1E6ED}
.gs-in input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:17px;min-height:56px;color:#2A1E27;background:transparent}
.gs-x{border:0;background:#F3EDF1;color:#5B4A55;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:13px}
.gs-hint{margin:0;padding:18px 16px;color:#6B5863;font-size:15px;line-height:1.5}
.gs-res{max-height:min(70vh,560px);overflow:auto;padding:4px 0 6px}
.gs-grp{padding:6px 0}
.gs-gh{display:flex;align-items:center;gap:8px;padding:6px 16px;font-size:14px;color:#8A0053;background:#FDF4F9}
.gs-gh span{margin-left:auto;font-size:12.5px;color:#6B5863}
.gs-it{display:flex;flex-direction:column;gap:1px;padding:8px 16px;line-height:1.3}
.gs-it:hover{background:#FDF4F9}
.gs-t{font-size:15.5px;color:#2A1E27;font-weight:700;line-height:1.3}
.gs-s{font-size:13px;color:#6B5863}
.gs-all{display:block;text-align:center;padding:12px;font-weight:700;color:#B0006D;border-top:1px solid #F1E6ED}
.gs-dd{position:absolute;left:0;right:0;top:calc(100% + 6px);background:#fff;color:#2A1E27;border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.32);z-index:30;overflow:hidden;text-align:left}
.gs-page-in{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px}
.gs-page-in .fi{flex:1 1 240px}
.gs-pg{margin-top:18px}
.gs-pgh{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #B0006D;padding-bottom:4px;margin-bottom:2px}
.gs-pgh h2{margin:0;font-size:20px;color:#8A0053;line-height:1.25}
.gs-pgh h2 span{font-size:14px;color:#6B5863;font-weight:500}
.gs-pgh a{font-size:14px;color:#B0006D;font-weight:600}
.gs-pi{display:flex;flex-direction:column;gap:1px;padding:9px 0;border-bottom:1px solid #F1E6ED;line-height:1.3}
.gs-pi small{color:#6B5863;font-size:13px}
.font-bold{font-weight:700}
.adz{position:relative;width:100%;max-width:970px;margin:0 auto;text-align:center}
.adz-l{display:block;text-align:right;font-size:11px;line-height:1;color:#8A7783;margin:0 2px 4px;letter-spacing:.02em}
.adz-a{display:block;border-radius:12px;overflow:hidden;line-height:0;background:#F6F1F5}
.adz-p{display:block}
.adz img{width:100%;height:auto;display:block;animation:adzf .5s ease}
@keyframes adzf{from{opacity:.15}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.adz img{animation:none}}
.adz-d{display:flex;justify-content:center;gap:5px;margin-top:6px}
.adz-d i{width:6px;height:6px;border-radius:50%;background:#E0CCD8}
.adz-d i.on{background:#B0006D}

.xnews img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;max-width:100%;display:block}
.xnews>span{display:block;width:100%;min-width:0}
.xnews .xd{display:block;font-size:13px;color:#6B5863;margin:2px 0}
.xnews .xs{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:15px;line-height:1.55;color:#4B3A45}
.nc,.ncl,.ncb{min-width:0}
.ncb{width:100%}
html,body{max-width:100%;overflow-x:clip}
.site img{max-width:100%}
.xnews .hl{font-size:clamp(20px,2.2vw,26px);font-weight:700}
.xli .hl,.rw .hl{font-weight:700}
.scard h3.mqx-sub{margin:0;font-size:clamp(22px,2.6vw,27px);font-weight:700;line-height:1.2;color:#B00070}
.scard p.mqx-title{margin:0;font-size:17px;font-weight:600;line-height:1.35;color:#2A1E27}
.scard .mqx-series{font-size:12.5px;font-weight:500;line-height:1.3;color:#6B5863}
.prose h1{font-size:clamp(26px,3.4vw,36px);font-weight:700;margin:0 0 6px}
.prose h2{font-size:clamp(22px,2.6vw,28px);font-weight:700;margin:16px 0 6px}

.mq-root .mq-card{line-height:1.5}
.mq-root .mq-card,.mq-root .mq-card *{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif}
.ncl,.ncb,.nct{background:#fff}
.nct{color:#2A1E27}
.ncph{background:#F3EDF1;color:#B0006D}
.xwa{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:40;width:48px;height:48px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.xwa svg{width:28px;height:28px}
@media (min-width:861px){.xwa{width:52px;height:52px;right:22px;bottom:22px}.xwa svg{width:30px;height:30px}}
@media (hover:hover){.xwa:hover{filter:brightness(.95)}}
.xwa:focus-visible{outline:3px solid #B0006D;outline-offset:2px}
.xcr{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
@media (max-width:860px){.xcr{grid-template-columns:1fr}}
.xcr a{display:block;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:16px;box-shadow:0 4px 14px rgba(61,10,42,.06)}
.xcr b{display:block;font-size:19px;color:#8A0053;margin-bottom:4px}
.xcr span{color:#6B5863;font-size:15px;line-height:1.5}

.panel{box-shadow:0 8px 24px rgba(61,10,42,.07)}
.lbp{padding:14px}
.lb-search{display:flex;align-items:center;gap:10px;min-height:50px;border:1.5px solid #E0CCD8;border-radius:14px;padding:0 14px;margin-bottom:12px;background:#fff}
.lb-search:focus-within{border-color:#B0006D}
.lb-search input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:16px;background:transparent;color:#2A1E27}
.lc{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:4px 8px 4px 4px;margin-bottom:10px;transition:border-color .15s,box-shadow .15s}
.lc-a{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:8px;color:inherit}
.lc-ic{flex:0 0 46px;height:46px;border-radius:12px;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.lc-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.lc-t .hl{font-size:clamp(17px,4.4vw,20px);line-height:1.3;color:#2A1E27;overflow-wrap:anywhere}
.lc-m{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lc-go{flex:0 0 34px;height:34px;border-radius:50%;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
@media (hover:hover){.lc:hover{border-color:#B0006D;box-shadow:0 6px 16px rgba(138,0,83,.12)}.nc{transition:box-shadow .15s,transform .15s}.nc:hover{box-shadow:0 8px 20px rgba(138,0,83,.14);transform:translateY(-2px)}}
.xcr a{display:flex;align-items:center;gap:14px}
.xcr .ci{flex:0 0 54px;height:54px;border-radius:14px;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.xcr .cb{flex:1;min-width:0}
.xcr .cg{flex:0 0 34px;height:34px;border-radius:50%;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
@media (hover:hover){.xcr a:hover{border-color:#B0006D;box-shadow:0 8px 20px rgba(138,0,83,.14)}}
.xcta{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;padding:16px 18px;border-radius:16px;background:linear-gradient(100deg,#8A0053,#B0006D);color:#fff}
.xcta b{font-size:clamp(18px,4.6vw,22px)}
.xcta a{display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:999px;background:#fff;color:#8A0053;font-weight:700}
.ncards .nc:first-child{grid-column:1/-1}
@media (min-width:700px){.ncards .nc:first-child .ncl{flex-direction:row}.ncards .nc:first-child .ncl>img,.ncards .nc:first-child .ncph{width:48%;aspect-ratio:16/10}.ncards .nc:first-child .ncb{justify-content:center;padding:18px 22px}.ncards .nc:first-child .nct{font-size:clamp(22px,2.4vw,28px)}.ncards .nc:first-child .ncs{-webkit-line-clamp:4}}
.mq-root .mq-chips{gap:8px}
.mq-root .mq-chip{min-height:44px;padding:0 18px;font-size:15px;box-shadow:0 2px 6px rgba(61,10,42,.05)}
.mq-root .scard,.scard{border-radius:16px;box-shadow:0 6px 18px rgba(61,10,42,.07)}
.xsoonbox{text-align:center;padding:30px 20px}
.xsoonbox .big{width:72px;height:72px;margin:0 auto 12px;border-radius:50%;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.prose a{color:#B0006D}
.xcr{gap:8px}
.xcr a{gap:12px;padding:10px 12px;border-radius:14px;border:1px solid #F0D5E5;background:linear-gradient(180deg,#fff,#FFF8FC);box-shadow:0 3px 10px rgba(138,0,83,.07);position:relative;overflow:hidden}
.xcr a::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,#D63A97,#8A0053)}
.xcr .ci{flex:0 0 46px;height:46px;border-radius:13px;background:linear-gradient(145deg,#FFE3F1,#F9C3DE);box-shadow:inset 0 0 0 1px rgba(176,0,109,.12)}
.xcr .ci svg{width:25px;height:25px}
.xcr b{font-size:clamp(16.5px,4.4vw,19px);margin-bottom:1px;line-height:1.3}
.xcr span{font-size:clamp(13px,3.5vw,14.5px);line-height:1.4}
.xcr .cg{flex:0 0 30px;height:30px;background:linear-gradient(145deg,#C2007A,#8A0053)}
.xcr .cg svg{width:15px;height:15px;stroke:#fff}
.xcta{margin-top:10px;padding:11px 14px;border-radius:14px;box-shadow:0 6px 16px rgba(138,0,83,.2)}
.xcta b{font-size:clamp(16px,4.2vw,19px)}
.xcta a{min-height:38px;padding:0 18px;font-size:15px}
.lbp{padding:10px}
.lc{margin-bottom:8px;border-radius:13px;padding:2px 6px 2px 2px}
.lc-a{padding:6px;gap:10px}
.lc-ic{flex:0 0 40px;height:40px;border-radius:11px}
.lc-t{gap:3px}
.lc-t .hl{font-size:clamp(16px,4.2vw,18px);line-height:1.3}
.lc-go{flex:0 0 30px;height:30px}
.lb-search{min-height:44px;margin-bottom:10px}

/* ---- কমপ্যাক্ট স্পেসিং (৪/৬/৮/১০/১২ স্কেল) ---- */
.pagehead:not(:has(.ph-intro)){min-height:0}
.xcta{flex-wrap:nowrap;gap:10px;padding:10px 12px;margin-top:8px}
.xcta b{flex:1;min-width:0;line-height:1.3}
.xcta a{flex:0 0 auto;min-height:36px;padding:0 14px;font-size:14px}
.jpanel{padding:12px 12px 14px}
.shrow{gap:6px 8px;margin-bottom:6px}
.jg{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:4px}
.jg .jb:first-child,.jg .jb.dead,.jg .jb.vac{grid-column:1/-1}
.jb{padding:6px 10px;gap:8px;border-radius:11px}
.jb .ji{flex:0 0 28px;height:28px;border-radius:8px}
.jb small{font-size:12px;line-height:1.2}
.jb b{font-size:15px;line-height:1.25}
.jb.vac b{font-size:17px}
@media (min-width:700px){.jg{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.jg .jb:first-child,.jg .jb.dead,.jg .jb.vac{grid-column:auto}}
.jsec{padding-top:8px;margin-top:8px}
.jsec h2{font-size:18px;margin-bottom:4px}
.jsec p{line-height:1.6;font-size:16px}
.ncards{gap:10px}
.ncb{padding:8px 12px 4px;gap:3px}
.nct{font-size:clamp(17px,4.4vw,21px)}
.ncs{font-size:14px;line-height:1.45}
.ncf{padding:0 12px 6px}
.mq-root .mq-chips{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;margin:0 0 8px;padding:6px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.mq-root .mq-chips::-webkit-scrollbar{display:none}
.mq-root .mq-chip{flex:0 0 auto;min-height:34px;padding:0 14px;font-size:14px;white-space:nowrap;box-shadow:none}
@media (min-width:700px){.mq-root .mq-chips{flex-wrap:wrap;overflow:visible}}
.mq-root .cgrid{gap:10px}
.mq-root .scard{padding:12px 14px;gap:4px}
.mq-root .scard p{line-height:1.4}
.mq-root .scard p.mqx-title{font-size:16px;line-height:1.3}
.mq-root .scard h3.mqx-sub{font-size:clamp(19px,5vw,23px)}
.mq-root .scard .mq-btn{min-height:40px;font-size:15px}

/* ---- রেফারেন্স স্ক্রিনশট অনুযায়ী ---- */
.ph-row{display:flex;align-items:center;gap:12px}
.ph-ic{flex:0 0 auto;opacity:.95}
.ph-photo{width:56%}
.ph-photo img{object-position:center right}
.pagehead.hp .ph-txt{max-width:58%}
.pagehead.light{background:linear-gradient(100deg,#FCE6F2 0,#F8CFE5 55%,#F4B3D6 100%);color:#3A0A28;min-height:124px}
.pagehead.light::before{display:none}
.pagehead.light .ph-photo{width:62%;-webkit-mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.5) 14%,#000 38%);mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.5) 14%,#000 38%)}
.pagehead.light .ph-txt{border-left:4px solid #8A0053;padding-left:12px;max-width:52%}
.pagehead.light h1{color:#2A1020}
.pagehead.light .ph-intro{color:#3A1A2E}
.pagehead.light .ph-line{display:none}
.pagehead.light{padding-bottom:20px;border-radius:0 0 18px 18px}
.crumbpill{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:8px 12px;border-radius:12px;background:#FBE4F1;color:#8A0053;font-weight:600;font-size:15px}
.crumbpill a{display:flex}
.emp{text-align:center;background:#fff;border:1px solid #F0D5E5;border-radius:18px;padding:18px 14px;box-shadow:0 4px 14px rgba(138,0,83,.07);margin-bottom:12px}
.emp .big{width:76px;height:76px;margin:0 auto 8px;border-radius:50%;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.emp h2{margin:0 0 4px;font-size:clamp(20px,5.4vw,26px)}
.emp p{margin:0;color:#4B3A45}
.sech{display:flex;align-items:center;gap:8px;margin:14px 0 8px;font-size:clamp(19px,5vw,23px);color:#8A0053}
.lc-ic{background:linear-gradient(145deg,#C2007A,#8A0053)}
.lc-ic svg{stroke:#fff}
.lc-m .mu{display:inline-flex;align-items:center;gap:6px}
.nct{color:#B0006D}
.ncf{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 12px 10px}
.ncf .nd{display:inline-flex;align-items:center;gap:6px;color:#6B5863;font-size:13.5px}
.ncf .nb{margin-left:auto;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:12px;background:linear-gradient(135deg,#C2007A,#8A0053);color:#fff;font-weight:700;font-size:15px}
.crs{display:flex;gap:12px;background:#fff;border:1px solid #F0D5E5;border-radius:16px;padding:10px;margin-bottom:10px;box-shadow:0 3px 10px rgba(138,0,83,.07);flex-wrap:wrap}
.crs .ci{flex:0 0 104px;width:104px;height:104px;border-radius:12px;overflow:hidden;background:#F3EDF1}
.crs .ci img,.crs .ci span{width:100%;height:100%;object-fit:cover;display:flex}
.crs .cb{flex:1;min-width:140px}
.crs b{display:block;font-size:clamp(17px,4.6vw,20px);line-height:1.3;color:#2A1E27}
.crs p{margin:3px 0 0;color:#4B3A45;font-size:14.5px;line-height:1.45}
.crs .cbtn{flex:1 1 100%;display:flex;justify-content:center;align-items:center;gap:6px;min-height:42px;border-radius:999px;background:linear-gradient(135deg,#C2007A,#8A0053);color:#fff;font-weight:700}
.mq-root .scard{display:flex;flex-direction:row;gap:12px;align-items:flex-start}
.mq-root .scard .mqx-tile{flex:0 0 58px;height:58px;border-radius:14px;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.mq-root .scard .mqx-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.mq-root .mqx-meta{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:14.5px;color:#4B3A45;line-height:1.4}
.mq-root .mqx-meta span{display:inline-flex;align-items:center;gap:6px}
.mq-root .mq-chip{display:inline-flex;align-items:center;gap:6px}
.pagehead.light h1{font-size:clamp(30px,8.4vw,42px);line-height:1.15}
.pagehead.light .ph-intro{-webkit-line-clamp:2;font-size:clamp(14px,3.8vw,17px)}
.pagehead.light{min-height:140px}
@media (min-width:861px){.pagehead.light{min-height:160px}}
.pagehead.center{min-height:112px;padding-top:14px}
.pagehead.center .ph-txt{max-width:100%;text-align:center}
.pagehead.center h1{display:flex;align-items:center;justify-content:center;gap:12px;font-size:clamp(26px,7.4vw,42px)}
.pagehead.center h1::before,.pagehead.center h1::after{content:"";flex:1;max-width:70px;height:1px;background:rgba(255,255,255,.4)}
.pagehead.center .ph-intro{margin-left:auto;margin-right:auto;-webkit-line-clamp:2;font-size:clamp(14px,3.8vw,18px);color:#fff}
.pagehead.center .ph-line{display:none}

/* ---- নতুন ফুটার ---- */
.xfoot2{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#6B003E 0,#58012F 70%,#4A0229 100%);color:#fff;padding:14px 0 0;margin-top:22px}
.xfoot2::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 70% 60px at 88% 0,rgba(224,24,154,.55),transparent 70%),radial-gradient(ellipse 120% 90px at 100% 10%,rgba(190,0,120,.35),transparent 65%)}
.xf2-logo{display:block;height:44px;width:auto;max-width:100%}
.xf2-rule{display:block;height:2px;border-radius:2px;background:linear-gradient(90deg,#FF4DB0,#D3178C);margin:6px 0 8px}
.xf2-about{margin:0;color:#fff;font-size:clamp(13px,3.7vw,16px);line-height:1.45}
.xf2-hr{border:0;border-top:1px solid rgba(255,77,176,.5);margin:10px 0}
.xf2-h{margin:0 0 8px;padding-left:10px;border-left:5px solid #FF4DB0;font-size:clamp(18px,5vw,22px);line-height:1.2;color:#fff}
.xf2-links{display:flex;align-items:center;overflow-x:auto;scrollbar-width:none;padding:2px 0}
.xf2-links::-webkit-scrollbar{display:none}
.xf2-links a{flex:0 0 auto;padding:0 clamp(7px,2.5vw,14px);font-size:clamp(13px,3.6vw,17px);line-height:1.2;color:#fff;border-left:1px solid rgba(255,255,255,.75)}
.xf2-links a:first-child{border-left:0;padding-left:4px}
.xf2-more{flex:0 0 auto;margin-left:auto;padding:0 4px 0 10px;font-size:24px;line-height:1;color:#fff}
.xf2-contact{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px}
.xf2-ci{display:flex;flex-direction:column;gap:7px;font-size:clamp(12.5px,3.6vw,15.5px)}
.xf2-ci a,.xf2-ci>span{display:flex;align-items:center;gap:10px;color:#fff;line-height:1.3;overflow-wrap:anywhere}
.xf2-ci svg{flex:0 0 20px}
.xf2-soc{align-self:stretch;display:flex;align-items:center;padding-left:14px;border-left:1px solid rgba(255,77,176,.55)}
.xfoot2 .xsoc{display:flex;gap:10px;flex-wrap:nowrap}
.xfoot2 .xsb,.xfoot2 .xsb.big{width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#E0189A,#B0006D);color:#fff;display:inline-flex;align-items:center;justify-content:center;border:0;box-shadow:0 2px 8px rgba(0,0,0,.25)}
.xf2-legal{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:8px 0}
.xf2-legal::-webkit-scrollbar{display:none}
.xf2-legal a{flex:0 0 auto;padding:0 clamp(4px,1.6vw,12px);font-size:clamp(10.5px,2.95vw,14px);line-height:1.2;color:#fff;border-left:1px solid rgba(255,255,255,.65);white-space:nowrap}
.xf2-legal a:first-child{border-left:0}

.xf2-copy{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:2px 0 14px;font-size:clamp(12.5px,3.6vw,15px);color:#fff}
.xf2-by{padding-left:14px;border-left:1px solid #FF4DB0}
.xf2-by b{color:#FF3FA8;font-weight:700}
@media (min-width:861px){.xf2-logo{height:52px}.xf2-contact{max-width:640px}.xf2-legal{justify-content:flex-start;gap:4px}.xf2-links a{font-size:17px}}

/* ---- নিউজ আর্টিকেল পেজ ---- */
.art{padding-top:14px;padding-bottom:6px;max-width:860px}
.artcrumb{display:flex;align-items:center;gap:8px;font-size:clamp(16px,4.2vw,18px);line-height:1.3;color:#2A1E27;margin:0 0 6px}
.artcrumb a{color:#2A1E27}
.artcrumb a.cur{color:#B0006D;font-weight:600}
.artcrumb span{font-size:15px;color:#2A1E27}
.arth{margin:0 0 10px;font-size:clamp(30px,8.2vw,46px);font-weight:700;line-height:1.28;color:#14080F;text-wrap:balance}
.artmeta{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;margin:0 0 12px;font-size:clamp(15px,4vw,17px);color:#3D2E38;line-height:1.4}
.artmeta i{width:1px;height:16px;background:#C9B3C0}
.shround{display:flex;align-items:center;gap:10px;margin:0 0 14px}
.shround .shb{width:42px;height:42px}
.shround .shb.tw{background:#1DA1F2}
.shround .shb.li{background:#0A66C2}
.artfig{position:relative;margin:0 0 14px;border-radius:18px;overflow:hidden;background:#F3EDF1;box-shadow:0 8px 24px rgba(61,10,42,.12)}
.artfig .artimg{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}
.artfig figcaption{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 12px 28px;background:linear-gradient(180deg,rgba(12,6,16,.8),rgba(12,6,16,.94));color:#fff;font-weight:700;font-size:clamp(16px,4.3vw,22px);line-height:1.35}
.artfig figcaption::before{content:"";position:absolute;left:14px;top:10px;bottom:10px;width:4px;border-radius:2px;background:#B0006D}
.artdate{margin:0 0 6px;font-size:clamp(16px,4.2vw,19px);color:#2A1E27}
.artbody p{margin:0 0 14px;font-size:clamp(17px,4.5vw,20px);line-height:1.85;color:#2A1E27;text-align:justify;text-justify:inter-character;overflow-wrap:anywhere;hyphens:auto}
.artbody .btno{margin:4px 0 8px}
@media (min-width:861px){.art{padding-top:22px}.artfig .artimg{aspect-ratio:16/9}}

/* ---- ক্যারিয়ার পেজ: কার্ড ও CTA (গ্লোবাল ডিজাইনের সাথে একই স্কেল) ---- */
.xcr{gap:10px}
.xcr a{align-items:center;gap:12px;padding:12px 12px 12px 16px;border-radius:14px}
.xcr .ci{flex:0 0 50px;height:50px;border-radius:13px}
.xcr .cb{display:flex;flex-direction:column;gap:2px;justify-content:center}
.xcr b{margin:0;font-size:clamp(17px,4.6vw,20px);line-height:1.3;color:#8A0053}
.xcr .cb>span{font-size:clamp(13.5px,3.6vw,15px);line-height:1.45;color:#5B4A55}
.xcr .cg{flex:0 0 32px;height:32px;align-self:center}
.xcta{flex-wrap:wrap;gap:10px 14px;margin-top:12px;padding:14px 16px;border-radius:16px;box-shadow:0 6px 16px rgba(138,0,83,.2)}
.xcta b{flex:1 1 240px;font-size:clamp(18px,4.8vw,22px);line-height:1.35}
.xcta a{flex:0 0 auto;gap:8px;justify-content:center;min-height:44px;padding:0 20px;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.12)}
@media (max-width:520px){.xcta a{flex:1 1 100%}}

/* ---- সাবটাইটেল: "..." ছাড়াই পুরো লেখা দেখাবে ---- */
.ph-intro,.pagehead.light .ph-intro,.pagehead.center .ph-intro{display:block;-webkit-line-clamp:unset;line-clamp:unset;overflow:visible;text-overflow:clip}

/* ---- ফ্লোটিং বাটন: WhatsApp একটু উপরে, নিচে হোম ---- */
.xwa{bottom:max(68px,calc(env(safe-area-inset-bottom) + 58px))}
.xhm{position:fixed;right:max(17px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:40;width:42px;height:42px;border-radius:50%;background:#B0006D;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.xhm svg{width:22px;height:22px}
.xhm:focus-visible{outline:3px solid #25D366;outline-offset:2px}
@media (hover:hover){.xhm:hover{filter:brightness(1.08)}}
@media (min-width:861px){.xwa{bottom:78px}.xhm{width:46px;height:46px;right:25px;bottom:22px}.xhm svg{width:24px;height:24px}}

/* ---- ফুটারের কপিরাইট ও Designed by: একটু ছোট ---- */
.xf2-copy{font-size:clamp(11px,3vw,13px);padding-bottom:12px}
.wrap.adwrap:empty{display:none}
.crx{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.crx-card{display:flex;align-items:flex-start;gap:12px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:12px;box-shadow:0 4px 14px rgba(61,10,42,.07)}
.crx-tile{flex:0 0 44px;height:44px;border-radius:12px;background:#FBE4F1;display:flex;align-items:center;justify-content:center}
.crx-tile svg{width:23px;height:23px}
.crx-main{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.crx-main b{font-size:18px;line-height:1.3;color:#B00070}
.crx-d{font-size:13.5px;line-height:1.45;color:#5B4A55}
.crx-btn{display:inline-flex;align-items:center;min-height:32px;padding:0 16px;margin-top:6px;border-radius:8px;background:#B0006D;color:#fff;font-size:13.5px;font-weight:700}
.rs{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:14px;margin:0 0 10px;color:#2A1E27}
.rs>b{font-size:18px;color:#B00070}
.rs select,.rs input{width:100%;min-width:0;min-height:44px;padding:0 12px;border:1.5px solid #E0CCD8;border-radius:10px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.rs-row{display:flex;gap:8px}
.rs-row button{flex:0 0 auto;min-height:44px;padding:0 20px;border:0;border-radius:10px;background:#B0006D;color:#fff;font:inherit;font-weight:700}
.rs-card{display:flex;flex-direction:column;gap:4px;border:1.5px solid #E0CCD8;border-radius:14px;padding:14px;overflow-wrap:anywhere}
.rs-card.ok{border-color:#1F8A4C;background:#F2FBF6}
.rs-card.ok strong{color:#14663A}
.rs-t{font-size:14px;color:#6B5863}
.rs-roll{font-size:22px;font-weight:700}
.rs-card a{color:#B0006D;font-weight:700;margin-top:4px}
.chipbar{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:6px;margin:0 0 8px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;position:relative;z-index:2}
.chipbar::-webkit-scrollbar{display:none}
.chipbar button{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid #E0CCD8;background:#fff;color:#4B3A45;font:inherit;font-size:14px;font-weight:600;white-space:nowrap;cursor:pointer}
.chipbar button[aria-pressed="true"]{background:#B0006D;border-color:#B0006D;color:#fff}
.chipbar svg{flex:0 0 auto}
.dl-on,.dl-on *{color:#C62828!important}
.dl-off,.dl-off *{color:#7A7078!important}
.crx-card{position:relative}
.crx-act{display:flex;align-items:center;gap:12px;margin-top:6px}
.crx-act .crx-btn{margin-top:0}
.crx-act .crx-btn::after{content:"";position:absolute;inset:0}
.crx-act .shc{z-index:2}
.crx-card:has(.shpop){z-index:5}
.xoj{display:flex;flex-direction:column;gap:2px;padding:10px 0;border-top:1px solid #F0E3EA;overflow-wrap:anywhere}
.xoj b{font-size:16px;line-height:1.35;color:#2A1E27}
.xoj span{font-size:13.5px;color:#5B4A55}
.xg2{align-items:stretch}
.hm-col{display:flex;flex-direction:column;gap:16px;min-width:0}
.hm-col>:last-child{flex:1}
.hm-jobs{gap:0}
.hm-jobs .xpb{display:flex;flex-direction:column}
.hm-first>:first-child{flex:1}
.hm-first>:last-child{flex:0 0 auto}
.xg2 .xnews .ph,.xg2 .xnews img{aspect-ratio:2/1}
.hm-promo{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px;padding:22px 18px;border-radius:16px;color:#fff;background:radial-gradient(circle at 85% 10%,rgba(255,255,255,.18),transparent 45%),linear-gradient(145deg,#3D0026,#8A0053 60%,#B0006D)}
.hm-promo b{font-size:22px}
.hm-promo p{margin:0;font-size:14px;opacity:.9}
.hm-ic{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);color:#FFC93C}
.xstats{gap:0;border-radius:16px;overflow:hidden;background:linear-gradient(100deg,#4A002D,#8A0053 55%,#B0006D);box-shadow:0 8px 22px rgba(61,10,42,.16)}
.xstats .xstc{flex-direction:row;justify-content:center;flex-wrap:wrap;gap:4px 10px;padding:14px 6px;background:transparent;border:0;border-radius:0;box-shadow:none}
.xstats .xstc+.xstc{border-left:1px solid rgba(255,255,255,.18)}
.xstats .xstc .ic{width:36px;height:36px;background:rgba(255,255,255,.14);color:#fff}
.xstats .xstc b{color:#FFC93C;font-size:24px}
.xstats .xstc span:last-child{color:#fff;font-size:14px}
/* ছোট ও পরিপাটি হোমপেজ */
.xfeat .xf{padding:8px 4px;border-radius:12px}
.xfeat .xf .ic{width:34px;height:34px;margin-bottom:3px}
.xfeat .xf .ic svg{width:18px;height:18px}
.xfeat .xf .t{font-size:14.5px}
.xfeat .xf .d{font-size:11.5px;margin:1px 0 0;min-height:2.6em}
.xfeat .xf .go{display:none}
.xph{padding:8px 14px;font-size:17px}
.xpb{padding:8px 10px 12px}
.xpb .xmore{min-height:34px;padding:0 18px;font-size:14px}
.xg2{gap:10px}
.hm-col{gap:10px}
.hm-jobs{gap:0}
.xcard{padding:10px 14px}
.xcard h3{font-size:17px}
.xcv{padding:12px 14px}
.xcv .big{font-size:17px}
.xcv .xgold,.hm-promo .xgold{min-height:32px;font-size:13.5px;padding:0 14px}
.xg2 .xnews .ph,.xg2 .xnews img{aspect-ratio:5/2}
.xnews .hl{font-size:17px}
.xnews .xs{-webkit-line-clamp:2;font-size:13.5px}
.xsvc{padding:12px 14px}
.xsvc h3{font-size:17px;margin-bottom:2px}
.xsvc a{padding-top:4px;padding-bottom:4px;min-height:0;font-size:14px}
.hm-promo{gap:4px;padding:12px}
.hm-promo b{font-size:17px}
.hm-promo p{font-size:12.5px}
.hm-ic{width:34px;height:34px}
.hm-ic svg{width:18px;height:18px}
.xstats .xstc .ic svg{width:17px;height:17px}
.xstats .xstc{padding:8px 6px;gap:2px 8px}
.xstats .xstc .ic{width:30px;height:30px}
.xstats .xstc b{font-size:19px}
.xstats .xstc span:last-child{font-size:12.5px}
@media (min-width:861px){
.xhero{padding:20px 0 48px}
.xhero h1{font-size:clamp(28px,3.2vw,42px)}
.xfeat{margin-top:-28px}
}
/* বক্স টেনে বড় করা হয় না, তাই ভেতরে ফাঁকা থাকে না */
.hm-jobs .xpb{display:flex;flex-direction:row;flex-wrap:wrap;gap:8px}
.hm-jobs .xpb>*{flex:1 1 420px;min-width:0}
.hm-jobs .xpb>*{margin:0!important}
.hm-jobs .xpb>div:last-child{flex-basis:100%;padding-top:0!important}
.site{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column}
.site>*{flex-shrink:0}
.site>footer{margin-top:auto}
/* দুই কলামের পরিপাটি হোমপেজ */
.hm-row{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.hm-col>:last-child{flex:1}
.hm-jobs .xpb{flex:1}
.hm-jobs .xpb>*{flex-basis:100%}
.hm-jobs .xpb>div:last-child{margin-top:auto!important}
.hm-side>:first-child{flex:1}
.hm-side>:last-child{flex:0 0 auto}
.hm-news>.xcard{display:flex;flex-direction:column}
.hm-news>.xcard>div:last-child{flex:1;display:flex;flex-direction:column}
@media (min-width:760px){
.hm-row{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}
.hm-row.one{grid-template-columns:minmax(0,1fr)}
.hm-news .xnews{flex:1;display:flex;flex-direction:column}
.hm-news .xnews>.ph{flex:1 1 200px;height:200px;min-height:0;width:100%;aspect-ratio:auto!important;object-fit:cover}
}
.xph,.xpb,.xcard,.xsvc,.xcv,.hm-promo,.xstats{border-radius:14px}
.xph{border-radius:14px 14px 0 0}
.xpb{border-radius:0 0 14px 14px}
.site a.btnp,.site a.btnp:hover{color:#fff}
@media (min-width:760px){
.xhero{padding:14px 0 40px}
}
/* হিরো স্লাইডার: ৪টি স্লাইড, প্রতিটি ৫ সেকেন্ড */
.hs-text{display:grid;min-width:0}
.hs-slide{grid-area:1/1;display:flex;flex-direction:column;align-items:flex-start;opacity:0;animation:hsText 20s infinite both}
.hs-h{margin:0 0 8px;font-size:clamp(28px,3.2vw,42px);line-height:1.18;font-weight:700}
.hs-img{opacity:0;animation:hsImg 20s infinite both}
@keyframes hsText{0%{opacity:0;transform:translateY(14px)}5%,24%{opacity:1;transform:none}28%,100%{opacity:0;transform:translateY(-8px)}}
@keyframes hsImg{0%{opacity:0}5%,25%{opacity:1}30%,100%{opacity:0}}
@media (max-width:860px){
.hs-text{grid-column:1}
.hs-h{font-size:clamp(21px,5.8vw,34px);line-height:1.22;margin:0 0 6px}
}
@media (prefers-reduced-motion:reduce){
.hs-slide,.hs-img{animation:none}
.hs-slide:first-child,.xhero picture:first-of-type .hs-img{opacity:1}
}
.hs-slide{justify-content:flex-start}
.hs-h .gold{display:block}
@media (max-width:860px){
.xhero{grid-template-columns:minmax(0,1.2fr) minmax(0,.6fr);padding-bottom:30px}
.hs-h{font-size:clamp(19px,5.4vw,32px);line-height:1.3;text-wrap:balance}
.hs-slide .xsub{font-size:clamp(12.5px,3.4vw,16px);margin-bottom:6px;text-wrap:balance}
}
.art .shbar{margin-top:-6px;margin-bottom:16px}
/* মোবাইল হিরো: লেখার লাইনের দূরত্ব কম, সার্চ বক্সের নিচে একটু ফাঁকা */
@media (max-width:860px){
.xhero{padding-bottom:44px}
.hs-slide .xpill{margin-bottom:4px}
.hs-h{line-height:1.14;margin-bottom:2px}
.hs-slide .xsub{line-height:1.35;margin-bottom:4px}
}
.mc-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,440px),1fr));gap:10px}
.mc{display:flex;gap:12px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(61,10,42,.08)}
.mc-img{position:relative;flex:0 0 34%;max-width:170px;min-height:112px;border-radius:10px;overflow:hidden}
.mc-img>img,.mc-img>.ncph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc-pop{position:absolute;top:0;right:0;padding:2px 8px;border-radius:0 0 0 10px;background:#B0006D;color:#fff;font-size:11px;font-weight:700}
.mc-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.mc-t{font-size:16px;font-weight:700;line-height:1.35;color:#2A0A1D;overflow-wrap:anywhere}
.mc-badges{display:flex;flex-wrap:wrap;gap:4px}
.mc-badges span{font-size:11.5px;font-weight:600;padding:1px 9px;border-radius:999px;background:#FBE0F0;color:#8A0053}
.mc-main p{margin:0;font-size:13px;line-height:1.45;color:#4B3A45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mc-act{display:flex;align-items:center;gap:8px;margin-top:auto}
.mc-btn{flex:1;display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:999px;background:#B0006D;color:#fff!important;font-size:14px;font-weight:700}
.mc:has(.shpop){position:relative;z-index:5}
.mc-end{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin:10px 0 14px;padding:16px;border-radius:14px;color:#fff;font-weight:700;font-size:15px;background:linear-gradient(100deg,#5A0036,#B0006D)}
.mc-end a{padding:7px 18px;border-radius:999px;border:1.5px solid rgba(255,255,255,.8);color:#fff;font-size:14px}
.hm-nw{display:flex;gap:10px;align-items:center;padding:10px 0 0;margin-top:10px;border-top:1px solid #EBDDE6}
.hm-th{position:relative;flex:0 0 92px;height:64px;border-radius:8px;overflow:hidden}
.hm-th>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hm-nw>span:last-child{display:flex;flex-direction:column;gap:2px;min-width:0}
.hm-nw b{font-size:14.5px;line-height:1.4;color:#2A1E27}
.hm-nw small{font-size:12px;color:#6B5863}
/* স্ক্রিনশটের ডিজাইন: ব্যাজ ও ব্যানারে আইকন */
.mc-img>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc-img.logo{background:#fff;border:1px solid #EBDDE6}
.mc-img.logo>img{object-fit:contain;padding:8px}
.mc-head{display:flex;gap:6px;align-items:flex-start;justify-content:space-between}
.mc .mc-head .jp-bm{position:static;width:auto;height:auto;margin:0}
.mc-head button{flex:0 0 auto;background:none;border:0;padding:0;color:#B0006D;cursor:pointer}
.mc-head button svg{width:22px;height:22px}
button.mc-btn{border:0;font-family:inherit;cursor:pointer}
.mc-badges span{display:inline-flex;align-items:center;gap:4px}
.mc-badges span::before{content:"";width:11px;height:11px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 2h10l5 5v15H5zM8 12v2h8v-2zm0 4v2h8v-2z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 2h10l5 5v15H5zM8 12v2h8v-2zm0 4v2h8v-2z'/%3E%3C/svg%3E") center/contain no-repeat}
.mc-end>span{display:flex;align-items:center;gap:12px}
.mc-end>span::before{content:"";flex:0 0 36px;height:36px;background:#fff;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z'/%3E%3C/svg%3E") center/contain no-repeat}
.cv{display:flex;flex-direction:column;gap:10px;max-width:760px;margin:0 auto;padding-bottom:14px}
.cv-card{display:flex;flex-direction:column;gap:10px;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:14px;box-shadow:0 6px 18px rgba(61,10,42,.08)}
.cv-card h2{margin:0;font-size:18px;color:#8A0053}
.cv-card ul{margin:0;padding-left:20px;line-height:1.8;list-style:disc}
.cv-cover{width:100%;max-height:320px;object-fit:cover;border-radius:10px}
.cv-sum{margin:0;line-height:1.6;color:#4B3A45}
.cv .mc-btn{flex:none;min-height:46px;font-size:16px}
.cv-ok{color:#14663A}
.cv-bar{height:8px;border-radius:99px;background:#FBE0F0;overflow:hidden}
.cv-bar i{display:block;height:100%;background:#B0006D;transition:width .3s}
.cv-lesson{border:1px solid #EBDDE6;border-radius:12px}
.cv-lesson>button{display:flex;align-items:center;gap:10px;width:100%;padding:11px;background:none;border:0;font:inherit;font-weight:700;text-align:left;color:#2A0A1D;cursor:pointer}
.cv-lesson>button i{flex:0 0 28px;height:28px;border-radius:50%;background:#FBE0F0;color:#8A0053;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px}
.cv-lesson>button span{flex:1;min-width:0}
.cv-lesson>button em{font-style:normal}
.cv-lesson>div{padding:0 12px 12px}
.cv-text{overflow-wrap:anywhere;line-height:1.75}
.cv-text p{margin:0;min-height:.8em}
.cv-text iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin:6px 0}
.cv-done{margin-top:10px;padding:8px 16px;border-radius:999px;border:1.5px solid #B0006D;background:#fff;color:#B0006D;font:inherit;font-weight:700;cursor:pointer}

.bnv,.bnv-more,.bnv-shade{display:none}
@media (max-width:860px){
.site{padding-bottom:calc(62px + env(safe-area-inset-bottom,0px))}
.bnv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:fixed;left:0;right:0;bottom:0;z-index:60;background:#FCE4F1;border-top:1px solid #F3C6E0;border-radius:16px 16px 0 0;box-shadow:0 -4px 16px rgba(61,10,42,.1);padding:4px 2px env(safe-area-inset-bottom,0px)}
.bnv a,.bnv button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;border:0;background:transparent;font:inherit;font-size:12px;font-weight:700;line-height:1.3;color:#6B5863;text-decoration:none;white-space:nowrap;cursor:pointer;padding:0;border-radius:12px}
.bnv svg{width:22px;height:22px}
.bnv-more svg{width:20px;height:20px;flex:0 0 20px}
.bnv .on{color:#B0006D;background:#fff;box-shadow:0 1px 6px rgba(138,0,83,.14)}
.bnv a,.bnv button,.bnv-more a{touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,background-color .2s ease,color .2s ease}
.bnv a:active,.bnv button:active,.bnv-more a:active{transform:scale(.93)}
.bnv-more{animation:bnvUp .18s ease-out}
@keyframes bnvUp{from{transform:translateY(12px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.bnv a,.bnv button,.bnv-more a{transition:none}.bnv-more{animation:none}}
.bnv-shade{display:block;position:fixed;inset:0;z-index:55;background:rgba(42,30,39,.35)}
.bnv-more{display:grid;grid-template-columns:1fr 1fr;gap:8px;position:fixed;left:10px;right:10px;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:60;background:#fff;border-radius:16px;padding:12px;box-shadow:0 8px 28px rgba(61,10,42,.25)}
.bnv-more a{min-height:52px;display:flex;align-items:center;justify-content:flex-start;gap:8px;padding:6px 10px;border:1px solid #EBDDE6;border-radius:12px;color:#8A0053;font-weight:700;font-size:14px;text-decoration:none}
a.xhm.xhm{display:none}
a.xwa.xwa{bottom:calc(74px + env(safe-area-inset-bottom,0px))}
}
`;
