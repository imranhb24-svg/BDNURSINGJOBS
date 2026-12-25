// শুধু /jobs পেজের স্টাইল (jp- প্রিফিক্স) — হোমপেজ বা শেয়ার্ড CSS-এ কোনো পরিবর্তন নেই।
export const jpCss = `
.jp,.jp *{box-sizing:border-box}
.jp{overflow-x:clip}
.jp-hero{position:relative;isolation:isolate;overflow:hidden;color:#fff;background:linear-gradient(100deg,#6A0040 0%,#8E0058 55%,#B0006D 100%);padding:26px 0 112px;min-height:clamp(300px,64vw,430px)}
.jp-bld{position:absolute;right:0;bottom:0;width:62%;height:100%;opacity:.28;-webkit-mask-image:linear-gradient(to right,transparent,#000 40%);mask-image:linear-gradient(to right,transparent,#000 40%)}
.jp-heroimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:68% 8%}
.jp-hero picture{display:contents}
.jp-hero::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(60,0,36,.55) 0%,rgba(60,0,36,.28) 38%,rgba(60,0,36,0) 62%)}
@media (max-width:860px){.jp-heroimg{inset:auto;right:0;top:0;width:48%;height:calc(100% - 60px);object-position:62% center;-webkit-mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.35) 14%,#000 38%);mask-image:linear-gradient(to right,transparent 0,rgba(0,0,0,.35) 14%,#000 38%)}.jp-hero::after{display:none}}
.jp-hero::before{content:"";position:absolute;right:-12%;top:-30%;width:70%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.14),rgba(255,255,255,0) 68%)}
.jp-yc{position:absolute;right:2%;top:12%;z-index:1;display:flex;flex-direction:column;align-items:flex-start;transform:rotate(-9deg);font-family:"Segoe Script","Brush Script MT","Snell Roundhand","Comic Sans MS",cursive;font-style:italic;font-weight:700;font-size:clamp(15px,4.4vw,36px);line-height:1.12;text-shadow:0 2px 8px rgba(0,0,0,.25)}
.jp-yc .g{color:#FFD23F}
.jp-yc .g::after{content:"";display:block;height:3px;border-radius:3px;background:#FFD23F;margin-top:2px;transform:rotate(-4deg)}
.jp-hero .wrap{position:relative;z-index:2}
.jp-hero h1{margin:0 0 10px;font-size:clamp(26px,7vw,58px);line-height:1.18;font-weight:700;max-width:56%}
.jp-sub{display:inline-block;position:relative;margin:0;font-size:clamp(13px,3.5vw,22px);line-height:1.5;max-width:60%;padding-bottom:10px}
.jp-sub::after{content:"";position:absolute;left:6%;right:28%;bottom:0;height:3px;border-radius:3px;background:#FFD23F;transform:rotate(-1.4deg)}
.jp-panel{position:relative;z-index:2;background:#fff;border:1px solid #F0DCE8;border-radius:22px;box-shadow:0 12px 36px rgba(61,10,42,.16);padding:34px 14px 16px;margin-top:-28px}
.jp-tab{position:absolute;top:-24px;left:12px;display:inline-flex;align-items:center;gap:8px;background:linear-gradient(90deg,#B0006D,#8A0053);color:#fff;font-weight:700;font-size:clamp(17px,4.6vw,22px);padding:10px 22px;border-radius:18px 18px 4px 4px;box-shadow:0 6px 16px rgba(138,0,83,.28)}
.jp-form{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"q b" "d d";gap:12px;margin-top:6px}
.jp-q{grid-area:q;position:relative;display:flex;align-items:center}
.jp-q svg{position:absolute;left:14px;pointer-events:none}
.jp-in{width:100%;min-height:54px;border:1px solid #E0CCD8;border-radius:16px;padding:0 14px 0 44px;font:inherit;font-size:clamp(16px,4vw,19px);background:#fff;color:#2A1E27}
.jp-in:focus,.jp-sel:focus,.jp-sort select:focus{outline:2px solid #B0006D;outline-offset:1px}
.jp-go{grid-area:b;min-height:54px;padding:0 clamp(14px,4vw,28px);border:0;border-radius:16px;background:linear-gradient(90deg,#9A005F,#B0006D);color:#fff;font:inherit;font-weight:700;font-size:clamp(16px,4.2vw,20px);display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap}
.jp-go:hover{background:#8A0053}
.jp-d{grid-area:d;position:relative}
.jp-d>svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none}
.jp-sel{width:100%;min-height:54px;border:1px solid #E0CCD8;border-radius:16px;padding:0 40px 0 44px;font:inherit;font-size:clamp(16px,4vw,19px);background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%232A1E27' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 14px center;appearance:none;-webkit-appearance:none;color:#2A1E27}
.jp-types{display:flex;align-items:center;gap:8px;margin-top:12px}
.jp-tl{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:clamp(13px,3.5vw,19px);white-space:nowrap}
.jp-pills{display:flex;gap:8px;overflow-x:auto;padding:4px 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;flex:1}
.jp-pills::-webkit-scrollbar{display:none}
.jp-pill{flex:0 0 auto;min-width:46px;min-height:clamp(36px,9vw,44px);padding:0 clamp(12px,3.4vw,20px);border-radius:999px;border:1.5px solid #B0006D;background:#fff;color:#2A1E27;font:inherit;font-size:clamp(14px,3.6vw,18px);cursor:pointer;white-space:nowrap}
.jp-pill.on{background:linear-gradient(90deg,#B0006D,#8A0053);color:#fff;font-weight:700;box-shadow:0 4px 12px rgba(138,0,83,.28)}
@media (max-width:480px){.jp-types{flex-direction:column;align-items:flex-start;gap:6px}.jp-pills{width:100%;justify-content:space-between;gap:6px}.jp-pill{padding:0 clamp(8px,2.6vw,14px);font-size:clamp(13px,3.5vw,16px)}}
@media (min-width:900px){.jp-form{grid-template-columns:minmax(0,1fr) 280px auto;grid-template-areas:"q d b"}}
.jp-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:16px 0 12px;padding:8px 10px;border-radius:16px;background:linear-gradient(90deg,#F8EEF4,#FBF5F9)}
.jp-cnt{display:inline-flex;align-items:center;gap:6px;flex-wrap:nowrap;font-weight:700;font-size:clamp(12.5px,3.3vw,19px);white-space:nowrap}
.jp-cnt b{background:linear-gradient(90deg,#B0006D,#8A0053);color:#fff;border-radius:999px;padding:1px 10px}
.jp-sort{position:relative;display:inline-flex;align-items:center}
.jp-sort svg{position:absolute;left:9px;width:16px;height:16px;pointer-events:none}
.jp-sort select{min-height:38px;max-width:100%;border:1px solid #E0CCD8;border-radius:12px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%232A1E27' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 8px center;appearance:none;-webkit-appearance:none;padding:0 26px 0 32px;font:inherit;font-size:clamp(12px,3.1vw,16px);color:#2A1E27}
@media (max-width:350px){.jp-bar{flex-direction:column;align-items:stretch}.jp-sort,.jp-sort select{width:100%}}
.jp-card{position:relative;display:flex;gap:clamp(12px,3vw,20px);background:#fff;border:1px solid #EBDDE6;border-radius:18px;padding:clamp(14px,3vw,20px);margin-bottom:14px;box-shadow:0 4px 16px rgba(61,10,42,.06)}
.jp-card:hover{border-color:#D79BBD}
.jp-card .olg{flex:0 0 auto}
.jp-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.jp-new{align-self:flex-start;background:#16A34A;color:#fff;font-size:13px;font-weight:700;padding:1px 10px;border-radius:8px}
.jp-t{margin:0;font-size:clamp(20px,5.2vw,28px);line-height:1.25;font-weight:700;padding-right:44px;overflow-wrap:anywhere}
.jp-t a{color:#1F1626}
.jp-org{display:flex;align-items:flex-start;gap:6px;font-size:clamp(15px,3.8vw,18px);line-height:1.4;color:#2A1E27;overflow-wrap:anywhere}
.jp-org svg{flex:0 0 auto;margin-top:3px}
.jp-org .loc{color:#6B5863}
.jp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px 14px;flex-wrap:wrap;margin-top:6px}
.jp-dates{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;font-size:clamp(11.5px,3.05vw,16px);color:#4A3A44}
.jp-dates span{display:inline-flex;align-items:center;gap:6px}
.jp-sep{width:1px;height:20px;background:#E0CCD8}
.jp-dates span{white-space:nowrap}
@media (max-width:360px){.jp-sep{display:none}.jp-dates{flex-direction:column;align-items:flex-start;gap:4px}}
.jp-act{display:flex;align-items:center;gap:8px;margin-left:auto}
.jp-more{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 20px;border-radius:14px;background:linear-gradient(90deg,#B0006D,#8A0053);color:#fff;font-weight:700;font-size:clamp(15px,3.9vw,18px);white-space:nowrap;box-shadow:0 4px 12px rgba(138,0,83,.25)}
.jp-more:hover{background:#8A0053}
.jp-bm{position:absolute;top:12px;right:12px;width:42px;height:42px;border:0;border-radius:12px;background:transparent;color:#8A0053;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.jp-bm:hover{background:#FCEFF7}
.jp-pg{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:22px 0 8px}
.jp-pg a,.jp-pg span.dis,.jp-pg span.dot{min-width:46px;min-height:46px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font-size:17px}
.jp-pg a:hover{border-color:#B0006D}
.jp-pg a.on{background:linear-gradient(90deg,#B0006D,#8A0053);color:#fff;border-color:#B0006D;font-weight:700}
.jp-pg a.nx{color:#B0006D;font-weight:700;border-color:#E3B8D0;gap:4px}
.jp-pg span.dis{opacity:.45}.jp-pg span.dot{border:0;background:transparent;min-width:24px;padding:0}
.jp-empty{text-align:center;color:#6B5863;background:#fff;border:1px solid #EBDDE6;border-radius:18px;padding:28px 16px;line-height:1.5}
.jp-empty .big{font-size:40px;display:block}
.jp-empty a{color:#B0006D;font-weight:700}
.jp-list{padding-bottom:40px}
.jp-panel{padding:28px 12px 12px}
.jp-tab{top:-20px;font-size:clamp(15px,4vw,18px);padding:7px 18px}
.jp-form{gap:8px;margin-top:0}
.jp-in,.jp-sel{min-height:46px;border-radius:13px;font-size:clamp(15px,3.8vw,17px)}
.jp-types{margin-top:8px}
.jp-pills{padding:2px}
.jp-pill{min-height:34px;font-size:clamp(13px,3.4vw,15px)}
@media (max-width:480px){.jp-types{gap:4px}}
.jp-bar{margin:10px 0 8px;padding:6px 10px}
.jp-sort select{min-height:34px}
.jp-card{padding:clamp(10px,2.6vw,16px);margin-bottom:10px;gap:10px;border-radius:16px}
.jp-body{gap:3px}
.jp-t{font-size:clamp(17px,4.6vw,23px)}
.jp-org{font-size:clamp(14px,3.6vw,16px)}
.jp-foot{margin-top:2px}
.jp-dates{gap:4px 12px}
.jp-more{min-height:40px;padding:0 16px;font-size:clamp(14px,3.6vw,16px)}
.jp-pg{margin:14px 0 6px}
.jp-body{gap:2px}
.jp-t{line-height:1.3;padding-right:40px}
.jp-org{line-height:1.3}
.jp-org svg{margin-top:2px}
.jp-dates{line-height:1.3;gap:2px 12px}
.jp-dates span{line-height:1.3}
.jp-foot{margin-top:4px}
.jp-panel{margin-top:-10px}
`;
