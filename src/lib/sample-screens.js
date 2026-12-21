/* ==========================================================================
   Sample app screens — CSS core
   Everything is divs, gradients, clip-paths and conic-gradients.
   No images, no network, no downloaded fonts.
   ========================================================================== */

const CSS = `
.scr,.scr *,.scr *::before,.scr *::after{box-sizing:border-box;margin:0;padding:0}

.scr{position:relative;width:390px;height:844px;overflow:hidden;display:flex;flex-direction:column;
  background:var(--bg);color:var(--fg);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  font-size:14px;line-height:1.32;letter-spacing:-.012em;font-variant-numeric:tabular-nums;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.scr *{font-family:inherit;box-sizing:border-box}
.body{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.body>*:not(.tabbar){flex:0 1 auto;min-height:0;overflow:hidden}
.pad{padding-left:18px;padding-right:18px}
.row{display:flex;align-items:center;gap:10px}
.col{display:flex;flex-direction:column}
.sp{flex:1;min-width:0}
.mut{color:var(--muted)}
.t10{font-size:10px;line-height:1.25}
.t11{font-size:11px;line-height:1.25}
.t12{font-size:12px;line-height:1.3}
.t13{font-size:13px;line-height:1.3}
.t15{font-size:15px;line-height:1.3}
.t17{font-size:17px;line-height:1.24}
.w5{font-weight:500}.w6{font-weight:600}.w7{font-weight:700}
.up{text-transform:uppercase;letter-spacing:.09em}
.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ac{color:var(--accent)}
.dim{opacity:.55}

/* ---------- status bar / home indicator ---------- */
.sb{flex:0 0 auto;height:46px;padding:0 26px 0 32px;display:flex;align-items:center;justify-content:space-between;
  font-size:14px;font-weight:600;letter-spacing:0}
.sb-ic{display:flex;align-items:center;gap:5px}
.s-sig{display:flex;align-items:flex-end;gap:1.5px;height:10px}
.s-sig b{width:3px;background:currentColor;border-radius:1px;display:block}
.s-sig b:nth-child(1){height:4px}.s-sig b:nth-child(2){height:6px}
.s-sig b:nth-child(3){height:8px}.s-sig b:nth-child(4){height:10px}
.s-wifi{width:15px;height:11px;position:relative;overflow:hidden}
.s-wifi::before{content:"";position:absolute;left:0;top:1px;width:15px;height:15px;border-radius:50%;
  border:2px solid currentColor;clip-path:polygon(0 0,100% 0,100% 46%,0 46%)}
.s-wifi::after{content:"";position:absolute;left:5.5px;top:6px;width:4px;height:4px;border-radius:50%;background:currentColor}
.s-bat{width:23px;height:11.5px;border:1.5px solid currentColor;border-radius:3.5px;position:relative;opacity:.92}
.s-bat u{position:absolute;left:1.5px;top:1.5px;bottom:1.5px;width:68%;background:currentColor;border-radius:1.5px}
.s-bat::after{content:"";position:absolute;right:-3.5px;top:3.5px;width:2px;height:4.5px;background:currentColor;border-radius:0 2px 2px 0}
.home{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex;align-items:center;justify-content:center;z-index:9;pointer-events:none}
.home i{width:134px;height:5px;border-radius:99px;background:currentColor;opacity:.85}

/* ---------- headers ---------- */
.hd{display:flex;align-items:center;gap:10px;padding:2px 18px 12px}
.hd h1{font-size:26px;font-weight:700;letter-spacing:-.035em;line-height:1.1}
.hd .sub{font-size:12px;color:var(--muted);margin-top:3px}
.iconbtn{width:34px;height:34px;border-radius:50%;background:var(--soft);display:grid;place-items:center;flex:0 0 auto;color:var(--fg)}
.iconbtn.plain{background:none}
.badge{position:absolute;top:4px;right:4px;min-width:15px;height:15px;border-radius:99px;background:var(--accent);
  color:#fff;font-size:9px;font-weight:700;display:grid;place-items:center;padding:0 3px}

/* ---------- type ---------- */
.big{font-size:38px;font-weight:700;letter-spacing:-.045em;line-height:1.02}
.mid{font-size:26px;font-weight:700;letter-spacing:-.035em;line-height:1.06}
.sec{display:flex;align-items:baseline;gap:8px;padding:14px 0 8px}
.sec h2{font-size:15px;font-weight:650;letter-spacing:-.02em}
.sec a{font-size:12px;font-weight:600;color:var(--accent);margin-left:auto}

/* ---------- surfaces ---------- */
.card{background:var(--card);border-radius:18px;border:1px solid var(--line)}
.soft{background:var(--soft);border-radius:14px}
.hair{height:1px;background:var(--line)}
.shadow{box-shadow:0 8px 24px -12px rgba(9,14,20,.28),0 2px 6px -3px rgba(9,14,20,.14)}

/* ---------- list rows ---------- */
.li{display:flex;align-items:center;gap:12px;padding:10px 0;min-height:56px}
.li .ttl{font-size:14px;font-weight:600;letter-spacing:-.015em}
.li .sub{font-size:11.5px;color:var(--muted);margin-top:2px}
.li .val{font-size:14px;font-weight:600;text-align:right;white-space:nowrap}
.li .val small{display:block;font-size:10.5px;font-weight:500;color:var(--muted);margin-top:2px}
.li+.li{border-top:1px solid var(--line)}

/* ---------- avatars ---------- */
.av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:0 0 auto;
  font-size:13px;font-weight:650;color:#fff;letter-spacing:0;background:#5B6570;overflow:hidden}
.av.sq{border-radius:13px}
.av.sm{width:28px;height:28px;font-size:10.5px}
.av.lg{width:52px;height:52px;font-size:16px}
.av.xs{width:22px;height:22px;font-size:9px}
.stack{display:flex}
.stack .av{border:2px solid var(--bg);margin-left:-9px}
.stack .av:first-child{margin-left:0}

/* ---------- pills / chips ---------- */
.pill{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:99px;
  background:var(--soft);color:var(--fg2);font-size:11.5px;font-weight:600;white-space:nowrap}
.pill.on{background:var(--fg);color:var(--bg)}
.pill.ac{background:var(--accent-soft);color:var(--accent)}
.chips{display:flex;gap:8px;overflow:hidden}
.chips.wrap{flex-wrap:wrap}

/* ---------- buttons ---------- */
.btn{height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;gap:8px;
  font-size:15px;font-weight:650;background:var(--fg);color:var(--bg);letter-spacing:-.02em}
.btn.ac{background:var(--accent);color:#fff}
.btn.ghost{background:var(--soft);color:var(--fg)}
.btn.sm{height:38px;border-radius:12px;font-size:13px;padding:0 16px}

/* ---------- search ---------- */
.search{display:flex;align-items:center;gap:8px;height:38px;padding:0 12px;border-radius:12px;
  background:var(--soft);color:var(--muted);font-size:13px}
.search .ic{width:16px;height:16px;opacity:.7}

/* ---------- segmented ---------- */
.seg{display:flex;background:var(--soft);border-radius:11px;padding:3px;gap:2px}
.seg span{flex:1;text-align:center;font-size:12px;font-weight:600;padding:6px 0;border-radius:9px;color:var(--muted)}
.seg span.on{background:var(--card);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.14)}

/* ---------- progress / charts ---------- */
.bar{height:6px;border-radius:99px;background:var(--soft);overflow:hidden}
.bar i{display:block;height:100%;border-radius:99px;background:var(--accent)}
.bar.thin{height:4px}
.bars{display:flex;align-items:flex-end;gap:5px;height:64px}
.bars i{flex:1;background:var(--soft);border-radius:3px;display:block;min-height:3px}
.bars i.on{background:var(--accent)}
.area{position:relative;overflow:hidden}
.area i{position:absolute;inset:0;display:block}
.gl{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.gl u{height:1px;background:var(--line);opacity:.8;display:block}
.donut{position:relative;border-radius:50%;
  background:conic-gradient(var(--c1) 0 var(--p1),var(--c2) var(--p1) var(--p2),var(--c3) var(--p2) var(--p3),var(--c4) var(--p3) 100%)}
.donut::after{content:"";position:absolute;inset:26%;border-radius:50%;background:var(--card)}
.donut .in{position:absolute;inset:0;display:grid;place-items:center;z-index:2;text-align:center}
.ring{position:relative;border-radius:50%;background:conic-gradient(var(--accent) 0 var(--p),var(--soft) var(--p) 100%)}
.ring::after{content:"";position:absolute;inset:8px;border-radius:50%;background:var(--bg)}
.ring .in{position:absolute;inset:0;display:grid;place-items:center;z-index:2}
.lg{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--muted)}
.dot{width:8px;height:8px;border-radius:3px;flex:0 0 auto}

/* ---------- photo blocks (stand in for photography) ---------- */
.ph{position:relative;overflow:hidden;border-radius:14px;background:#C9C3B8}
.ph::before{content:"";position:absolute;inset:-20%;pointer-events:none;
  background:radial-gradient(60% 55% at 28% 18%,rgba(255,255,255,.42),rgba(255,255,255,0) 70%),
             radial-gradient(55% 55% at 82% 88%,rgba(0,0,0,.34),rgba(0,0,0,0) 72%),
             linear-gradient(118deg,rgba(255,255,255,.16),rgba(255,255,255,0) 42%,rgba(0,0,0,.2))}
.ph>b{position:absolute;border-radius:50%;background:rgba(255,255,255,.16);filter:blur(10px)}
.ph>u{position:absolute;border-radius:40% 60% 55% 45%;background:rgba(0,0,0,.14);filter:blur(12px)}
.ph-a{background:linear-gradient(155deg,#F8C79B 0%,#E08A4B 46%,#8C4A22 100%)}
.ph-b{background:linear-gradient(160deg,#6E8A5E 0%,#3D5A3C 55%,#1B2E20 100%)}
.ph-c{background:linear-gradient(165deg,#A9DCEB 0%,#3E8FB0 52%,#17455E 100%)}
.ph-d{background:linear-gradient(160deg,#F5A65B 0%,#C2456B 55%,#4A1E2A 100%)}
.ph-e{background:linear-gradient(160deg,#EFEAE2 0%,#BEB5A8 58%,#79705F 100%)}
.ph-f{background:linear-gradient(160deg,#F3E4CB 0%,#D7B98C 55%,#9A7748 100%)}
.ph-g{background:linear-gradient(160deg,#3A4C6B 0%,#1B2738 58%,#0A0F16 100%)}
.ph-h{background:linear-gradient(160deg,#C6DCA0 0%,#7FA35C 55%,#3E5A34 100%)}
.ph-i{background:linear-gradient(160deg,#F8CFCF 0%,#DA7C8C 55%,#7E3A47 100%)}
.ph-j{background:linear-gradient(160deg,#565C66 0%,#2B3038 60%,#14171B 100%)}
.ph-k{background:linear-gradient(160deg,#F7E38C 0%,#E0A93B 55%,#8E5C12 100%)}
.ph-l{background:linear-gradient(160deg,#D3E8F8 0%,#8FBFE0 55%,#467BA3 100%)}
.ph-m{background:linear-gradient(160deg,#D9C9F0 0%,#9A82C4 55%,#4A3A6B 100%)}

/* ---------- maps ---------- */
.map{position:relative;overflow:hidden;background:#E7EDF0}
.map .land{position:absolute;inset:-25%;
  background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 41px,rgba(255,255,255,.95) 41px 45px),
             repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 57px,rgba(255,255,255,.95) 57px 61px);
  transform:rotate(-9deg)}
.map .blk{position:absolute;background:#D8E2E6;border-radius:7px}
.map .park{position:absolute;background:#D3E3CE;border-radius:10px}
.map .water{position:absolute;background:#CFE4EE;border-radius:14px}
.map .route{position:absolute;height:6px;background:var(--accent);border-radius:99px;transform-origin:left center;opacity:.95}
.map .route.dash{background:none;border-top:5px dotted var(--accent)}
.pin{position:absolute;width:13px;height:13px;border-radius:50%;background:#fff;border:3.5px solid var(--accent);
  box-shadow:0 2px 6px rgba(15,20,25,.25);transform:translate(-50%,-50%)}
.pin.sq{border-radius:4px}

/* ---------- misc ---------- */
.sq{width:56px;height:56px;border-radius:12px;flex:0 0 auto}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.stat .k{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);font-weight:600}
.stat .v{font-size:16px;font-weight:650;letter-spacing:-.02em;margin-top:3px}
.kv{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;padding:5px 0}
.kv .k{color:var(--muted)}
.fade{position:absolute;left:0;right:0;bottom:0;height:46px;background:linear-gradient(to top,var(--bg),rgba(0,0,0,0));z-index:4;pointer-events:none}
.hl{display:flex;gap:12px;overflow:hidden}
.sq-r{width:120px;flex:0 0 auto}
.star{color:#F5A524}
.qr{display:grid;gap:1px;background:transparent}
.qr i{background:currentColor;border-radius:1px}
.wave{display:flex;align-items:center;gap:2px;height:34px}
.wave i{width:3px;border-radius:2px;background:var(--muted);opacity:.5;display:block}
.wave i.on{background:var(--accent);opacity:1}
.chk{width:20px;height:20px;border-radius:7px;border:1.8px solid var(--line);display:grid;place-items:center;flex:0 0 auto}
.chk.on{background:var(--accent);border-color:var(--accent)}
.chk.on::after{content:"";width:9px;height:5px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg) translate(1px,-1px)}
.steps{display:flex;align-items:center;gap:0}
.step{flex:1;text-align:center;position:relative}
.step .d{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);margin:0 auto;background:var(--bg);position:relative;z-index:2}
.step.on .d{background:var(--accent);border-color:var(--accent)}
.step.done .d{background:var(--accent);border-color:var(--accent)}
.step.done .d::after{content:"";position:absolute;left:6px;top:5px;width:8px;height:4px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg)}
.step .l{font-size:9.5px;font-weight:600;margin-top:6px;color:var(--muted)}
.step.on .l,.step.done .l{color:var(--fg)}
.step::before{content:"";position:absolute;top:10px;left:0;right:50%;height:2px;background:var(--line)}
.step::after{content:"";position:absolute;top:10px;left:50%;right:0;height:2px;background:var(--line)}
.step:first-child::before{display:none}
.step:last-child::after{display:none}
.step.done::before,.step.done::after{background:var(--accent)}
.step.on::before{background:var(--accent)}

/* ---------- icons (pure CSS shapes) ---------- */
.ic{width:22px;height:22px;position:relative;display:block;flex:0 0 auto;color:currentColor}
.ic::before,.ic::after{content:"";position:absolute;background:currentColor}
.ic-home::before{inset:3px 2px 2px;clip-path:polygon(50% 0,100% 38%,100% 45%,88% 45%,88% 100%,60% 100%,60% 66%,40% 66%,40% 100%,12% 100%,12% 45%,0 45%,0 38%)}
.ic-search::before{inset:2px 7px 9px 2px;border:2.2px solid currentColor;border-radius:50%;background:none}
.ic-search::after{width:2.4px;height:8px;right:2px;bottom:1px;transform:rotate(-45deg);border-radius:2px}
.ic-bag::before{inset:7px 2px 2px;border-radius:4px}
.ic-bag::after{inset:2px 7px auto;height:8px;border:2.2px solid currentColor;border-bottom:none;border-radius:7px 7px 0 0;background:none}
.ic-heart::before{inset:2px 1px 3px;clip-path:polygon(50% 100%,3% 50%,3% 32%,13% 18%,30% 14%,42% 21%,50% 33%,58% 21%,70% 14%,87% 18%,97% 32%,97% 50%)}
.ic-user::before{width:8px;height:8px;border-radius:50%;left:7px;top:3px}
.ic-user::after{left:3px;right:3px;bottom:2px;height:10px;border-radius:9px 9px 2px 2px;clip-path:polygon(0 100%,0 62%,18% 30%,50% 20%,82% 30%,100% 62%,100% 100%)}
.ic-play::before{inset:2px 3px;clip-path:polygon(0 0,100% 50%,0 100%)}
.ic-pause::before{left:4px;top:3px;width:5px;height:16px;border-radius:2px;box-shadow:9px 0 0 currentColor}
.ic-list::before{left:2px;right:2px;top:4px;height:2.2px;border-radius:2px;box-shadow:0 6px 0 currentColor,0 12px 0 currentColor}
.ic-chart::before{left:3px;bottom:3px;width:4px;height:8px;border-radius:1.5px;box-shadow:6px -5px 0 currentColor,12px -10px 0 currentColor}
.ic-plus::before{left:4px;right:4px;top:10px;height:2.4px;border-radius:2px}
.ic-plus::after{top:4px;bottom:4px;left:10px;width:2.4px;border-radius:2px}
.ic-bell::before{inset:3px 4px 6px;border-radius:8px 8px 4px 4px;clip-path:polygon(50% 0,90% 22%,100% 82%,0 82%,10% 22%)}
.ic-bell::after{left:8px;right:8px;bottom:2px;height:3px;border-radius:0 0 6px 6px}
.ic-chat::before{inset:2px 2px 5px;border-radius:7px;clip-path:polygon(0 12%,12% 0,88% 0,100% 12%,100% 78%,84% 100%,26% 100%,8% 88%)}
.ic-cal::before{inset:4px 2px 2px;border-radius:4px;opacity:.9}
.ic-cal::after{left:2px;right:2px;top:8px;height:1.6px;background:var(--bg)}
.ic-music::before{left:6px;top:2px;width:2.6px;height:14px;border-radius:2px}
.ic-music::after{left:6px;top:2px;width:11px;height:3px;border-radius:2px;box-shadow:0 0 0 0 transparent}
.ic-grid::before{left:2px;top:2px;width:7px;height:7px;border-radius:2px;box-shadow:11px 0 0 currentColor,0 11px 0 currentColor,11px 11px 0 currentColor}
.ic-pin::before{inset:2px 3px 5px;border-radius:50% 50% 50% 50%;clip-path:polygon(50% 100%,6% 44%,6% 26%,26% 6%,74% 6%,94% 26%,94% 44%)}
.ic-pin::after{left:9px;top:7px;width:4px;height:4px;border-radius:50%;background:var(--bg)}
.ic-star::before{inset:1px;clip-path:polygon(50% 0,63% 34%,98% 36%,71% 58%,80% 94%,50% 73%,20% 94%,29% 58%,2% 36%,37% 34%)}
.ic-check::before{left:4px;top:6px;width:12px;height:7px;background:none;border-left:2.6px solid currentColor;border-bottom:2.6px solid currentColor;transform:rotate(-45deg);border-radius:1px}
.ic-more::before{left:3px;top:9.5px;width:4px;height:4px;border-radius:50%;box-shadow:6px 0 0 currentColor,12px 0 0 currentColor}
.ic-chev::before{left:5px;top:5px;width:9px;height:9px;background:none;border-right:2.4px solid currentColor;border-top:2.4px solid currentColor;transform:rotate(45deg);border-radius:1px}
.ic-back::before{left:5px;top:5px;width:9px;height:9px;background:none;border-left:2.4px solid currentColor;border-bottom:2.4px solid currentColor;transform:rotate(45deg);border-radius:1px}
.ic-dn::before{left:5px;top:5px;width:9px;height:9px;background:none;border-right:2.4px solid currentColor;border-bottom:2.4px solid currentColor;transform:rotate(45deg);border-radius:1px}
.ic-close::before{left:5px;top:10px;width:12px;height:2.2px;border-radius:2px;transform:rotate(45deg)}
.ic-close::after{left:5px;top:10px;width:12px;height:2.2px;border-radius:2px;transform:rotate(-45deg)}
.ic-cam::before{inset:6px 2px;border-radius:4px}
.ic-cam::after{left:8px;top:8px;width:6px;height:6px;border-radius:50%;background:var(--bg)}
.ic-send::before{inset:3px 2px;clip-path:polygon(0 0,100% 50%,0 100%,14% 56%,62% 50%,14% 44%)}
.ic-flame::before{inset:2px 4px 2px;clip-path:polygon(50% 0,72% 30%,68% 48%,84% 40%,92% 66%,80% 92%,50% 100%,20% 92%,8% 66%,16% 40%,34% 50%,30% 28%)}
.ic-settings::before{inset:4px;border-radius:50%;background:none;border:2.4px solid currentColor}
.ic-settings::after{inset:9px;border-radius:50%;background:currentColor}
.ic-clock::before{inset:2px;border-radius:50%;background:none;border:2.2px solid currentColor}
.ic-clock::after{left:10px;top:6px;width:2px;height:6px;border-radius:1px;box-shadow:-3px 5px 0 -0.5px currentColor}
.ic-trend::before{inset:5px 2px 4px;clip-path:polygon(0 100%,26% 52%,46% 70%,74% 18%,100% 40%,100% 100%)}

/* ---------- tab bar ---------- */
.tabbar{flex:0 0 auto;display:flex;align-items:flex-start;justify-content:space-around;
  padding:9px 4px 0;border-top:1px solid var(--line);background:var(--bg);position:relative;z-index:6}
.tb{display:flex;flex-direction:column;align-items:center;gap:4px;width:66px;padding:0 0 22px;
  font-size:10px;font-weight:600;color:var(--muted);text-decoration:none;letter-spacing:0}
.tb.on{color:var(--accent)}
.tb .ic{width:22px;height:22px}

/* ---------- fit-to-width (no JS needed) ---------- */
.scr-fit{container-type:inline-size;position:relative;overflow:hidden;height:calc(100cqw * 844 / 390)}
.scr-fit>.scr{transform-origin:0 0;transform:scale(calc(100cqw / 390))}
`;
/* ==========================================================================
   Helpers — small builders for repeated chrome
   ========================================================================== */

const SCREENS = [];

const SB = `<div class="sb"><span>9:41</span><span class="sb-ic"><i class="s-sig"><b></b><b></b><b></b><b></b></i><i class="s-wifi"></i><i class="s-bat"><u></u></i></span></div>`;
const HOME = `<div class="home"><i></i></div>`;

const icon = (n, s = 22) => `<i class="ic ic-${n}" style="width:${s}px;height:${s}px"></i>`;
const av = (txt, bg, cls = '') => `<span class="av ${cls}" style="background:${bg}">${txt}</span>`;

const tabbar = (items) => `<nav class="tabbar">${items.map(([n, label, on]) =>
  `<a class="tb${on ? ' on' : ''}">${icon(n)}<span>${label}</span></a>`).join('')}</nav>`;

const bars = (vals, opts = {}) => `<div class="bars"${opts.h ? ` style="height:${opts.h}px"` : ''}>${
  vals.map((v, i) => `<i class="${(opts.on || []).includes(i) ? 'on' : ''}" style="height:${v}%${
    opts.colors && opts.colors[i] ? `;background:${opts.colors[i]}` : ''}"></i>`).join('')}</div>`;

const wave = (vals, on = 0.6) => `<div class="wave"${''}>${
  vals.map((v, i) => `<i class="${i / vals.length < on ? 'on' : ''}" style="height:${v}%"></i>`).join('')}</div>`;

const stars = (n = 5, size = 11) => `<span class="star" style="font-size:${size}px;letter-spacing:.5px">${
  '★★★★★'.slice(0, n)}<span style="opacity:.25">${'★★★★★'.slice(n)}</span></span>`;

/* deterministic QR-ish block: 11 x 11 modules */
const QR = (seed = 7, size = 92, color = '#0F1115') => {
  let s = seed, cells = '';
  for (let y = 0; y < 11; y++) {
    for (let x = 0; x < 11; x++) {
      s = (s * 1103515245 + 12345) % 2147483648;
      const finder = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
      const ring = finder && (x === 0 || x === 2 || y === 0 || y === 2 || x === 8 || x === 10 || y === 8 || y === 10);
      const core = (x === 1 && y === 1) || (x === 9 && y === 1) || (x === 1 && y === 9);
      const on = finder ? (ring || core) : (s % 100) > 52;
      cells += `<i style="opacity:${on ? 1 : 0}"></i>`;
    }
  }
  return `<div class="qr" style="width:${size}px;height:${size}px;grid-template-columns:repeat(11,1fr);color:${color}">${cells}</div>`;
};

/* barcode for boarding passes */
const BARCODE = (n = 44, h = 44) => {
  let s = 3, out = '';
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    out += `<i style="width:${(s % 3) + 1}px;height:${h - (s % 4) * 3}px"></i>`;
  }
  return `<div style="display:flex;align-items:flex-end;gap:2px;height:${h}px">${out}</div>`;
};

const lorem = {
  people: ['Nina Patel', 'Theo Marsh', 'Iris Chen', 'Sam Okafor', 'Lena Wolf', 'Diego Ramos', 'Ava Lindqvist', 'Ruth Bello'],
};

const PALETTE = {
  av: ['#3E6FD9', '#C0553F', '#3F8F6B', '#8A5BD6', '#B8862B', '#4A7C8C', '#A34A72', '#4F6B45', '#6B6F7A', '#B5603A'],
};

/* themes -------------------------------------------------------------- */
const LIGHT = `--bg:#FFFFFF;--fg:#0E1116;--muted:#71787F;--line:#EAECEF;--card:#FFFFFF;--soft:#F3F4F6;--fg2:#3B4147;`;
const DARK = `--bg:#0B0D10;--fg:#F1F4F7;--muted:#8A929B;--line:#1E2329;--card:#13171C;--soft:#1A1F26;--fg2:#C3CAD1;`;

const theme = (accent, mode = 'light', extra = '') =>
  `${mode === 'dark' ? DARK : LIGHT}--accent:${accent};--accent-soft:${hexA(accent, mode === 'dark' ? .16 : .10)};${extra}`;

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
/* ==========================================================================
   FINANCE — accent emerald
   ========================================================================== */

SCREENS.push({
  id: 'finance-summary', category: 'Finance', name: 'Summary', mode: 'dark',
  html: `<div class="scr" style="${theme('#19C37D', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><div class="t12 mut">Good morning</div><div class="t17 w6" style="margin-top:1px">Alex Rivera</div></div>
      <div class="sp"></div>
      <div class="iconbtn" style="position:relative"><i class="ic ic-bell" style="width:18px;height:18px"></i><span class="badge">3</span></div>
      <span class="av" style="background:linear-gradient(135deg,#4C7BE0,#2E58B8)">AR</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:15px 16px 12px;background:linear-gradient(165deg,#151C23,#0E1216);border-color:#232B33">
        <div class="row">
          <span class="t11 up mut">Total balance</span><div class="sp"></div>
          <span class="pill ac" style="height:22px;font-size:10.5px">↑ 2.4%</span>
        </div>
        <div class="row" style="align-items:flex-end;margin-top:7px;gap:5px">
          <div class="w7" style="font-size:37px;letter-spacing:-.045em;line-height:1">$12,480</div>
          <div class="w6 mut" style="font-size:17px;padding-bottom:3px">.35</div>
        </div>
        <div class="t11 mut" style="margin-top:4px">Across 3 accounts · updated 2 min ago</div>
        <div class="area" style="height:52px;margin-top:8px">
          <i style="clip-path:polygon(0 84%,11% 66%,22% 74%,33% 50%,44% 59%,55% 34%,66% 43%,77% 19%,88% 30%,100% 11%,100% 100%,0 100%);background:linear-gradient(180deg,rgba(25,195,125,.5),rgba(25,195,125,0))"></i>
          <i style="left:calc(100% - 9px);top:8px;width:9px;height:9px;border-radius:50%;background:#19C37D;box-shadow:0 0 0 3px rgba(25,195,125,.22)"></i>
        </div>
        <div class="row" style="margin-top:9px">
          <span class="t10 mut">Mon</span><div class="sp"></div><span class="t10 mut">Wed</span><div class="sp"></div>
          <span class="t10 mut">Fri</span><div class="sp"></div><span class="t10 mut">Sun</span>
        </div>
      </div>
    </div>
    <div class="pad" style="margin-top:14px">
      <div class="row" style="justify-content:space-between">
        ${[['send', 'Send'], ['plus', 'Top up'], ['list', 'Statement'], ['more', 'More']].map(([n, l]) => `
        <div class="col" style="align-items:center;gap:6px;flex:1">
          <div style="width:46px;height:46px;border-radius:16px;background:var(--soft);display:grid;place-items:center">${icon(n, 20)}</div>
          <span class="t10 w6 mut">${l}</span>
        </div>`).join('')}
      </div>
    </div>
    <div class="pad" style="margin-top:14px">
      <div class="card" style="padding:13px 14px 10px">
        <div class="row"><span class="t12 w6">Spending this week</span><div class="sp"></div><span class="t11 mut">Dec 14 – 20</span></div>
        <div class="row" style="margin-top:7px;align-items:baseline;gap:8px">
          <span class="w7" style="font-size:22px;letter-spacing:-.03em">$486.20</span>
          <span class="t11" style="color:#19C37D">12% under budget</span>
        </div>
        <div style="margin-top:11px;position:relative">
          <div class="gl" style="height:50px"><u></u><u></u><u></u></div>
          ${bars([42, 58, 35, 71, 48, 88, 31], { h: 50, on: [5] })}
        </div>
        <div class="row" style="justify-content:space-between;margin-top:6px;padding:0 2px">
          ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `<span class="t10 ${i === 5 ? 'w7' : 'mut'}">${d}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="pad" style="margin-top:12px">
      <div class="sec"><h2>Recent</h2><a>See all</a></div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#E9A468,#C06A26)">BB</span>
        <div class="sp col"><span class="ttl">Blue Bottle Coffee</span><span class="sub">Food &amp; drink · 9:24 AM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$8.40</span><span class="sub t10 mut">Visa ·· 4218</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#5D8F7B,#2F5D4C)">NM</span>
        <div class="sp col"><span class="ttl">Northwind Market</span><span class="sub">Groceries · Yesterday</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$62.15</span><span class="sub t10 mut">Visa ·· 4218</span></div>
      </div>
    </div>
    ${tabbar([['home', 'Home', true], ['chart', 'Insights', false], ['bag', 'Cards', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'finance-activity', category: 'Finance', name: 'Activity list', mode: 'light',
  html: `<div class="scr" style="${theme('#0E9F6E', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><h1>Activity</h1></div><div class="sp"></div>
      <div class="iconbtn">${icon('list', 18)}</div>
      <div class="iconbtn">${icon('search', 18)}</div>
    </div>
    <div class="pad">
      <div class="search">${icon('search', 16)}<span>Search merchants, notes, amounts</span></div>
      <div class="chips" style="margin-top:12px">
        <span class="pill on">All</span><span class="pill">Income</span><span class="pill">Food</span>
        <span class="pill">Travel</span><span class="pill">Bills</span><span class="pill">Refunds</span>
      </div>
      <div class="row" style="margin-top:12px"><span class="t11 up mut w6">Today · 20 Dec</span><div class="sp"></div><span class="t11 mut">−$128.40</span></div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#E9A468,#C06A26)">BB</span>
        <div class="sp col"><span class="ttl">Blue Bottle Coffee</span><span class="sub">Food &amp; drink · 9:24 AM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$8.40</span><span class="sub t10 mut">Visa ·· 4218</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#6E7B8B,#3C4654)">RY</span>
        <div class="sp col"><span class="ttl">Rye &amp; Co. Bakery</span><span class="sub">Food &amp; drink · 8:51 AM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$12.75</span><span class="sub t10 mut">Visa ·· 4218</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#4C7BE0,#2E58B8)">MT</span>
        <div class="sp col"><span class="ttl">Metro Transit</span><span class="sub">Transport · 8:12 AM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$2.90</span><span class="sub t10 mut">Apple Pay</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#B7A48C,#7C6A55)">WF</span>
        <div class="sp col"><span class="ttl">Wren &amp; Fable</span><span class="sub">Home · 7:40 AM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$104.35</span><span class="sub t10 mut">Amex ·· 1004</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#3F8F6B,#255F47)">SP</span>
        <div class="sp col"><span class="ttl">Spotlight Fitness</span><span class="sub">Health · pending</span></div>
        <div class="col" style="align-items:flex-end"><span class="val mut">$24.00</span><span class="sub t10 mut">Authorising</span></div>
      </div>
      <div class="row" style="margin-top:10px"><span class="t11 up mut w6">Yesterday · 19 Dec</span><div class="sp"></div><span class="t11 mut">−$310.02</span></div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#5D8F7B,#2F5D4C)">NM</span>
        <div class="sp col"><span class="ttl">Northwind Market</span><span class="sub">Groceries · 6:18 PM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$62.15</span><span class="sub t10 mut">Visa ·· 4218</span></div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#8C6BB1,#5B4179)">FL</span>
        <div class="sp col"><span class="ttl">Fathom Library</span><span class="sub">Subscription · 2:02 PM</span></div>
        <div class="col" style="align-items:flex-end"><span class="val">−$11.99</span><span class="sub t10 mut">Monthly renewal</span></div>
      </div>
    </div>
    ${tabbar([['home', 'Home', false], ['list', 'Activity', true], ['chart', 'Insights', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'finance-insight', category: 'Finance', name: 'Breakdown', mode: 'light',
  html: `<div class="scr" style="${theme('#0E9F6E', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Insights</h1><div class="sp"></div>
      <span class="pill">December ▾</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:16px;border-color:var(--line)">
        <div class="row" style="align-items:flex-start">
          <div class="col">
            <span class="t11 up mut">Total spent</span>
            <span class="w7" style="font-size:30px;letter-spacing:-.04em;margin-top:4px">$2,148.60</span>
            <span class="t11 mut" style="margin-top:2px">1 – 20 December</span>
          </div>
          <div class="sp"></div>
          <span class="pill ac">↓ 12% vs Nov</span>
        </div>
        <div class="row" style="margin-top:16px;gap:18px">
          <div class="donut" style="width:132px;height:132px;flex:0 0 auto;--c1:#0E9F6E;--c2:#4FA8D8;--c3:#E2A03F;--c4:#C9CED6;--p1:38%;--p2:63%;--p3:85%">
            <div class="in"><div class="col" style="align-items:center">
              <span class="t10 up mut w6">Largest</span>
              <span class="w7" style="font-size:17px;margin-top:1px">38%</span>
              <span class="t10 mut">Housing</span>
            </div></div>
          </div>
          <div class="col sp" style="gap:9px">
            <div class="row"><span class="dot" style="background:#0E9F6E"></span><span class="t12 sp">Housing</span><span class="t12 w6">$816</span></div>
            <div class="row"><span class="dot" style="background:#4FA8D8"></span><span class="t12 sp">Food &amp; dining</span><span class="t12 w6">$537</span></div>
            <div class="row"><span class="dot" style="background:#E2A03F"></span><span class="t12 sp">Transport</span><span class="t12 w6">$472</span></div>
            <div class="row"><span class="dot" style="background:#C9CED6"></span><span class="t12 sp">Everything else</span><span class="t12 w6">$323</span></div>
            <div class="hair" style="margin:2px 0"></div>
            <div class="row t11 mut"><span class="sp">Avg. per day</span><span class="w6" style="color:var(--fg)">$107.43</span></div>
          </div>
        </div>
      </div>
      <div class="sec"><h2>Top merchants</h2><a>See all</a></div>
      <div class="col" style="gap:12px">
        ${[['Northwind Market', 'Groceries · 9 payments', 74, '$412.80'], ['Blue Bottle Coffee', 'Cafés · 14 payments', 52, '$186.20'], ['Metro Transit', 'Transport · 22 payments', 38, '$148.00'], ['Wren &amp; Fable', 'Home · 3 payments', 24, '$104.35']].map(([n, s, w, v]) => `
        <div class="row" style="gap:12px">
          <span class="av sm" style="background:#E7EAEE;color:#3B4147">${n.slice(0, 1)}</span>
          <div class="sp col">
            <div class="row"><span class="t12 w6 sp ell">${n}</span><span class="t12 w6">${v}</span></div>
            <div class="t10 mut" style="margin-top:1px">${s}</div>
            <div class="bar thin" style="margin-top:6px"><i style="width:${w}%"></i></div>
          </div>
        </div>`).join('')}
      </div>
      <div class="card" style="margin-top:16px;padding:13px 14px;display:flex;gap:11px;align-items:center;background:var(--soft);border-color:transparent">
        <div style="width:36px;height:36px;border-radius:12px;background:var(--card);display:grid;place-items:center;color:var(--accent)">${icon('trend', 20)}</div>
        <div class="col sp"><span class="t12 w6">Dining is down 18%</span><span class="t11 mut" style="margin-top:2px">You cooked 9 more meals at home this month.</span></div>
        ${icon('chev', 16)}
      </div>
    </div>
    ${tabbar([['home', 'Home', false], ['list', 'Activity', false], ['chart', 'Insights', true], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'finance-budget', category: 'Finance', name: 'Budgets', mode: 'dark',
  html: `<div class="scr" style="${theme('#19C37D', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Budgets</h1><div class="sp"></div>
      <div class="iconbtn">${icon('settings', 18)}</div>
    </div>
    <div class="pad">
      <div class="card" style="padding:16px;background:linear-gradient(160deg,#14201B,#0E1412);border-color:#1F2C26">
        <div class="row"><span class="t11 up mut">Left to spend</span><div class="sp"></div><span class="t11 mut">18 days left</span></div>
        <div class="row" style="align-items:flex-end;gap:6px;margin-top:6px">
          <span class="w7" style="font-size:32px;letter-spacing:-.04em;line-height:1">$1,240</span>
          <span class="t12 mut" style="padding-bottom:4px">of $2,800</span>
        </div>
        <div class="bar" style="margin-top:12px;height:8px;background:#1E2A25"><i style="width:56%"></i></div>
        <div class="row" style="margin-top:8px"><span class="t10 mut">$1,560 spent</span><div class="sp"></div><span class="t10" style="color:var(--accent)">$41 / day safe</span></div>
      </div>
      <div class="sec"><h2>Categories</h2><a>Edit</a></div>
      <div class="col" style="gap:14px">
        ${[
          ['Groceries', 'cart', '$412', '$600', 69, '#19C37D'],
          ['Dining out', 'flame', '$286', '$300', 95, '#E2A03F'],
          ['Transport', 'pin', '$148', '$250', 59, '#4FA8D8'],
          ['Shopping', 'bag', '$392', '$400', 98, '#E0603F'],
          ['Subscriptions', 'clock', '$82', '$120', 68, '#8C93A0'],
        ].map(([n, ic, spent, lim, p, c]) => `
        <div class="row" style="gap:12px;align-items:flex-start">
          <div style="width:38px;height:38px;border-radius:13px;background:var(--soft);display:grid;place-items:center;color:${c}">${icon(ic, 18)}</div>
          <div class="sp col">
            <div class="row"><span class="t13 w6 sp">${n}</span><span class="t12 w6">${spent}<span class="mut"> / ${lim}</span></span></div>
            <div class="bar" style="margin-top:7px"><i style="width:${p}%;background:${c}"></i></div>
            <div class="row" style="margin-top:5px"><span class="t10 mut">${p}% used</span><div class="sp"></div><span class="t10 mut">${p > 90 ? 'Nearly spent' : `$${lim.slice(1) - spent.slice(1)} left`}</span></div>
          </div>
        </div>`).join('')}
      </div>
      <div class="card" style="margin-top:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;background:var(--soft);border-color:transparent">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('check', 16)}</span>
        <div class="col sp"><span class="t12 w6">On track this month</span><span class="t10 mut" style="margin-top:1px">4 of 5 categories under budget</span></div>
        <span class="t11 w6 mut">86%</span>
      </div>
    </div>
    ${tabbar([['home', 'Home', false], ['list', 'Activity', false], ['chart', 'Budgets', true], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});
/* ==========================================================================
   FOOD & DELIVERY — accent orange
   ========================================================================== */

const step = (n) => `<div class="row" style="gap:10px;background:var(--soft);border-radius:99px;padding:3px 4px">
  <span style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--card);font-size:14px;font-weight:600">−</span>
  <span class="t12 w6">${n}</span>
  <span style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#fff;font-size:14px;font-weight:600">+</span>
</div>`;

SCREENS.push({
  id: 'food-home', category: 'Food & delivery', name: 'Home feed', mode: 'light',
  html: `<div class="scr" style="${theme('#F4511E', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:8px">
      <div class="col">
        <span class="t10 up mut w6">Deliver to</span>
        <span class="t15 w6" style="margin-top:1px">214 Maple Ave ▾</span>
      </div>
      <div class="sp"></div>
      <span class="av" style="background:linear-gradient(135deg,#E9A468,#B85F2A)">AR</span>
    </div>
    <div class="pad">
      <div class="search" style="height:42px">${icon('search', 17)}<span>Search dishes, restaurants</span><div class="sp"></div><span class="t11 w6" style="color:var(--accent)">Filter</span></div>
      <div class="row" style="justify-content:space-between;margin-top:14px">
        ${[['flame', 'Pizza'], ['star', 'Sushi'], ['bag', 'Burgers'], ['heart', 'Healthy'], ['plus', 'More']].map(([n, l], i) => `
        <div class="col" style="align-items:center;gap:5px;flex:1">
          <div style="width:44px;height:44px;border-radius:15px;background:${i === 0 ? 'var(--accent-soft)' : 'var(--soft)'};display:grid;place-items:center;color:${i === 0 ? 'var(--accent)' : 'var(--fg)'}">${icon(n, 19)}</div>
          <span class="t10 w6 ${i === 0 ? '' : 'mut'}">${l}</span>
        </div>`).join('')}
      </div>
    </div>
    <div class="pad" style="margin-top:16px">
      <div class="ph ph-a" style="height:154px;border-radius:20px">
        <b style="width:120px;height:120px;left:-20px;top:-30px"></b>
        <u style="width:160px;height:110px;right:-30px;bottom:-30px"></u>
        <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(20,10,4,.72),rgba(20,10,4,.05) 55%)"></div>
        <div style="position:absolute;left:14px;top:13px" class="pill" >20% off first order</div>
        <div style="position:absolute;left:14px;right:14px;bottom:12px;color:#fff">
          <div class="t17 w7" style="letter-spacing:-.02em">Kettle Kitchen</div>
          <div class="row t11" style="gap:8px;margin-top:3px;opacity:.92">
            <span>★ 4.8 (412)</span><span>·</span><span>20–30 min</span><span>·</span><span>$1.49 delivery</span>
          </div>
        </div>
      </div>
    </div>
    <div class="pad" style="margin-top:2px">
      <div class="sec"><h2>Popular near you</h2><a>See all</a></div>
      ${[
        ['ph-b', 'Green Table', 'Salads · Bowls', '4.7', '15–25 min', '$0.99', 'Free delivery'],
        ['ph-k', 'Sunny Side Diner', 'Breakfast · American', '4.6', '20–30 min', '$2.49', ''],
        ['ph-c', 'Harbor Sushi', 'Japanese · Sushi', '4.9', '25–35 min', '$1.99', 'Top rated'],
      ].map(([ph, n, s, r, t, f, tag]) => `
      <div class="row" style="gap:12px;padding:9px 0;align-items:flex-start">
        <div class="ph ${ph}" style="width:66px;height:66px;border-radius:14px"><b style="width:50px;height:50px;left:-10px;top:-10px"></b></div>
        <div class="sp col" style="gap:2px">
          <div class="row"><span class="t13 w6 ell sp">${n}</span>${tag ? `<span class="t10 w6" style="color:var(--accent)">${tag}</span>` : ''}</div>
          <span class="t11 mut">${s}</span>
          <div class="row t11" style="gap:6px;margin-top:2px">
            <span class="w6">★ ${r}</span><span class="mut">·</span><span class="mut">${t}</span><span class="mut">·</span><span class="mut">${f}</span>
          </div>
        </div>
      </div>`).join('')}
    </div>
    ${tabbar([['home', 'Home', true], ['search', 'Search', false], ['bag', 'Orders', false], ['user', 'Account', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'food-menu', category: 'Food & delivery', name: 'Restaurant', mode: 'dark',
  html: `<div class="scr" style="${theme('#FF6B35', 'dark')}">
  ${SB}
  <div class="body">
    <div style="position:relative">
      <div class="ph ph-a" style="height:238px;border-radius:0 0 24px 24px">
        <b style="width:170px;height:170px;left:-40px;top:-50px"></b>
        <u style="width:200px;height:140px;right:-40px;bottom:-40px"></u>
      </div>
      <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,3,.78),rgba(10,6,3,0) 60%)"></div>
      <div class="row" style="position:absolute;top:8px;left:16px;right:16px">
        <div class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff;backdrop-filter:blur(4px)">${icon('back', 18)}</div>
        <div class="sp"></div>
        <div class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff">${icon('heart', 18)}</div>
        <div class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff">${icon('more', 18)}</div>
      </div>
      <div style="position:absolute;left:18px;right:18px;bottom:16px;color:#fff">
        <span class="pill" style="background:rgba(255,255,255,.18);color:#fff;height:22px;font-size:10.5px">Open until 11 PM</span>
        <div class="mid" style="margin-top:7px">Kettle Kitchen</div>
        <div class="row t11" style="gap:7px;margin-top:4px;opacity:.9">
          <span>★ 4.8</span><span>·</span><span>412 reviews</span><span>·</span><span>0.8 mi</span><span>·</span><span>$$</span>
        </div>
      </div>
    </div>
    <div class="pad" style="margin-top:12px">
      <div class="row" style="gap:8px">
        <span class="pill on">Popular</span><span class="pill">Mains</span><span class="pill">Sides</span><span class="pill">Drinks</span><span class="pill">Dessert</span>
      </div>
      <div class="row" style="margin-top:16px"><span class="t11 up mut w6">Most ordered</span><div class="sp"></div><span class="t11 mut">12 items</span></div>
      ${[
        ['Lemon herb salmon', 'Charred greens, brown butter, capers', '$18.50', 'ph-a'],
        ['Wood-fired margherita', 'San Marzano, fior di latte, basil', '$14.00', 'ph-k'],
        ['Little gem caesar', 'Parmesan crisp, sourdough crumb', '$11.00', 'ph-h'],
        ['Roast chicken', 'Half bird, thyme jus, confit potatoes', '$22.00', 'ph-b'],
      ].map(([n, d, p, ph]) => `
      <div class="row" style="gap:12px;padding:11px 0;border-bottom:1px solid var(--line);align-items:flex-start">
        <div class="sp col" style="gap:3px">
          <span class="t13 w6">${n}</span>
          <span class="t11 mut" style="line-height:1.35">${d}</span>
          <span class="t13 w6" style="margin-top:3px">${p}</span>
        </div>
        <div style="position:relative;flex:0 0 auto">
          <div class="ph ${ph}" style="width:74px;height:74px;border-radius:14px"></div>
          <span style="position:absolute;right:-6px;bottom:-6px;width:26px;height:26px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;border:2px solid var(--bg);font-size:16px;font-weight:600">+</span>
        </div>
      </div>`).join('')}
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('clock', 16)}</span>
        <div class="col"><span class="t12 w6">Delivery 20–30 min</span><span class="t10 mut">$1.49 fee · 0.8 mi away</span></div>
        <div class="sp"></div>
        <span class="t11 w6 mut">Change</span>
      </div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:0;padding:12px 18px 30px;background:var(--bg);border-top:1px solid var(--line)">
      <div class="btn ac">View cart<span style="opacity:.6">·</span>2 items<span style="opacity:.6">·</span>$24.80</div>
    </div>
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'food-tracking', category: 'Food & delivery', name: 'Order tracking', mode: 'light',
  html: `<div class="scr" style="${theme('#F4511E', 'light')}">
  ${SB}
  <div class="body" style="position:relative">
    <div class="map" style="height:392px;flex:0 0 auto">
      <div class="land"></div>
      <div class="blk" style="left:18px;top:40px;width:96px;height:70px"></div>
      <div class="blk" style="left:140px;top:20px;width:70px;height:54px"></div>
      <div class="blk" style="right:16px;top:64px;width:88px;height:96px"></div>
      <div class="blk" style="left:26px;top:150px;width:74px;height:88px"></div>
      <div class="park" style="left:128px;top:126px;width:104px;height:78px"></div>
      <div class="blk" style="left:60px;top:262px;width:110px;height:64px"></div>
      <div class="blk" style="right:22px;top:220px;width:76px;height:82px"></div>
      <div class="water" style="left:-40px;bottom:-30px;width:180px;height:120px;transform:rotate(-8deg)"></div>
      <div class="route" style="left:88px;top:300px;width:150px;transform:rotate(-14deg)"></div>
      <div class="route" style="left:232px;top:264px;width:74px;transform:rotate(-72deg)"></div>
      <div class="route dash" style="left:250px;top:190px;width:66px;transform:rotate(-84deg)"></div>
      <div class="pin" style="left:86px;top:302px;border-color:#0E1116"></div>
      <div class="pin" style="left:306px;top:120px"></div>
      <div style="position:absolute;left:246px;top:180px;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 4px 12px rgba(10,15,20,.2);display:grid;place-items:center;font-size:16px">🛵</div>
      <div style="position:absolute;left:18px;top:10px;right:18px" class="row">
        <div class="iconbtn" style="background:#fff;box-shadow:0 2px 8px rgba(10,15,20,.12)">${icon('back', 18)}</div>
        <div class="sp"></div>
        <span class="pill" style="background:#fff;box-shadow:0 2px 8px rgba(10,15,20,.12);height:34px;padding:0 14px">${icon('chat', 14)} Message</span>
      </div>
      <div style="position:absolute;right:16px;bottom:14px;width:38px;height:38px;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(10,15,20,.14);display:grid;place-items:center">${icon('pin', 18)}</div>
    </div>
    <div style="position:absolute;left:0;right:0;top:352px;bottom:0;background:var(--bg);border-radius:24px 24px 0 0;padding:10px 18px 0;box-shadow:0 -8px 24px -18px rgba(10,15,20,.4)">
      <div style="width:44px;height:4px;border-radius:99px;background:var(--line);margin:0 auto 14px"></div>
      <div class="row" style="align-items:flex-start">
        <div class="col">
          <span class="t11 up mut w6">Arriving</span>
          <span class="mid" style="margin-top:2px">8:12 PM</span>
          <span class="t12 mut" style="margin-top:2px">Kettle Kitchen · 4 items</span>
        </div>
        <div class="sp"></div>
        <span class="pill ac">On the way</span>
      </div>
      <div class="steps" style="margin-top:18px">
        <div class="step done"><div class="d"></div><div class="l">Confirmed</div></div>
        <div class="step done"><div class="d"></div><div class="l">Preparing</div></div>
        <div class="step on"><div class="d"></div><div class="l">On the way</div></div>
        <div class="step"><div class="d"></div><div class="l">Delivered</div></div>
      </div>
      <div class="row" style="margin-top:18px;gap:12px;padding:12px;border:1px solid var(--line);border-radius:16px">
        <span class="av" style="background:linear-gradient(135deg,#5D8F7B,#2F5D4C)">DM</span>
        <div class="col sp"><span class="t13 w6">Daniel M.</span><span class="t11 mut" style="margin-top:1px">★ 4.9 · 1,204 deliveries</span></div>
        <div class="iconbtn">${icon('chat', 17)}</div>
        <div class="iconbtn">${icon('user', 17)}</div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <div class="ph ph-a" style="width:40px;height:40px;border-radius:11px"></div>
        <div class="col sp"><span class="t12 w6">Order #K-4821</span><span class="t10 mut" style="margin-top:1px">Salmon bowl, caesar, 2 drinks</span></div>
        <span class="t12 w6">$31.40</span>
      </div>
    </div>
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'food-cart', category: 'Food & delivery', name: 'Cart', mode: 'light',
  html: `<div class="scr" style="${theme('#F4511E', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><h1>Your cart</h1><div class="sub">Kettle Kitchen · 20–30 min</div></div>
      <div class="sp"></div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      ${[
        ['Lemon herb salmon', 'Brown butter, capers · Regular', '$18.50', 'ph-a', 1],
        ['Little gem caesar', 'Extra parmesan · Side', '$12.00', 'ph-h', 2],
      ].map(([n, o, p, ph, q]) => `
      <div class="row" style="gap:12px;padding:12px 0;border-bottom:1px solid var(--line);align-items:flex-start">
        <div class="ph ${ph}" style="width:58px;height:58px;border-radius:13px"></div>
        <div class="sp col" style="gap:2px">
          <span class="t13 w6">${n}</span>
          <span class="t11 mut">${o}</span>
          <div class="row" style="margin-top:7px">${step(q)}<div class="sp"></div><span class="t13 w6">${p}</span></div>
        </div>
      </div>`).join('')}
      <div class="row" style="margin-top:14px;gap:10px;padding:12px;border:1px dashed var(--line);border-radius:14px">
        <span style="width:30px;height:30px;border-radius:9px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('plus', 16)}</span>
        <span class="t12 w6 sp">Add a note for the kitchen</span>
        ${icon('chev', 15)}
      </div>
      <div class="row" style="margin-top:10px;gap:10px;padding:12px;border:1px solid var(--line);border-radius:14px">
        <span class="pill ac" style="height:24px">SAVE20</span>
        <span class="t12 w6 sp">Promo applied · −$6.20</span>
        <span class="t11 mut">Remove</span>
      </div>
      <div class="sec"><h2>Order summary</h2></div>
      <div class="col" style="gap:2px">
        <div class="kv"><span class="k">Subtotal</span><span class="w6">$47.00</span></div>
        <div class="kv"><span class="k">Delivery fee</span><span class="w6">$1.49</span></div>
        <div class="kv"><span class="k">Service fee</span><span class="w6">$2.80</span></div>
        <div class="kv"><span class="k">Tax</span><span class="w6">$3.94</span></div>
        <div class="kv"><span class="k">Promo SAVE20</span><span class="w6" style="color:var(--accent)">−$6.20</span></div>
        <div class="hair" style="margin:6px 0"></div>
        <div class="row"><span class="t13 w6 sp">Total</span><span class="t17 w7">$49.03</span></div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px;padding:12px;border-radius:14px;background:var(--soft)">
        <span style="width:34px;height:24px;border-radius:6px;background:#1A1F24;display:grid;place-items:center;color:#fff;font-size:9px;font-weight:700">VISA</span>
        <span class="t12 w6 sp">Visa ·· 4218</span>
        <span class="t11 mut">Change</span>
      </div>
      <div style="margin-top:16px" class="btn ac">Place order · $49.03</div>
      <div class="row" style="justify-content:center;margin-top:10px;gap:6px"><span class="t10 mut">Arrives 8:12–8:22 PM</span><span class="t10 mut">·</span><span class="t10 mut">Contactless delivery</span></div>
    </div>
    ${HOME}
  </div>
</div>`
});
/* ==========================================================================
   TRAVEL — accent blue
   ========================================================================== */

const flightRow = (air, code, dep, depC, arr, arrC, dur, stops, price, tag, color) => `
  <div style="padding:12px 0;border-bottom:1px solid var(--line)">
    <div class="row" style="gap:7px">
      <span class="dot" style="width:7px;height:7px;border-radius:50%;background:${color}"></span>
      <span class="t10 mut">${air} · ${code}</span>
      <div class="sp"></div>
      ${tag ? `<span class="pill ac" style="height:20px;font-size:10px;padding:0 8px">${tag}</span>` : ''}
    </div>
    <div class="row" style="margin-top:8px;gap:10px">
      <div class="col" style="width:60px"><span class="t15 w6">${dep}</span><span class="t10 mut">${depC}</span></div>
      <div class="col" style="flex:1;align-items:center;gap:4px">
        <span class="t10 mut">${dur}</span>
        <div style="position:relative;width:100%;height:2px;background:var(--line);border-radius:2px">
          <i style="position:absolute;left:0;top:-2.5px;width:6px;height:6px;border-radius:50%;background:var(--muted)"></i>
          <i style="position:absolute;right:0;top:-2.5px;width:6px;height:6px;border-radius:50%;background:var(--muted)"></i>
          <i style="position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:14px;height:14px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font-size:9px;color:var(--muted)">✈</i>
        </div>
        <span class="t10 mut">${stops}</span>
      </div>
      <div class="col" style="width:60px;align-items:flex-end"><span class="t15 w6">${arr}</span><span class="t10 mut">${arrC}</span></div>
      <div class="col" style="width:56px;align-items:flex-end"><span class="t13 w7">${price}</span><span class="t10 mut">Main</span></div>
    </div>
  </div>`;

SCREENS.push({
  id: 'travel-search', category: 'Travel', name: 'Flight results', mode: 'light',
  html: `<div class="scr" style="${theme('#2563EB', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="iconbtn">${icon('back', 18)}</div>
      <div class="col" style="flex:1;align-items:center">
        <div class="row" style="gap:8px"><span class="t15 w7">SFO</span><span class="t12 mut">⇄</span><span class="t15 w7">JFK</span></div>
        <span class="t10 mut" style="margin-top:2px">Fri 12 Jun · 1 traveller · Economy</span>
      </div>
      <div class="iconbtn">${icon('cal', 18)}</div>
    </div>
    <div class="pad">
      <div class="chips"><span class="pill on">Best</span><span class="pill">Cheapest</span><span class="pill">Fastest</span><span class="pill">Nonstop</span><span class="pill">Morning</span></div>
      <div class="row" style="margin-top:12px"><span class="t11 mut">18 results</span><div class="sp"></div><span class="t11 mut">Prices include taxes</span></div>
      ${flightRow('Meridian Air', 'MA 214', '7:05', 'SFO', '15:17', 'JFK', '6h 12m', 'Nonstop', '$248', 'Best', '#2563EB')}
      ${flightRow('Northline', 'NL 88', '8:40', 'SFO', '17:05', 'JFK', '6h 25m', 'Nonstop', '$262', '', '#0E9F6E')}
      ${flightRow('Skyward', 'SW 1210', '6:15', 'SFO', '16:40', 'JFK', '7h 25m', '1 stop · DEN', '$198', 'Cheapest', '#C0553F')}
      ${flightRow('Meridian Air', 'MA 219', '11:20', 'SFO', '19:32', 'JFK', '6h 12m', 'Nonstop', '$286', '', '#2563EB')}
      ${flightRow('Coastline', 'CL 402', '13:05', 'SFO', '23:50', 'JFK', '7h 45m', '1 stop · SEA', '$231', '', '#B8862B')}
      ${flightRow('Skyward', 'SW 1218', '16:30', 'SFO', '07:10', 'JFK', '8h 40m', '1 stop · ORD', '$214', '', '#C0553F')}
      <div class="card" style="margin-top:14px;padding:12px;display:flex;gap:10px;align-items:center;background:var(--soft);border-color:transparent">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--card);display:grid;place-items:center;color:var(--accent)">${icon('bell', 16)}</span>
        <div class="col sp"><span class="t12 w6">Track this route</span><span class="t10 mut" style="margin-top:1px">Alert me when fares drop below $220</span></div>
        ${icon('chev', 15)}
      </div>
    </div>
    ${tabbar([['search', 'Explore', false], ['pin', 'Trips', true], ['heart', 'Saved', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'travel-trip', category: 'Travel', name: 'Trip detail', mode: 'dark',
  html: `<div class="scr" style="${theme('#5B8DEF', 'dark')}">
  ${SB}
  <div class="body">
    <div style="position:relative">
      <div class="ph ph-l" style="height:262px;border-radius:0 0 26px 26px">
        <b style="width:190px;height:190px;right:-50px;top:-40px"></b>
        <u style="width:220px;height:150px;left:-60px;bottom:-50px"></u>
      </div>
      <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(8,14,24,.8),rgba(8,14,24,.02) 62%)"></div>
      <div class="row" style="position:absolute;top:8px;left:16px;right:16px">
        <div class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff">${icon('back', 18)}</div>
        <div class="sp"></div>
        <div class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff">${icon('more', 18)}</div>
      </div>
      <div style="position:absolute;left:18px;right:18px;bottom:16px;color:#fff">
        <span class="pill" style="background:rgba(255,255,255,.18);color:#fff;height:22px;font-size:10.5px">In 24 days</span>
        <div style="font-size:34px;font-weight:700;letter-spacing:-.04em;margin-top:6px;line-height:1">Lisbon</div>
        <div class="t12" style="margin-top:4px;opacity:.9">12 – 19 July · 2 travellers · 6 nights</div>
      </div>
    </div>
    <div class="pad" style="margin-top:12px">
      <div class="row" style="gap:10px">
        ${[['Nights', '6'], ['Guests', '2'], ['Booking', 'AX92K']].map(([k, v]) => `
        <div class="card" style="flex:1;padding:9px 10px;background:var(--soft);border-color:transparent">
          <div class="t10 up mut w6">${k}</div><div class="t13 w6" style="margin-top:2px">${v}</div>
        </div>`).join('')}
      </div>
      <div class="sec"><h2>Itinerary</h2><a>Edit</a></div>
      ${[
        ['09:40', 'Flight MA 412 · SFO → LIS', 'Meridian Air · Seat 14A · Confirmed', 'play', '#5B8DEF'],
        ['15:10', 'Hotel Aurea, Alfama', 'Check-in from 15:00 · 4 nights', 'pin', '#0E9F6E'],
        ['19:30', 'Dinner at Casa do Mar', 'Reservation for 2 · Ribeira', 'clock', '#E2A03F'],
        ['10:00', 'Tram 28 walking tour', 'Meet at Praça da Figueira · 3h', 'star', '#C0553F'],
      ].map(([t, n, s, ic, c]) => `
      <div class="row" style="gap:12px;padding:9px 0;align-items:flex-start">
        <span class="t11 w6 mut" style="width:38px;padding-top:2px">${t}</span>
        <div style="width:30px;height:30px;border-radius:10px;background:${c}22;display:grid;place-items:center;color:${c}">${icon(ic, 15)}</div>
        <div class="col sp"><span class="t13 w6">${n}</span><span class="t11 mut" style="margin-top:2px">${s}</span></div>
      </div>`).join('')}
      <div class="card" style="margin-top:12px;padding:12px;display:flex;gap:10px;align-items:center">
        <span class="av sq" style="width:34px;height:34px;background:linear-gradient(135deg,#4C7BE0,#2E58B8);font-size:11px">MA</span>
        <div class="col sp"><span class="t12 w6">Boarding pass ready</span><span class="t10 mut" style="margin-top:1px">Opens 24h before departure</span></div>
        <span class="t11 w6 ac">View</span>
      </div>
    </div>
    ${tabbar([['search', 'Explore', false], ['pin', 'Trips', true], ['heart', 'Saved', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'travel-explore', category: 'Travel', name: 'Explore map', mode: 'light',
  html: `<div class="scr" style="${theme('#2563EB', 'light')}">
  ${SB}
  <div class="body" style="position:relative">
    <div class="map" style="height:100%;position:absolute;inset:0">
      <div class="land"></div>
      <div class="water" style="left:-60px;top:-40px;width:220px;height:150px"></div>
      <div class="park" style="left:110px;top:120px;width:120px;height:90px"></div>
      <div class="blk" style="left:24px;top:230px;width:80px;height:70px"></div>
      <div class="blk" style="right:20px;top:260px;width:96px;height:64px"></div>
      <div class="blk" style="left:150px;top:250px;width:70px;height:54px"></div>
      <div class="blk" style="left:40px;top:340px;width:110px;height:80px"></div>
      <div class="blk" style="right:30px;top:370px;width:80px;height:60px"></div>
      <div class="pin" style="left:96px;top:170px"></div>
      <div class="pin sq" style="left:210px;top:214px;border-color:#C0553F"></div>
      <div class="pin" style="left:150px;top:330px;border-color:#0E9F6E"></div>
      <div class="pin sq" style="left:280px;top:300px;border-color:#B8862B"></div>
      <div class="pin" style="left:70px;top:400px;border-color:#2563EB"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(rgba(255,255,255,.95),rgba(255,255,255,0))"></div>
      <div style="position:absolute;left:16px;right:16px;top:6px">
        <div class="row" style="gap:10px">
          <div class="search" style="flex:1;background:#fff;box-shadow:0 3px 12px rgba(15,25,40,.12)">${icon('search', 16)}<span>Search Lisbon</span></div>
          <div class="iconbtn" style="background:#fff;box-shadow:0 3px 12px rgba(15,25,40,.12)">${icon('user', 18)}</div>
        </div>
        <div class="chips" style="margin-top:10px">
          <span class="pill on">All</span><span class="pill" style="background:#fff;box-shadow:0 2px 8px rgba(15,25,40,.1)">Food</span>
          <span class="pill" style="background:#fff;box-shadow:0 2px 8px rgba(15,25,40,.1)">Sights</span>
          <span class="pill" style="background:#fff;box-shadow:0 2px 8px rgba(15,25,40,.1)">Stay</span>
          <span class="pill" style="background:#fff;box-shadow:0 2px 8px rgba(15,25,40,.1)">Nightlife</span>
        </div>
      </div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:0;background:var(--bg);border-radius:24px 24px 0 0;padding:12px 0 0;box-shadow:0 -10px 30px -20px rgba(10,15,25,.5)">
      <div style="width:44px;height:4px;border-radius:99px;background:var(--line);margin:0 auto 12px"></div>
      <div class="pad row"><span class="t15 w7">24 places nearby</span><div class="sp"></div><span class="t11 w6 ac">Map list</span></div>
      <div class="hl pad" style="margin-top:10px;padding-bottom:4px">
        ${[['ph-l', 'Miradouro da Graça', 'Viewpoint · 0.4 mi', '4.8', 'Free'], ['ph-f', 'Casa do Mar', 'Seafood · 0.6 mi', '4.7', '$$$'], ['ph-b', 'Jardim Botânico', 'Garden · 0.9 mi', '4.6', '$6']].map(([ph, n, s, r, p]) => `
        <div class="sq-r">
          <div class="ph ${ph}" style="height:96px;border-radius:14px"></div>
          <div class="t12 w6" style="margin-top:6px">${n}</div>
          <div class="t10 mut" style="margin-top:1px">${s}</div>
          <div class="row" style="gap:5px;margin-top:2px"><span class="t10 w6">★ ${r}</span><span class="t10 mut">· ${p}</span></div>
        </div>`).join('')}
      </div>
      <div class="pad" style="margin-top:6px;padding-bottom:22px">
        <div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--soft)">
          <span style="width:30px;height:30px;border-radius:10px;background:var(--card);display:grid;place-items:center;color:var(--accent)">${icon('pin', 16)}</span>
          <div class="col sp"><span class="t12 w6">Alfama walking route</span><span class="t10 mut">2.4 km · 45 min · 9 stops</span></div>
          ${icon('chev', 15)}
        </div>
      </div>
    </div>
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'travel-pass', category: 'Travel', name: 'Boarding pass', mode: 'dark',
  html: `<div class="scr" style="${theme('#5B8DEF', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="iconbtn">${icon('back', 18)}</div>
      <div class="t15 w6" style="flex:1;text-align:center">Boarding pass</div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="card" style="overflow:hidden;background:linear-gradient(165deg,#182234,#111722);border-color:#26334A">
        <div class="row" style="padding:13px 16px;border-bottom:1px solid rgba(255,255,255,.08)">
          <span class="dot" style="width:9px;height:9px;border-radius:50%;background:#5B8DEF"></span>
          <span class="t12 w6">Meridian Air</span>
          <div class="sp"></div>
          <span class="t10 mut">Economy · Light</span>
        </div>
        <div style="padding:16px 16px 10px">
          <div class="row" style="align-items:flex-start">
            <div class="col"><span class="w7" style="font-size:32px;letter-spacing:-.04em;line-height:1">SFO</span><span class="t10 mut" style="margin-top:3px">San Francisco</span></div>
            <div class="col" style="flex:1;align-items:center;padding-top:8px">
              <div style="position:relative;width:100%;height:2px;background:rgba(255,255,255,.18)">
                <i style="position:absolute;left:0;top:-3px;width:8px;height:8px;border-radius:50%;background:#5B8DEF"></i>
                <i style="position:absolute;right:0;top:-3px;width:8px;height:8px;border-radius:50%;background:#5B8DEF"></i>
                <i style="position:absolute;left:50%;top:-9px;transform:translateX(-50%);width:20px;height:20px;border-radius:50%;background:#111722;display:grid;place-items:center;font-size:11px;color:#8FB4FF">✈</i>
              </div>
              <span class="t10 mut" style="margin-top:9px">6h 12m · Nonstop</span>
            </div>
            <div class="col" style="align-items:flex-end"><span class="w7" style="font-size:32px;letter-spacing:-.04em;line-height:1">JFK</span><span class="t10 mut" style="margin-top:3px">New York</span></div>
          </div>
          <div class="row" style="margin-top:14px">
            <div class="col"><span class="t10 up mut w6">Date</span><span class="t13 w6" style="margin-top:2px">Fri, 12 Jun</span></div>
            <div class="col" style="margin-left:auto;align-items:center"><span class="t10 up mut w6">Boards</span><span class="t13 w6" style="margin-top:2px">6:25 AM</span></div>
            <div class="col" style="margin-left:auto;align-items:flex-end"><span class="t10 up mut w6">Departs</span><span class="t13 w6" style="margin-top:2px">7:05 AM</span></div>
          </div>
        </div>
        <div style="position:relative;height:0;border-top:1px dashed rgba(255,255,255,.16);margin:6px 0 0">
          <span style="position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--bg)"></span>
          <span style="position:absolute;right:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--bg)"></span>
        </div>
        <div class="row" style="padding:16px 16px 6px;gap:0">
          ${[['Gate', 'B24'], ['Seat', '14A'], ['Zone', '2'], ['Class', 'Light']].map(([k, v]) => `
          <div class="col" style="flex:1"><span class="t10 up mut w6">${k}</span><span class="t15 w7" style="margin-top:2px">${v}</span></div>`).join('')}
        </div>
        <div class="row" style="padding:10px 16px 18px;gap:16px;align-items:center">
          <div style="background:#fff;padding:7px;border-radius:8px">${QR(5, 84, '#0B0D10')}</div>
          <div class="col sp" style="gap:6px">
            <span class="t10 mut">MA 214 · SFOJFK · 12JUN</span>
            ${BARCODE(30, 40)}
            <span class="t10 mut" style="letter-spacing:.14em">0062 1180 4429</span>
          </div>
        </div>
      </div>
      <div class="sec"><h2>Trip details</h2></div>
      <div class="col" style="gap:0">
        <div class="kv"><span class="k">Booking reference</span><span class="w6">AX92KD</span></div>
        <div class="kv"><span class="k">Passenger</span><span class="w6">A. Rivera</span></div>
        <div class="kv"><span class="k">Baggage</span><span class="w6">1 × 23 kg checked</span></div>
        <div class="kv"><span class="k">Terminal</span><span class="w6">International A · Gate B24</span></div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px">
        <div class="btn ghost" style="flex:1;height:44px;font-size:14px">Add to Wallet</div>
        <div class="btn" style="flex:1;height:44px;font-size:14px;background:var(--accent);color:#fff">Check in</div>
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});
/* ==========================================================================
   HEALTH & FITNESS — accent rose
   ========================================================================== */

SCREENS.push({
  id: 'health-today', category: 'Health & fitness', name: 'Today', mode: 'light',
  html: `<div class="scr" style="${theme('#E11D48', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><h1>Today</h1><div class="sub">Friday, 20 December</div></div>
      <div class="sp"></div>
      <div class="iconbtn">${icon('plus', 18)}</div>
      <span class="av" style="background:linear-gradient(135deg,#E27A8C,#B03A50)">AR</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:16px">
        <div class="row" style="gap:18px">
          <div style="position:relative;width:132px;height:132px;flex:0 0 auto">
            <div class="ring" style="position:absolute;inset:0;--p:76%"></div>
            <div class="ring" style="position:absolute;inset:15px;--p:58%;--accent:#4FA8D8"></div>
            <div class="ring" style="position:absolute;inset:30px;--p:88%;--accent:#E2A03F"></div>
            <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">
              <div><div class="t10 up mut w6">Move</div><div class="w7" style="font-size:19px;margin-top:1px">512</div><div class="t10 mut">of 600</div></div>
            </div>
          </div>
          <div class="col sp" style="gap:11px">
            <div class="row"><span class="dot" style="background:#E11D48"></span><div class="col sp"><span class="t11 mut">Move</span><span class="t13 w6">512 / 600 kcal</span></div></div>
            <div class="row"><span class="dot" style="background:#4FA8D8"></span><div class="col sp"><span class="t11 mut">Exercise</span><span class="t13 w6">32 / 30 min</span></div></div>
            <div class="row"><span class="dot" style="background:#E2A03F"></span><div class="col sp"><span class="t11 mut">Stand</span><span class="t13 w6">9 / 12 hours</span></div></div>
            <div class="row"><span class="dot" style="background:#C9CED6"></span><div class="col sp"><span class="t11 mut">Steps</span><span class="t13 w6">8,432</span></div></div>
          </div>
        </div>
      </div>
      <div class="card" style="margin-top:12px;padding:14px">
        <div class="row"><span class="t12 w6">Steps this week</span><div class="sp"></div><span class="t11 mut">Avg 7,840</span></div>
        <div class="row" style="align-items:baseline;gap:6px;margin-top:4px"><span class="w7" style="font-size:24px;letter-spacing:-.03em">8,432</span><span class="t11 mut">today</span></div>
        <div style="margin-top:10px;position:relative">
          <div class="gl" style="height:56px"><u></u><u></u><u></u></div>
          ${bars([58, 74, 41, 88, 66, 92, 54], { h: 56, on: [5] })}
        </div>
        <div class="row" style="justify-content:space-between;margin-top:6px">
          ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `<span class="t10 ${i === 5 ? 'w7' : 'mut'}">${d}</span>`).join('')}
        </div>
      </div>
      <div class="grid2" style="margin-top:12px">
        <div class="card" style="padding:13px">
          <div class="row"><span class="t11 mut">Sleep</span><div class="sp"></div><span style="color:#5B7CFA">${icon('clock', 15)}</span></div>
          <div class="w7" style="font-size:20px;margin-top:6px;letter-spacing:-.03em">7h 42m</div>
          <div class="t10 mut" style="margin-top:2px">Score 84 · Good</div>
          <div class="bar thin" style="margin-top:9px"><i style="width:84%;background:#5B7CFA"></i></div>
        </div>
        <div class="card" style="padding:13px">
          <div class="row"><span class="t11 mut">Weight</span><div class="sp"></div><span style="color:#0E9F6E">${icon('trend', 15)}</span></div>
          <div class="w7" style="font-size:20px;margin-top:6px;letter-spacing:-.03em">68.4 kg</div>
          <div class="t10" style="margin-top:2px;color:#0E9F6E">−0.6 kg this month</div>
          <div class="bar thin" style="margin-top:9px"><i style="width:62%;background:#0E9F6E"></i></div>
        </div>
      </div>
      <div class="sec"><h2>Activity</h2><a>See all</a></div>
      <div class="li" style="padding-top:4px">
        <span style="width:36px;height:36px;border-radius:12px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('flame', 17)}</span>
        <div class="sp col"><span class="ttl">Morning run</span><span class="sub">5.2 km · 28:14 · 6:40 AM</span></div>
        <span class="val">412 kcal</span>
      </div>
      <div class="li">
        <span style="width:36px;height:36px;border-radius:12px;background:#EEF3FF;display:grid;place-items:center;color:#4F6FD9">${icon('heart', 17)}</span>
        <div class="sp col"><span class="ttl">Strength · Upper body</span><span class="sub">32 min · 7:15 AM</span></div>
        <span class="val">186 kcal</span>
      </div>
    </div>
    ${tabbar([['home', 'Today', true], ['chart', 'Trends', false], ['flame', 'Workouts', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'health-workouts', category: 'Health & fitness', name: 'Workout list', mode: 'dark',
  html: `<div class="scr" style="${theme('#FB4E6D', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Workouts</h1><div class="sp"></div>
      <div class="iconbtn">${icon('list', 18)}</div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="card" style="padding:14px 16px">
        <div class="row">
          ${[['This week', '4'], ['Duration', '2h 48m'], ['Calories', '1,240']].map(([k, v], i) => `
          <div class="col ${i ? 'sp' : ''}" style="${i ? 'align-items:center' : ''}">
            <span class="t10 up mut w6">${k}</span>
            <span class="t17 w7" style="margin-top:3px">${v}</span>
          </div>`).join('')}
        </div>
        <div class="bar" style="margin-top:12px"><i style="width:64%"></i></div>
        <div class="row" style="margin-top:6px"><span class="t10 mut">Weekly goal 4 of 5</span><div class="sp"></div><span class="t10" style="color:var(--accent)">1 more to go</span></div>
      </div>
      <div class="sec"><h2>Recent</h2><a>Filter</a></div>
      ${[
        ['flame', 'Morning run', 'Today · 6:40 AM', '5.2 km', '28:14', '412 kcal', '#FB4E6D'],
        ['heart', 'Upper body strength', 'Today · 7:15 AM', '8 sets', '32:05', '186 kcal', '#5B7CFA'],
        ['pin', 'Riverside ride', 'Wed · 5:52 PM', '18.4 km', '46:20', '388 kcal', '#0E9F6E'],
        ['clock', 'Interval run', 'Tue · 6:30 AM', '6.0 km', '31:48', '454 kcal', '#E2A03F'],
        ['star', 'Mobility flow', 'Mon · 8:10 PM', '—', '18:00', '62 kcal', '#8C93A0'],
      ].map(([ic, n, d, a, b, c, col]) => `
      <div class="row" style="gap:12px;padding:11px 0;border-bottom:1px solid var(--line)">
        <span style="width:40px;height:40px;border-radius:13px;background:${col}22;display:grid;place-items:center;color:${col}">${icon(ic, 18)}</span>
        <div class="sp col"><span class="t13 w6">${n}</span><span class="t11 mut" style="margin-top:2px">${d}</span></div>
        <div class="col" style="align-items:flex-end"><span class="t12 w6">${a}</span><span class="t10 mut" style="margin-top:2px">${b} · ${c}</span></div>
      </div>`).join('')}
      <div class="card" style="margin-top:14px;padding:14px;background:linear-gradient(160deg,#1B1520,#12131A);border-color:#2A2330">
        <div class="row"><span class="t12 w6">Today's plan</span><div class="sp"></div><span class="t10 mut">2 of 3 done</span></div>
        <div class="col" style="gap:8px;margin-top:10px">
          ${[['Warm-up mobility', true], ['Interval run · 6 × 400 m', true], ['Cool-down stretch', false]].map(([n, done]) => `
          <div class="row" style="gap:9px"><span class="chk ${done ? 'on' : ''}" style="width:17px;height:17px;border-radius:6px"></span><span class="t12 ${done ? 'mut' : 'w6'}" style="${done ? 'text-decoration:line-through' : ''}">${n}</span></div>`).join('')}
        </div>
      </div>
    </div>
    ${tabbar([['home', 'Today', false], ['chart', 'Trends', false], ['flame', 'Workouts', true], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'health-detail', category: 'Health & fitness', name: 'Run detail', mode: 'light',
  html: `<div class="scr" style="${theme('#E11D48', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:8px">
      <div class="iconbtn">${icon('back', 18)}</div>
      <div class="col" style="flex:1;align-items:center"><span class="t15 w6">Morning run</span><span class="t10 mut">Today · 6:40 AM</span></div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="map" style="height:186px;border-radius:18px">
        <div class="land"></div>
        <div class="park" style="left:20px;top:26px;width:96px;height:64px"></div>
        <div class="blk" style="right:26px;top:34px;width:80px;height:56px"></div>
        <div class="water" style="left:110px;bottom:-24px;width:180px;height:90px"></div>
        <div class="route" style="left:44px;top:120px;width:110px;transform:rotate(-22deg)"></div>
        <div class="route" style="left:146px;top:80px;width:96px;transform:rotate(-62deg)"></div>
        <div class="route" style="left:230px;top:64px;width:64px;transform:rotate(-8deg)"></div>
        <div class="pin" style="left:44px;top:122px"></div>
        <div class="pin" style="left:292px;top:56px;border-color:#0E1116"></div>
      </div>
      <div class="row" style="margin-top:14px">
        <div class="col"><span class="t10 up mut w6">Distance</span><span class="mid" style="margin-top:2px">5.2<span class="t13 mut"> km</span></span></div>
        <div class="sp"></div>
        <div class="col" style="align-items:center"><span class="t10 up mut w6">Time</span><span class="mid" style="margin-top:2px">28:14</span></div>
        <div class="sp"></div>
        <div class="col" style="align-items:flex-end"><span class="t10 up mut w6">Pace</span><span class="mid" style="margin-top:2px">5:25<span class="t13 mut">/km</span></span></div>
      </div>
      <div class="grid3" style="margin-top:14px;gap:10px">
        ${[['Avg HR', '148 bpm'], ['Calories', '412'], ['Elevation', '62 m'], ['Cadence', '172 spm'], ['Stride', '1.12 m'], ['Effort', 'Moderate']].map(([k, v]) => `
        <div class="card" style="padding:9px 10px"><div class="t10 up mut w6">${k}</div><div class="t13 w6" style="margin-top:2px">${v}</div></div>`).join('')}
      </div>
      <div class="sec"><h2>Splits</h2><a>Per km</a></div>
      <div style="position:relative">
        <div class="gl" style="height:66px"><u></u><u></u><u></u></div>
        ${bars([62, 74, 68, 82, 88, 71], { h: 66, on: [3] })}
      </div>
      <div class="row" style="justify-content:space-between;margin-top:6px">
        ${['1 km', '2 km', '3 km', '4 km', '5 km', '0.2'].map((d, i) => `<span class="t10 ${i === 3 ? 'w7' : 'mut'}">${d}</span>`).join('')}
      </div>
      <div class="sec"><h2>Heart rate zones</h2></div>
      <div class="col" style="gap:9px">
        ${[['Z1', 'Recovery', 8, '#C9CED6'], ['Z2', 'Aerobic', 34, '#4FA8D8'], ['Z3', 'Tempo', 41, '#E2A03F'], ['Z4', 'Threshold', 17, '#E11D48']].map(([z, n, p, c]) => `
        <div class="row" style="gap:10px">
          <span class="t10 w7 mut" style="width:18px">${z}</span>
          <span class="t11" style="width:64px">${n}</span>
          <div class="bar thin sp"><i style="width:${p}%;background:${c}"></i></div>
          <span class="t10 w6" style="width:30px;text-align:right">${p}%</span>
        </div>`).join('')}
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});

SCREENS.push({
  id: 'health-sleep', category: 'Health & fitness', name: 'Sleep data', mode: 'dark',
  html: `<div class="scr" style="${theme('#6E8BFF', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Sleep</h1><div class="sp"></div>
      <span class="pill">Last night ▾</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:16px">
        <div class="row" style="gap:16px">
          <div class="col">
            <span class="t11 up mut w6">Time asleep</span>
            <div class="w7" style="font-size:34px;letter-spacing:-.04em;margin-top:4px;line-height:1">7h 42m</div>
            <span class="t11 mut" style="margin-top:4px">In bed 8h 05m · 11:12 – 7:17</span>
          </div>
          <div class="sp"></div>
          <div class="ring" style="width:74px;height:74px;flex:0 0 auto;--p:84%">
            <div class="in"><div style="text-align:center"><div class="t17 w7">84</div><div class="t10 mut">score</div></div></div>
          </div>
        </div>
        <div style="margin-top:16px">
          <div style="display:flex;align-items:flex-end;gap:2px;height:74px">
            ${[18, 26, 34, 62, 78, 46, 30, 24, 58, 84, 66, 38, 22, 18, 44, 72, 88, 60, 34, 26, 52, 76, 58, 30, 20, 40, 64, 48, 26, 16].map((h, i) => {
              const c = h > 70 ? '#3E4FA8' : h > 45 ? '#6E8BFF' : h > 26 ? '#9BB0FF' : '#E0607F';
              return `<i style="flex:1;height:${h}%;background:${c};border-radius:2px;display:block"></i>`;
            }).join('')}
          </div>
          <div class="row" style="justify-content:space-between;margin-top:6px">
            ${['11 PM', '1 AM', '3 AM', '5 AM', '7 AM'].map(h => `<span class="t10 mut">${h}</span>`).join('')}
          </div>
        </div>
      </div>
      <div class="sec"><h2>Stages</h2></div>
      <div class="col" style="gap:10px">
        ${[['Awake', '23m', 5, '#E0607F'], ['REM', '1h 48m', 23, '#6E8BFF'], ['Light', '4h 12m', 55, '#9BB0FF'], ['Deep', '1h 19m', 17, '#3E4FA8']].map(([n, t, p, c]) => `
        <div class="row" style="gap:10px">
          <span class="dot" style="background:${c}"></span>
          <span class="t12 sp">${n}</span>
          <span class="t12 w6">${t}</span>
          <span class="t10 mut" style="width:34px;text-align:right">${p}%</span>
        </div>`).join('')}
      </div>
      <div class="sec"><h2>This week</h2><a>Trends</a></div>
      <div style="position:relative">
        <div class="gl" style="height:62px"><u></u><u></u><u></u></div>
        ${bars([74, 62, 88, 54, 79, 91, 66], { h: 62, on: [5] })}
      </div>
      <div class="row" style="justify-content:space-between;margin-top:6px">
        ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `<span class="t10 ${i === 5 ? 'w7' : 'mut'}">${d}</span>`).join('')}
      </div>
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:30px;height:30px;border-radius:10px;background:rgba(110,139,255,.16);display:grid;place-items:center;color:var(--accent)">${icon('clock', 16)}</span>
        <div class="col sp"><span class="t12 w6">Bedtime 11:12 PM</span><span class="t10 mut" style="margin-top:1px">18 min later than your 7-day average</span></div>
        <span class="t11 w6 ac">Fix</span>
      </div>
    </div>
    ${tabbar([['home', 'Today', false], ['chart', 'Trends', true], ['flame', 'Workouts', false], ['user', 'Profile', false]])}
  </div>
  ${HOME}
</div>`
});
/* ==========================================================================
   SOCIAL & CHAT — accent sky
   ========================================================================== */

const bubble = (txt, out, extra = '') => `<div style="display:flex;${out ? 'justify-content:flex-end' : ''}">
  <div style="max-width:262px;padding:9px 12px;border-radius:${out ? '16px 16px 5px 16px' : '16px 16px 16px 5px'};
    font-size:13.5px;line-height:1.35;${out ? 'background:var(--accent);color:#fff' : 'background:var(--soft)'}${extra}">${txt}</div>
</div>`;

SCREENS.push({
  id: 'social-chats', category: 'Social & chat', name: 'Chat list', mode: 'light',
  html: `<div class="scr" style="${theme('#0EA5E9', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Chats</h1><div class="sp"></div>
      <div class="iconbtn">${icon('cam', 18)}</div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="search">${icon('search', 16)}<span>Search messages and people</span></div>
      <div class="row" style="gap:8px;margin-top:12px">
        <span class="pill on">All</span><span class="pill">Unread 4</span><span class="pill">Groups</span><span class="pill">Archived</span>
      </div>
      <div class="li" style="padding-top:12px">
        <div style="position:relative"><span class="av" style="background:linear-gradient(135deg,#3E8FD0,#23618F)">NP</span>
          <span style="position:absolute;right:0;bottom:0;width:10px;height:10px;border-radius:50%;background:#22C55E;border:2px solid var(--bg)"></span></div>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Nina Patel</span><span class="t10 mut">2m</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">Sent you the deck for tomorrow</span>
            <span style="min-width:18px;height:18px;border-radius:99px;background:var(--accent);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 5px">2</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#3F8F6B,#255F47)">TM</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Theo Marsh</span><span class="t10 mut">18m</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">That works — see you at 7</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#C0553F,#8A3225)">IC</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Iris Chen</span><span class="t10 mut">1h</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">📷 Photo</span>
            <span style="min-width:18px;height:18px;border-radius:99px;background:var(--accent);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 5px">1</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#8C6BB1,#5B4179)">SO</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Sam Okafor</span><span class="t10 mut">3h</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">Voice note · 0:42</span>
            <span style="min-width:18px;height:18px;border-radius:99px;background:var(--accent);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 5px">1</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#B8862B,#8A5F14)">LW</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Lena Wolf</span><span class="t10 mut">Yesterday</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">You: I'll bring the projector</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#4A7C8C,#2C5361)">DR</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Diego Ramos</span><span class="t10 mut">Yesterday</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">Reacted ❤️ to your message</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#6E7B8B,#3C4654)">DS</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Design standup</span><span class="t10 mut">Yesterday</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">Ava: notes are in the doc</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av" style="background:linear-gradient(135deg,#A34A72,#6E2C4C)">RB</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Ruth Bello</span><span class="t10 mut">Mon</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">Thanks for the intro!</span></div>
        </div>
      </div>
      <div class="li">
        <span class="av sq" style="background:linear-gradient(135deg,#4F6B45,#31432A)">TR</span>
        <div class="sp col"><div class="row"><span class="ttl sp ell">Trail crew</span><span class="t10 mut">Sun</span></div>
          <div class="row" style="margin-top:1px"><span class="sub sp ell" style="margin:0;color:var(--fg2)">7 members · Sam: 6am start?</span></div>
        </div>
      </div>
    </div>
    ${tabbar([['chat', 'Chats', true], ['search', 'Explore', false], ['heart', 'Activity', false], ['user', 'You', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'social-thread', category: 'Social & chat', name: 'Conversation', mode: 'light',
  html: `<div class="scr" style="${theme('#0EA5E9', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:10px;border-bottom:1px solid var(--line)">
      <div class="iconbtn plain">${icon('back', 20)}</div>
      <span class="av sm" style="background:linear-gradient(135deg,#3E8FD0,#23618F)">NP</span>
      <div class="col sp"><span class="t13 w6">Nina Patel</span><span class="t10" style="color:#22C55E">online</span></div>
      <div class="iconbtn plain">${icon('user', 20)}</div>
      <div class="iconbtn plain">${icon('plus', 20)}</div>
    </div>
    <div class="pad" style="flex:1;padding-top:12px;display:flex;flex-direction:column;gap:10px">
      <div class="row" style="justify-content:center"><span class="pill" style="height:20px;font-size:10px">Today</span></div>
      ${bubble('Morning! Did the deck land in your inbox?', false)}
      ${bubble('Just opened it. The new pricing slide is much clearer.', true)}
      <div style="display:flex;justify-content:flex-end"><span class="t10 mut">9:12 AM · Read</span></div>
      ${bubble('Great. I moved the retention chart up so it reads before the numbers.', false)}
      <div style="display:flex"><div class="ph ph-l" style="width:212px;height:142px;border-radius:16px"><b style="width:80px;height:80px;right:-16px;top:-18px"></b></div></div>
      ${bubble('Looks sharp. Can we push the review to 2pm?', true)}
      ${bubble('2pm works. I\'ll send an invite to the three of us.', false)}
      <div class="row" style="gap:6px;margin-top:-2px">
        <span class="pill" style="height:24px;font-size:11px">👍 2</span>
        <span class="pill" style="height:24px;font-size:11px">🔥 1</span>
      </div>
      ${bubble('Also — the board wants a one-pager on the launch. Same deck or new doc?', false)}
      <div style="display:flex;gap:5px;align-items:center;padding:8px 12px;border-radius:16px;background:var(--soft);width:56px">
        <i style="width:5px;height:5px;border-radius:50%;background:var(--muted)"></i>
        <i style="width:5px;height:5px;border-radius:50%;background:var(--muted);opacity:.7"></i>
        <i style="width:5px;height:5px;border-radius:50%;background:var(--muted);opacity:.4"></i>
      </div>
    </div>
    <div class="pad" style="padding-top:10px;padding-bottom:24px;border-top:1px solid var(--line);background:var(--bg)">
      <div class="row" style="gap:10px">
        <div class="iconbtn">${icon('plus', 20)}</div>
        <div class="row" style="flex:1;height:40px;border-radius:20px;background:var(--soft);padding:0 14px">
          <span class="t12 mut sp">Message</span>
          <span style="color:var(--muted)">${icon('cam', 18)}</span>
        </div>
        <div class="iconbtn" style="background:var(--accent);color:#fff">${icon('send', 18)}</div>
      </div>
    </div>
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'social-feed', category: 'Social & chat', name: 'Feed post', mode: 'dark',
  html: `<div class="scr" style="${theme('#38BDF8', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:6px">
      <div style="font-size:24px;font-weight:700;letter-spacing:-.04em">Loop</div>
      <div class="sp"></div>
      <div class="iconbtn">${icon('heart', 18)}</div>
      <div class="iconbtn">${icon('chat', 18)}</div>
    </div>
    <div class="pad">
      <div class="row" style="gap:12px">
        ${[['NP', '#3E8FD0'], ['TM', '#3F8F6B'], ['IC', '#C0553F'], ['LW', '#B8862B'], ['SO', '#8C6BB1']].map(([t, c], i) => `
        <div class="col" style="align-items:center;gap:5px">
          <div style="padding:2px;border-radius:50%;background:${i === 0 ? 'var(--accent)' : 'var(--line)'}">
            <span class="av" style="width:48px;height:48px;border:2.5px solid var(--bg);background:${c}">${t}</span>
          </div>
          <span class="t10 mut">${['You', 'Theo', 'Iris', 'Lena', 'Sam'][i]}</span>
        </div>`).join('')}
      </div>
      <div class="card" style="margin-top:14px;overflow:hidden;border-radius:18px">
        <div class="row" style="padding:11px 12px">
          <span class="av sm" style="background:linear-gradient(135deg,#C0553F,#8A3225)">IC</span>
          <div class="col sp"><span class="t12 w6">Iris Chen</span><span class="t10 mut">Lisbon, Portugal · 2h</span></div>
          <span style="color:var(--muted)">${icon('more', 18)}</span>
        </div>
        <div class="ph ph-l" style="height:268px;border-radius:0">
          <b style="width:150px;height:150px;right:-30px;top:-30px"></b>
          <u style="width:220px;height:120px;left:-40px;bottom:-40px"></u>
          <div style="position:absolute;left:12px;bottom:12px" class="pill">Alfama · 35 mm</div>
        </div>
        <div style="padding:10px 12px 12px">
          <div class="row" style="gap:16px">
            <span style="color:#FB5E7E">${icon('heart', 22)}</span>
            <span>${icon('chat', 21)}</span>
            <span>${icon('send', 21)}</span>
            <div class="sp"></div>
            <span>${icon('bag', 20)}</span>
          </div>
          <div class="t12 w6" style="margin-top:9px">2,148 likes</div>
          <div class="t12" style="margin-top:4px;line-height:1.4"><span class="w6">iris.chen</span> <span class="mut">Rooftops, tile work and the slowest espresso of my life. Back Sunday.</span></div>
          <div class="t11 mut" style="margin-top:6px">View all 86 comments</div>
        </div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px">
        <span class="av sm" style="background:linear-gradient(135deg,#3F8F6B,#255F47)">TM</span>
        <div class="col sp"><span class="t12 w6">Theo Marsh</span><span class="t11 mut" style="margin-top:1px">Anyone up for the night market on Friday?</span></div>
        <span class="t10 mut">5m</span>
      </div>
    </div>
    ${tabbar([['home', 'Feed', true], ['search', 'Search', false], ['plus', 'Create', false], ['bell', 'Alerts', false], ['user', 'You', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'social-profile', category: 'Social & chat', name: 'Profile', mode: 'light',
  html: `<div class="scr" style="${theme('#0EA5E9', 'light')}">
  ${SB}
  <div class="body">
    <div style="position:relative">
      <div class="ph ph-d" style="height:104px;border-radius:0">
        <b style="width:140px;height:140px;right:-20px;top:-40px"></b>
        <u style="width:180px;height:100px;left:-40px;bottom:-30px"></u>
      </div>
      <div class="row" style="position:absolute;top:8px;left:14px;right:14px">
        <div class="iconbtn" style="background:rgba(255,255,255,.24);color:#fff">${icon('back', 18)}</div>
        <div class="sp"></div>
        <div class="iconbtn" style="background:rgba(255,255,255,.24);color:#fff">${icon('more', 18)}</div>
      </div>
      <div style="position:absolute;left:18px;bottom:-34px">
        <span class="av lg" style="width:76px;height:76px;font-size:22px;border:3px solid var(--bg);background:linear-gradient(135deg,#3E8FD0,#23618F)">AR</span>
      </div>
    </div>
    <div class="pad" style="padding-top:40px">
      <div class="row">
        <div class="col"><span class="t17 w7">Alex Rivera</span><span class="t12 mut" style="margin-top:1px">@alexrivera · Brooklyn</span></div>
        <div class="sp"></div>
        <span class="pill on" style="height:32px;padding:0 14px">Follow</span>
        <span class="pill" style="height:32px;padding:0 12px">Message</span>
      </div>
      <div class="t12" style="margin-top:8px;line-height:1.45;color:var(--fg2)">Product designer. Building small tools for people who write. Long walks, film cameras, too much coffee.</div>
      <div class="row" style="margin-top:12px">
        ${[['284', 'Posts'], ['12.4k', 'Followers'], ['318', 'Following']].map(([v, k], i) => `
        <div class="col" style="${i ? 'margin-left:22px' : ''}"><span class="t15 w7">${v}</span><span class="t10 mut">${k}</span></div>`).join('')}
      </div>
      <div class="row" style="gap:12px;margin-top:12px">
        ${[['ph-a', 'Lisbon'], ['ph-b', 'Trails'], ['ph-e', 'Studio'], ['ph-k', 'Coffee']].map(([ph, n]) => `
        <div class="col" style="align-items:center;gap:5px">
          <div class="ph ${ph}" style="width:48px;height:48px;border-radius:50%;padding:2px;background-clip:content-box"></div>
          <span class="t10 mut">${n}</span>
        </div>`).join('')}
      </div>
      <div class="row" style="margin-top:12px;border-bottom:1px solid var(--line);padding-bottom:8px">
        <span class="t12 w6 sp" style="text-align:center">Posts</span>
        <span class="t12 mut sp" style="text-align:center">Reels</span>
        <span class="t12 mut sp" style="text-align:center">Saved</span>
      </div>
      <div class="grid3" style="margin-top:8px">
        ${['ph-l', 'ph-f', 'ph-b', 'ph-a', 'ph-e', 'ph-c', 'ph-h', 'ph-k', 'ph-j'].map(ph => `<div class="ph ${ph}" style="aspect-ratio:1;border-radius:6px"></div>`).join('')}
      </div>
    </div>
    ${tabbar([['home', 'Feed', false], ['search', 'Search', false], ['plus', 'Create', false], ['bell', 'Alerts', false], ['user', 'You', true]])}
  </div>
  ${HOME}
</div>`
});
/* ==========================================================================
   MUSIC & AUDIO — accent amber
   ========================================================================== */

const track = (i, name, artist, dur, opts = {}) => `
  <div class="row" style="gap:12px;padding:9px 0;${opts.on ? 'background:var(--accent-soft);margin:0 -10px;padding:9px 10px;border-radius:10px' : ''}">
    <span class="t11 mut" style="width:16px;text-align:center">${opts.playing ? '<span style="display:inline-flex;gap:2px;align-items:flex-end;height:11px"><i style="width:2px;height:11px;background:var(--accent);display:block"></i><i style="width:2px;height:6px;background:var(--accent);display:block"></i><i style="width:2px;height:9px;background:var(--accent);display:block"></i></span>' : i}</span>
    <div class="col sp"><span class="t12 ${opts.on ? 'w6' : ''}" style="${opts.on ? 'color:var(--accent)' : ''}">${name}</span><span class="t10 mut" style="margin-top:1px">${artist}</span></div>
    <span class="t10 mut">${dur}</span>
    <span style="color:var(--muted)">${icon('more', 16)}</span>
  </div>`;

SCREENS.push({
  id: 'music-player', category: 'Music & audio', name: 'Now playing', mode: 'dark',
  html: `<div class="scr" style="${theme('#F5A524', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:4px">
      <div class="iconbtn plain">${icon('dn', 20)}</div>
      <div class="col" style="flex:1;align-items:center">
        <span class="t10 up mut w6">Playing from playlist</span>
        <span class="t12 w6" style="margin-top:1px">Late Night Drive</span>
      </div>
      <div class="iconbtn plain">${icon('more', 20)}</div>
    </div>
    <div class="pad" style="margin-top:10px">
      <div class="ph ph-g" style="height:318px;border-radius:22px">
        <b style="width:220px;height:220px;left:50%;top:50%;margin:-110px 0 0 -110px;background:rgba(245,165,36,.32)"></b>
        <u style="width:260px;height:260px;left:50%;top:50%;margin:-130px 0 0 -130px;background:rgba(0,0,0,.28);border-radius:50%"></u>
        <div style="position:absolute;inset:0;display:grid;place-items:center">
          <div style="width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,255,255,.35);display:grid;place-items:center">
            <div style="width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.75)"></div>
          </div>
        </div>
        <div style="position:absolute;left:14px;top:14px" class="pill" >Hi-Res · Lossless</div>
      </div>
      <div class="row" style="margin-top:18px">
        <div class="col sp"><span class="t17 w7">Neon Coastline</span><span class="t12 mut" style="margin-top:2px">Halcyon Hours · 2026</span></div>
        <div class="iconbtn" style="background:var(--accent-soft);color:var(--accent)">${icon('heart', 19)}</div>
      </div>
      <div style="margin-top:16px">
        <div class="bar" style="height:4px"><i style="width:38%"></i></div>
        <div class="row" style="margin-top:6px"><span class="t10 mut">1:24</span><div class="sp"></div><span class="t10 mut">3:42</span></div>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:14px;padding:0 6px">
        <span style="color:var(--muted)">${icon('list', 20)}</span>
        <span>${icon('back', 24)}</span>
        <div style="width:60px;height:60px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:#141414">${icon('play', 26)}</div>
        <span>${icon('chev', 24)}</span>
        <span style="color:var(--accent)">${icon('chat', 20)}</span>
      </div>
      <div class="sec" style="padding-bottom:4px"><h2>Up next</h2><a>Queue</a></div>
      <div class="row" style="gap:11px;padding:7px 0">
        <div class="ph ph-j" style="width:38px;height:38px;border-radius:9px"></div>
        <div class="col sp"><span class="t12 w6">Slow Machines</span><span class="t10 mut" style="margin-top:1px">Halcyon Hours</span></div>
        <span class="t10 mut">4:08</span>
      </div>
      <div class="row" style="gap:11px;padding:7px 0">
        <div class="ph ph-c" style="width:38px;height:38px;border-radius:9px"></div>
        <div class="col sp"><span class="t12 w6">Harbour Lights</span><span class="t10 mut" style="margin-top:1px">Mira Voss</span></div>
        <span class="t10 mut">3:15</span>
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});

SCREENS.push({
  id: 'music-library', category: 'Music & audio', name: 'Library', mode: 'light',
  html: `<div class="scr" style="${theme('#D97706', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Library</h1><div class="sp"></div>
      <div class="iconbtn">${icon('search', 18)}</div>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="seg"><span class="on">Playlists</span><span>Artists</span><span>Albums</span></div>
      <div class="sec" style="padding-top:14px"><h2>Recently played</h2><a>See all</a></div>
      <div class="hl" style="gap:12px">
        ${[['ph-g', 'Late Night Drive', '42 songs'], ['ph-d', 'Sunday Kitchen', '18 songs'], ['ph-c', 'Deep Focus', '76 songs']].map(([ph, n, s]) => `
        <div class="sq-r">
          <div class="ph ${ph}" style="height:118px;border-radius:14px"><b style="width:70px;height:70px;left:50%;top:50%;margin:-35px 0 0 -35px;background:rgba(255,255,255,.14)"></b></div>
          <div class="t12 w6" style="margin-top:7px">${n}</div>
          <div class="t10 mut" style="margin-top:1px">${s}</div>
        </div>`).join('')}
      </div>
      <div class="sec"><h2>Your playlists</h2><a>New</a></div>
      ${[['ph-f', 'Morning Coffee', '24 songs · 1h 32m'], ['ph-b', 'Trail Runs', '31 songs · 2h 04m'], ['ph-j', 'Basement Tape', '12 songs · 48m'], ['ph-i', 'Slow Sunday', '19 songs · 1h 11m']].map(([ph, n, s]) => `
      <div class="row" style="gap:12px;padding:8px 0;border-bottom:1px solid var(--line)">
        <div class="ph ${ph}" style="width:52px;height:52px;border-radius:11px"></div>
        <div class="col sp"><span class="t13 w6">${n}</span><span class="t10 mut" style="margin-top:2px">${s}</span></div>
        ${icon('chev', 15)}
      </div>`).join('')}
      <div class="sec"><h2>Artists</h2><a>See all</a></div>
      <div class="row" style="gap:14px">
        ${[['HV', '#8C6BB1'], ['MV', '#3E8FD0'], ['KD', '#C0553F'], ['AO', '#3F8F6B']].map(([t, c]) => `
        <div class="col" style="align-items:center;gap:6px">
          <span class="av" style="width:58px;height:58px;font-size:16px;background:${c}">${t}</span>
          <span class="t10 mut">${t === 'HV' ? 'Halcyon' : t === 'MV' ? 'Mira Voss' : t === 'KD' ? 'Kade' : 'Aster'}</span>
        </div>`).join('')}
      </div>
    </div>
    ${tabbar([['home', 'Home', false], ['search', 'Search', false], ['music', 'Library', true], ['user', 'You', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'music-playlist', category: 'Music & audio', name: 'Playlist', mode: 'dark',
  html: `<div class="scr" style="${theme('#F5A524', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:8px">
      <div class="iconbtn plain">${icon('back', 20)}</div>
      <div class="sp"></div>
      <div class="iconbtn plain">${icon('search', 19)}</div>
      <div class="iconbtn plain">${icon('more', 20)}</div>
    </div>
    <div class="pad">
      <div class="row" style="gap:14px;align-items:flex-end">
        <div class="ph ph-g" style="width:112px;height:112px;border-radius:16px;flex:0 0 auto">
          <b style="width:70px;height:70px;left:50%;top:50%;margin:-35px 0 0 -35px;background:rgba(245,165,36,.34)"></b>
        </div>
        <div class="col sp">
          <span class="t10 up mut w6">Playlist</span>
          <span class="mid" style="margin-top:4px">Late Night Drive</span>
          <span class="t11 mut" style="margin-top:4px">42 songs · 2h 48m · Updated Tue</span>
        </div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px">
        <div class="btn ac" style="flex:1;height:42px;font-size:14px">${icon('play', 15)} Play</div>
        <div class="iconbtn" style="width:42px;height:42px;border-radius:14px">${icon('list', 18)}</div>
        <div class="iconbtn" style="width:42px;height:42px;border-radius:14px">${icon('heart', 18)}</div>
        <div class="iconbtn" style="width:42px;height:42px;border-radius:14px">${icon('plus', 18)}</div>
      </div>
      <div class="row" style="margin-top:14px;padding-bottom:6px;border-bottom:1px solid var(--line)">
        <span class="t10 up mut w6">Tracks</span><div class="sp"></div><span class="t10 mut">Sorted by added</span>
      </div>
      ${track(1, 'Neon Coastline', 'Halcyon Hours', '3:42', { on: true, playing: true })}
      ${track(2, 'Slow Machines', 'Halcyon Hours', '4:08')}
      ${track(3, 'Harbour Lights', 'Mira Voss', '3:15')}
      ${track(4, 'Paper Planes', 'Kade', '2:58')}
      ${track(5, 'Midnight Ferry', 'Aster', '4:31')}
      ${track(6, 'Static Bloom', 'Mira Voss', '3:26')}
      ${track(7, 'Afterglow', 'Halcyon Hours', '5:02')}
      <div class="row" style="margin-top:12px;padding:10px 12px;border-radius:14px;background:var(--soft);gap:10px">
        <span style="width:28px;height:28px;border-radius:9px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('plus', 15)}</span>
        <span class="t11 mut sp">Add songs to this playlist</span>
        ${icon('chev', 14)}
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});

SCREENS.push({
  id: 'music-podcast', category: 'Music & audio', name: 'Podcast episode', mode: 'light',
  html: `<div class="scr" style="${theme('#D97706', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:10px">
      <div class="iconbtn plain">${icon('back', 20)}</div>
      <div class="t12 w6" style="flex:1;text-align:center">Episode</div>
      <div class="iconbtn plain">${icon('plus', 20)}</div>
    </div>
    <div class="pad">
      <div class="row" style="gap:14px;align-items:flex-start">
        <div class="ph ph-m" style="width:104px;height:104px;border-radius:16px;flex:0 0 auto">
          <b style="width:70px;height:70px;left:50%;top:50%;margin:-35px 0 0 -35px;background:rgba(255,255,255,.2)"></b>
        </div>
        <div class="col sp">
          <span class="t10 up w6" style="color:var(--accent)">Episode 128</span>
          <span class="t15 w7" style="margin-top:4px;line-height:1.3">Why small teams ship faster</span>
          <span class="t11 mut" style="margin-top:5px">The Long Build · with Priya Raman</span>
          <span class="t10 mut" style="margin-top:3px">18 Dec · 42 min</span>
        </div>
      </div>
      <div style="margin-top:16px">
        <div class="wave" style="height:40px;gap:3px">
          ${Array.from({ length: 58 }, (_, i) => {
            const h = 24 + Math.abs(Math.sin(i * 1.7) * 60) + (i % 5) * 3;
            return `<i class="${i < 22 ? 'on' : ''}" style="width:100%;flex:1;height:${Math.min(100, h)}%"></i>`;
          }).join('')}
        </div>
        <div class="row" style="margin-top:8px"><span class="t10 mut">16:42</span><div class="sp"></div><span class="t10 mut">−25:18</span></div>
        <div class="row" style="margin-top:14px;justify-content:space-between;padding:0 10px">
          <span class="t11 w6 mut">15s</span>
          <div style="width:58px;height:58px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:#fff">${icon('play', 24)}</div>
          <span class="t11 w6 mut">30s</span>
          <span class="pill" style="height:30px">1.25×</span>
        </div>
      </div>
      <div class="sec"><h2>Chapters</h2><a>All 6</a></div>
      <div class="col" style="gap:0">
        ${[['00:00', 'Cold open'], ['02:14', 'The two-pizza rule, revisited'], ['11:40', 'Why handoffs are the real cost'], ['24:05', 'When small teams stall'], ['35:20', 'Listener questions']].map(([t, n], i) => `
        <div class="row" style="gap:12px;padding:9px 0;border-bottom:1px solid var(--line)">
          <span class="t10 mut" style="width:34px">${t}</span>
          <span class="t12 ${i === 2 ? 'w6' : ''} sp">${n}</span>
          ${i === 2 ? `<span class="t10 w6" style="color:var(--accent)">Playing</span>` : ''}
        </div>`).join('')}
      </div>
      <div class="sec"><h2>Up next</h2></div>
      <div class="row" style="gap:11px">
        <div class="ph ph-j" style="width:46px;height:46px;border-radius:11px"></div>
        <div class="col sp"><span class="t12 w6">The cost of context switching</span><span class="t10 mut" style="margin-top:2px">Episode 127 · 38 min</span></div>
        ${icon('play', 16)}
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});
/* ==========================================================================
   SHOPPING — accent ink
   ========================================================================== */

SCREENS.push({
  id: 'shop-grid', category: 'Shopping', name: 'Product grid', mode: 'light',
  html: `<div class="scr" style="${theme('#111827', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:10px">
      <div class="search" style="flex:1;height:40px">${icon('search', 16)}<span>Search the shop</span></div>
      <div class="iconbtn" style="position:relative">${icon('bag', 18)}<span class="badge">2</span></div>
    </div>
    <div class="pad">
      <div class="chips"><span class="pill on">All</span><span class="pill">New in</span><span class="pill">Sale</span><span class="pill">Knitwear</span><span class="pill">Shoes</span></div>
      <div class="row" style="margin-top:14px"><span class="t15 w7">Winter edit</span><div class="sp"></div><span class="t11 mut">128 items</span></div>
      <div class="grid2" style="margin-top:10px;gap:14px 12px">
        ${[
          ['ph-e', 'Merino crew knit', '$128', '$160', 'New', '4.8'],
          ['ph-j', 'Wool overcoat', '$340', '', '', '4.9'],
          ['ph-f', 'Leather tote', '$215', '$260', '−17%', '4.7'],
          ['ph-h', 'Canvas trainers', '$96', '', 'New', '4.6'],
        ].map(([ph, n, p, was, tag, r]) => `
        <div class="col" style="gap:6px">
          <div class="ph ${ph}" style="aspect-ratio:4/5;border-radius:14px">
            <b style="width:70px;height:70px;left:-16px;top:-16px"></b>
            ${tag ? `<span class="pill" style="position:absolute;left:8px;top:8px;height:20px;font-size:9.5px;background:rgba(255,255,255,.9);color:#111">${tag}</span>` : ''}
            <span style="position:absolute;right:8px;bottom:8px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;color:#111">${icon('heart', 14)}</span>
          </div>
          <span class="t12 w6 ell">${n}</span>
          <div class="row" style="gap:6px">
            <span class="t12 w6">${p}</span>
            ${was ? `<span class="t11 mut" style="text-decoration:line-through">${was}</span>` : ''}
            <div class="sp"></div>
            <span class="t10 mut">★ ${r}</span>
          </div>
        </div>`).join('')}
      </div>
    </div>
    ${tabbar([['home', 'Shop', true], ['search', 'Search', false], ['heart', 'Saved', false], ['bag', 'Bag', false], ['user', 'You', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'shop-product', category: 'Shopping', name: 'Product detail', mode: 'light',
  html: `<div class="scr" style="${theme('#111827', 'light')}">
  ${SB}
  <div class="body">
    <div style="position:relative">
      <div class="ph ph-e" style="height:306px;border-radius:0 0 26px 26px">
        <b style="width:180px;height:180px;left:50%;top:50%;margin:-90px 0 0 -90px;background:rgba(255,255,255,.22)"></b>
        <u style="width:220px;height:160px;left:-40px;bottom:-40px"></u>
      </div>
      <div class="row" style="position:absolute;top:8px;left:16px;right:16px">
        <div class="iconbtn" style="background:rgba(255,255,255,.9)">${icon('back', 18)}</div>
        <div class="sp"></div>
        <div class="iconbtn" style="background:rgba(255,255,255,.9)">${icon('heart', 18)}</div>
      </div>
      <div class="row" style="position:absolute;bottom:12px;left:0;right:0;justify-content:center;gap:5px">
        ${[0, 1, 2, 3].map(i => `<span style="width:${i === 0 ? 18 : 6}px;height:6px;border-radius:99px;background:${i === 0 ? '#111' : 'rgba(17,24,39,.25)'}"></span>`).join('')}
      </div>
    </div>
    <div class="pad" style="margin-top:14px">
      <div class="row"><span class="t10 up mut w6">Knitwear</span><div class="sp"></div>${stars(5, 11)}<span class="t10 mut">214</span></div>
      <div class="row" style="margin-top:5px;align-items:flex-start">
        <span class="t17 w7" style="line-height:1.3">Merino crew knit</span>
        <div class="sp"></div>
        <div class="col" style="align-items:flex-end"><span class="t17 w7">$128</span><span class="t10 mut" style="text-decoration:line-through">$160</span></div>
      </div>
      <div class="t12 mut" style="margin-top:6px;line-height:1.45">Fine-gauge merino, garment-dyed in a small mill in Biella. Soft enough for a t-shirt, warm enough for a coat.</div>
      <div class="row" style="margin-top:14px"><span class="t11 up mut w6">Colour</span><div class="sp"></div><span class="t11 w6">Oat</span></div>
      <div class="row" style="gap:9px;margin-top:8px">
        ${[['#E3D8C4', 1], ['#2E3A46', 0], ['#7C8B6E', 0], ['#8C3A32', 0]].map(([c, on]) => `
        <span style="width:26px;height:26px;border-radius:50%;background:${c};border:${on ? '2px solid #111' : '1px solid var(--line)'};box-shadow:${on ? 'inset 0 0 0 2px #fff' : 'none'}"></span>`).join('')}
        <span class="t11 mut" style="margin-left:4px">+2</span>
      </div>
      <div class="row" style="margin-top:14px"><span class="t11 up mut w6">Size</span><div class="sp"></div><span class="t11 w6" style="text-decoration:underline">Size guide</span></div>
      <div class="row" style="gap:8px;margin-top:8px">
        ${['XS', 'S', 'M', 'L', 'XL'].map(s => `<span class="pill" style="${s === 'M' ? 'background:#111;color:#fff;height:34px;padding:0 16px' : 'height:34px;padding:0 16px'}">${s}</span>`).join('')}
      </div>
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--card);display:grid;place-items:center">${icon('bag', 16)}</span>
        <div class="col sp"><span class="t12 w6">Free delivery by Tue 23 Dec</span><span class="t10 mut" style="margin-top:1px">Free returns within 30 days</span></div>
      </div>
      <div class="sec"><h2>Reviews</h2><a>214</a></div>
      <div class="row" style="gap:10px;padding:10px 0;border-top:1px solid var(--line)">
        <span class="av xs" style="background:#8C6BB1">JR</span>
        <div class="col sp">
          <div class="row" style="gap:6px">${stars(5, 10)}<span class="t10 mut">Jamie R. · 12 Dec</span></div>
          <span class="t11 mut" style="margin-top:2px;line-height:1.4">Warm without the itch. Sized up for a looser fit and it was the right call.</span>
        </div>
      </div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:0;padding:12px 18px 28px;background:var(--bg);border-top:1px solid var(--line)" class="row">
      <div class="btn" style="flex:1;height:48px">Add to bag<span style="opacity:.6">·</span>$128</div>
      <div class="iconbtn" style="width:48px;height:48px;border-radius:15px;background:var(--soft)">${icon('heart', 19)}</div>
    </div>
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'shop-cart', category: 'Shopping', name: 'Bag', mode: 'light',
  html: `<div class="scr" style="${theme('#111827', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><h1>Bag</h1><div class="sub">3 items · free delivery</div></div>
      <div class="sp"></div>
      <span class="t11 w6 mut" style="text-decoration:underline">Clear</span>
    </div>
    <div class="pad">
      ${[
        ['ph-e', 'Merino crew knit', 'Oat · Size M', '$128.00', 1],
        ['ph-f', 'Leather tote', 'Cognac · One size', '$215.00', 1],
        ['ph-i', 'Silk scarf', 'Rose · 90 × 90 cm', '$74.00', 1],
      ].map(([ph, n, o, p, q]) => `
      <div class="row" style="gap:12px;padding:12px 0;border-bottom:1px solid var(--line);align-items:flex-start">
        <div class="ph ${ph}" style="width:66px;height:82px;border-radius:12px"></div>
        <div class="sp col" style="gap:2px">
          <span class="t13 w6">${n}</span>
          <span class="t11 mut">${o}</span>
          <div class="row" style="margin-top:8px">
            <div class="row" style="gap:10px;background:var(--soft);border-radius:99px;padding:3px 5px">
              <span style="width:20px;height:20px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:13px">−</span>
              <span class="t11 w6">${q}</span>
              <span style="width:20px;height:20px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:13px">+</span>
            </div>
            <div class="sp"></div>
            <span class="t13 w6">${p}</span>
          </div>
        </div>
      </div>`).join('')}
      <div class="row" style="margin-top:14px;gap:10px;padding:12px;border:1px solid var(--line);border-radius:14px">
        <span style="width:28px;height:28px;border-radius:9px;background:var(--soft);display:grid;place-items:center">${icon('plus', 15)}</span>
        <span class="t12 w6 sp">Add a promo code</span>
        ${icon('chev', 15)}
      </div>
      <div class="sec"><h2>Summary</h2></div>
      <div class="col" style="gap:2px">
        <div class="kv"><span class="k">Subtotal</span><span class="w6">$417.00</span></div>
        <div class="kv"><span class="k">Delivery</span><span class="w6" style="color:#0E9F6E">Free</span></div>
        <div class="kv"><span class="k">Estimated tax</span><span class="w6">$34.40</span></div>
        <div class="hair" style="margin:6px 0"></div>
        <div class="row"><span class="t13 w6 sp">Total</span><span class="t17 w7">$451.40</span></div>
      </div>
      <div style="margin-top:14px" class="btn">Checkout</div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:12px">
        ${['VISA', 'MC', 'AMEX', 'PAY'].map(t => `<span style="height:22px;padding:0 7px;border-radius:5px;border:1px solid var(--line);display:grid;place-items:center;font-size:8px;font-weight:700;letter-spacing:.04em;color:var(--muted)">${t}</span>`).join('')}
      </div>
      <div class="row" style="margin-top:14px;gap:9px;padding:10px 12px;border-radius:14px;background:var(--soft)">
        <span style="color:var(--accent)">${icon('check', 16)}</span>
        <span class="t11 mut sp">Arrives by Tue 23 Dec · free returns</span>
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});

SCREENS.push({
  id: 'shop-orders', category: 'Shopping', name: 'Orders', mode: 'light',
  html: `<div class="scr" style="${theme('#111827', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Orders</h1><div class="sp"></div>
      <div class="iconbtn">${icon('search', 18)}</div>
    </div>
    <div class="pad">
      <div class="seg"><span class="on">All</span><span>In transit</span><span>Delivered</span></div>
      <div class="card" style="margin-top:8px;padding:12px 14px">
        <div class="row"><span class="t11 w6 mut">#4821</span><span class="t10 mut">·</span><span class="t10 mut">Placed 18 Dec</span><div class="sp"></div><span class="pill ac" style="height:22px;font-size:10px">In transit</span></div>
        <div class="row" style="margin-top:10px;gap:8px">
          ${['ph-e', 'ph-f', 'ph-i'].map(ph => `<div class="ph ${ph}" style="width:52px;height:64px;border-radius:10px"></div>`).join('')}
          <div class="col sp" style="align-items:flex-end"><span class="t12 w6">$451.40</span><span class="t10 mut" style="margin-top:2px">3 items</span></div>
        </div>
        <div class="bar" style="margin-top:12px"><i style="width:66%"></i></div>
        <div class="row" style="margin-top:6px"><span class="t10 mut">Out for delivery</span><div class="sp"></div><span class="t10 w6">Arrives today</span></div>
        <div class="row" style="margin-top:12px;gap:8px">
          <div class="btn ghost sm" style="flex:1">Track parcel</div>
          <div class="btn sm" style="flex:1;background:var(--fg)">View order</div>
        </div>
      </div>
      <div class="card" style="margin-top:8px;padding:12px 14px">
        <div class="row"><span class="t11 w6 mut">#4788</span><span class="t10 mut">·</span><span class="t10 mut">Placed 9 Dec</span><div class="sp"></div><span class="pill" style="height:22px;font-size:10px">Delivered</span></div>
        <div class="row" style="margin-top:10px;gap:8px">
          <div class="ph ph-j" style="width:52px;height:64px;border-radius:10px"></div>
          <div class="col sp"><span class="t12 w6">Wool overcoat</span><span class="t10 mut" style="margin-top:2px">Charcoal · Size L</span></div>
          <span class="t12 w6">$340.00</span>
        </div>
        <div class="row" style="margin-top:12px;gap:8px">
          <div class="btn ghost sm" style="flex:1">Buy again</div>
          <div class="btn ghost sm" style="flex:1">Return</div>
        </div>
      </div>
      <div class="card" style="margin-top:12px;padding:12px 14px">
        <div class="row"><span class="t11 w6 mut">#4762</span><span class="t10 mut">·</span><span class="t10 mut">Placed 2 Dec</span><div class="sp"></div><span class="pill" style="height:22px;font-size:10px">Delivered</span></div>
        <div class="row" style="margin-top:10px;gap:8px">
          <div class="ph ph-h" style="width:52px;height:64px;border-radius:10px"></div>
          <div class="col sp"><span class="t12 w6">Canvas trainers</span><span class="t10 mut" style="margin-top:2px">Ecru · Size 42</span></div>
          <span class="t12 w6">$96.00</span>
        </div>
        <div class="row" style="margin-top:12px;gap:8px">
          <div class="btn ghost sm" style="flex:1">Buy again</div>
          <div class="btn ghost sm" style="flex:1">Leave a review</div>
        </div>
      </div>
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--card);display:grid;place-items:center">${icon('chat', 16)}</span>
        <div class="col sp"><span class="t12 w6">Need help with an order?</span><span class="t10 mut" style="margin-top:1px">Chat with us, 9am–9pm daily</span></div>
      </div>
    </div>
    ${tabbar([['home', 'Shop', false], ['search', 'Search', false], ['heart', 'Saved', false], ['bag', 'Bag', false], ['user', 'You', true]])}
  </div>
  ${HOME}
</div>`
});
/* ==========================================================================
   PRODUCTIVITY — accent lime
   ========================================================================== */

const taskRow = (title, label, time, who, done, accent) => `
  <div class="row" style="gap:11px;padding:9px 0;border-bottom:1px solid var(--line)">
    <span class="chk ${done ? 'on' : ''}"></span>
    <div class="col sp" style="gap:3px">
      <span class="t13 ${done ? 'mut' : 'w6'}" style="${done ? 'text-decoration:line-through' : ''}">${title}</span>
      <div class="row" style="gap:6px">
        <span class="pill" style="height:18px;font-size:9.5px;padding:0 7px;${accent ? `background:${accent}22;color:${accent}` : ''}">${label}</span>
        <span class="t10 mut">${time}</span>
      </div>
    </div>
    <span class="av xs" style="background:${who[1]}">${who[0]}</span>
  </div>`;

SCREENS.push({
  id: 'work-today', category: 'Productivity', name: 'Today', mode: 'light',
  html: `<div class="scr" style="${theme('#65A30D', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="col"><h1>Today</h1><div class="sub">Friday, 20 December</div></div>
      <div class="sp"></div>
      <div class="iconbtn">${icon('search', 18)}</div>
      <span class="av" style="background:linear-gradient(135deg,#7FA35C,#4E6B34)">AR</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:15px 16px">
        <div class="row"><span class="t12 w6">3 of 7 done</span><div class="sp"></div><span class="t11 mut">43%</span></div>
        <div class="bar" style="margin-top:9px;height:7px"><i style="width:43%"></i></div>
        <div class="row" style="margin-top:14px">
          ${[['Focus', '1h 40m'], ['Meetings', '2h 15m'], ['Streak', '12 days']].map(([k, v], i) => `
          <div class="col" style="${i ? 'margin-left:26px' : ''}"><span class="t10 up mut w6">${k}</span><span class="t13 w6" style="margin-top:2px">${v}</span></div>`).join('')}
        </div>
      </div>
      <div class="sec"><h2>Morning</h2><a>3 tasks</a></div>
      ${taskRow('Finalise pricing slide', 'Design', '9:30', ['NP', '#3E8FD0'], true, '#3E8FD0')}
      ${taskRow('Review Q1 roadmap with Theo', 'Product', '10:00', ['TM', '#3F8F6B'], true, '#0E9F6E')}
      ${taskRow('Ship the empty-state fixes', 'Engineering', '11:30', ['IC', '#C0553F'], false, '#C0553F')}
      <div class="sec"><h2>Afternoon</h2><a>4 tasks</a></div>
      ${taskRow('Draft launch one-pager', 'Writing', '14:00', ['AR', '#65A30D'], false, '#65A30D')}
      ${taskRow('Design review · onboarding', 'Meeting', '15:30', ['LW', '#B8862B'], false, '#B8862B')}
      ${taskRow('Reply to board questions', 'Admin', '16:30', ['AR', '#65A30D'], false, '#6B7280')}
      <div class="row" style="margin-top:12px;gap:9px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:26px;height:26px;border-radius:8px;background:var(--card);display:grid;place-items:center;color:var(--accent)">${icon('plus', 15)}</span>
        <span class="t12 w6 sp">Add a task</span>
        <span class="t10 mut">⌘ K</span>
      </div>
    </div>
    ${tabbar([['home', 'Today', true], ['cal', 'Calendar', false], ['list', 'Projects', false], ['chart', 'Insights', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'work-project', category: 'Productivity', name: 'Project board', mode: 'dark',
  html: `<div class="scr" style="${theme('#A3E635', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <div class="iconbtn plain">${icon('back', 20)}</div>
      <div class="col sp"><span class="t15 w6">Website relaunch</span><span class="t10 mut" style="margin-top:1px">Due 31 Dec · 13 tasks</span></div>
      <div class="iconbtn plain">${icon('more', 20)}</div>
    </div>
    <div class="pad">
      <div class="card" style="padding:14px">
        <div class="row"><span class="t11 up mut w6">Progress</span><div class="sp"></div><span class="t13 w7">64%</span></div>
        <div class="bar" style="margin-top:8px;height:7px"><i style="width:64%"></i></div>
        <div class="row" style="margin-top:12px">
          <div class="stack">
            ${[['NP', '#3E8FD0'], ['TM', '#3F8F6B'], ['IC', '#C0553F'], ['LW', '#B8862B']].map(([t, c]) => `<span class="av xs" style="background:${c}">${t}</span>`).join('')}
            <span class="av xs" style="background:var(--soft);color:var(--muted)">+3</span>
          </div>
          <div class="sp"></div>
          <span class="t10 mut">8 of 13 complete</span>
        </div>
      </div>
      <div class="seg" style="margin-top:12px"><span>Board</span><span class="on">List</span><span>Files</span></div>
      <div class="sec"><h2>In progress</h2><a>3</a></div>
      ${[
        ['Rewrite the pricing page', 'Copy', '#38BDF8', 'AR', '#65A30D', 'Today', 2],
        ['New nav component', 'Design', '#3E8FD0', 'NP', '#3E8FD0', 'Mon', 4],
        ['Migrate blog to new CMS', 'Engineering', '#C0553F', 'IC', '#C0553F', 'Tue', 1],
      ].map(([n, l, c, who, wc, due, cm]) => `
      <div class="row" style="gap:11px;padding:10px 0;border-bottom:1px solid var(--line)">
        <span class="chk"></span>
        <div class="col sp" style="gap:3px">
          <span class="t13 w6">${n}</span>
          <div class="row" style="gap:6px">
            <span class="pill" style="height:18px;font-size:9.5px;padding:0 7px;background:${c}22;color:${c}">${l}</span>
            <span class="t10 mut">${due}</span>
          </div>
        </div>
        <span class="t10 mut">${icon('chat', 13)}</span><span class="t10 mut">${cm}</span>
        <span class="av xs" style="background:${wc}">${who}</span>
      </div>`).join('')}
      <div class="sec"><h2>Next up</h2><a>4</a></div>
      ${[
        ['Set up analytics events', 'Data', '#B8862B', 'SO', '#8C6BB1'],
        ['Accessibility pass on forms', 'Design', '#3E8FD0', 'LW', '#B8862B'],
        ['Write launch announcement', 'Copy', '#0E9F6E', 'AR', '#65A30D'],
      ].map(([n, l, c, who, wc]) => `
      <div class="row" style="gap:11px;padding:10px 0;border-bottom:1px solid var(--line)">
        <span class="chk"></span>
        <div class="col sp" style="gap:3px">
          <span class="t13 w6">${n}</span>
          <div class="row" style="gap:6px"><span class="pill" style="height:18px;font-size:9.5px;padding:0 7px;background:${c}22;color:${c}">${l}</span></div>
        </div>
        <span class="av xs" style="background:${wc}">${who}</span>
      </div>`).join('')}
      <div class="row" style="margin-top:12px;gap:9px;padding:10px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:26px;height:26px;border-radius:8px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent)">${icon('plus', 15)}</span>
        <span class="t12 w6 sp">Add task</span>
        <span class="t10 mut">13 total</span>
      </div>
    </div>
    ${HOME}
  </div>
</div>`
});

SCREENS.push({
  id: 'work-calendar', category: 'Productivity', name: 'Day calendar', mode: 'light',
  html: `<div class="scr" style="${theme('#65A30D', 'light')}">
  ${SB}
  <div class="body">
    <div class="hd" style="padding-bottom:6px">
      <div class="col"><h1>December</h1><div class="sub">Friday 20 · 4 events</div></div>
      <div class="sp"></div>
      <span class="pill">Today</span>
      <div class="iconbtn">${icon('plus', 18)}</div>
    </div>
    <div class="pad">
      <div class="row" style="gap:4px">
        ${[['M', 16], ['T', 17], ['W', 18], ['T', 19], ['F', 20], ['S', 21], ['S', 22]].map(([d, n], i) => `
        <div class="col" style="flex:1;align-items:center;gap:4px;padding:6px 0;border-radius:11px;${i === 4 ? 'background:var(--fg);color:var(--bg)' : ''}">
          <span class="t10 ${i === 4 ? '' : 'mut'}">${d}</span>
          <span class="t13 w6">${n}</span>
        </div>`).join('')}
      </div>
      <div style="position:relative;height:446px;margin-top:12px">
        ${[9, 10, 11, 12, 13, 14, 15, 16].map((h, i) => `
        <div style="position:absolute;left:0;right:0;top:${i * 56}px;height:1px;background:var(--line)"></div>
        <div style="position:absolute;left:0;top:${i * 56 - 6}px;width:34px" class="t10 mut">${h > 12 ? h - 12 : h}${h >= 12 ? 'pm' : 'am'}</div>`).join('')}
        <div style="position:absolute;left:44px;right:0;top:6px;height:66px;border-radius:11px;background:#EEF3FF;border-left:3px solid #4F6FD9;padding:7px 9px">
          <div class="t11 w6" style="color:#3B5BC0">Design review</div>
          <div class="t10" style="color:#5A6B90;margin-top:2px">9:10 – 10:00 · 4 people</div>
        </div>
        <div style="position:absolute;left:44px;right:0;top:130px;height:52px;border-radius:11px;background:var(--accent-soft);border-left:3px solid var(--accent);padding:7px 9px">
          <div class="t11 w6" style="color:#4A7A0E">Focus block · pricing copy</div>
          <div class="t10 mut" style="margin-top:2px">10:30 – 12:00</div>
        </div>
        <div style="position:absolute;left:44px;right:calc(50% + 3px);top:200px;height:84px;border-radius:11px;background:#FDF2E4;border-left:3px solid #E2A03F;padding:7px 9px">
          <div class="t11 w6" style="color:#96651A">1:1 with Nina</div>
          <div class="t10" style="color:#8A7554;margin-top:2px">1:00 – 1:30</div>
        </div>
        <div style="position:absolute;left:calc(50% + 3px);right:0;top:200px;height:112px;border-radius:11px;background:#FCEAEA;border-left:3px solid #C0553F;padding:7px 9px">
          <div class="t11 w6" style="color:#8E3A2A">Board prep</div>
          <div class="t10" style="color:#8A5B50;margin-top:2px">1:00 – 2:20</div>
        </div>
        <div style="position:absolute;left:44px;right:0;top:344px;height:66px;border-radius:11px;background:#EFF6E6;border-left:3px solid #65A30D;padding:7px 9px">
          <div class="t11 w6" style="color:#4A7A0E">Launch walkthrough</div>
          <div class="t10" style="color:#6B7F4E;margin-top:2px">3:30 – 4:15 · Zoom</div>
        </div>
        <div style="position:absolute;left:36px;right:0;top:268px;height:2px;background:#E11D48">
          <span style="position:absolute;left:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:#E11D48"></span>
        </div>
      </div>
      <div class="row" style="margin-top:6px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <span style="width:30px;height:30px;border-radius:10px;background:var(--card);display:grid;place-items:center;color:var(--accent)">${icon('clock', 16)}</span>
        <div class="col sp"><span class="t12 w6">Next: Board prep</span><span class="t10 mut" style="margin-top:1px">1:00 PM · 4 people · 3 docs attached</span></div>
        ${icon('chev', 15)}
      </div>
    </div>
    ${tabbar([['home', 'Today', false], ['cal', 'Calendar', true], ['list', 'Projects', false], ['chart', 'Insights', false]])}
  </div>
  ${HOME}
</div>`
});

SCREENS.push({
  id: 'work-stats', category: 'Productivity', name: 'Insights', mode: 'dark',
  html: `<div class="scr" style="${theme('#A3E635', 'dark')}">
  ${SB}
  <div class="body">
    <div class="hd">
      <h1>Insights</h1><div class="sp"></div>
      <span class="pill">This month ▾</span>
    </div>
    <div class="pad">
      <div class="card" style="padding:16px">
        <div class="row" style="align-items:flex-end">
          <div class="col">
            <span class="t11 up mut w6">Tasks completed</span>
            <div class="row" style="align-items:baseline;gap:8px;margin-top:4px">
              <span class="w7" style="font-size:38px;letter-spacing:-.045em;line-height:1">42</span>
              <span class="pill" style="height:22px;font-size:10.5px;background:rgba(163,230,53,.16);color:#A3E635">+18%</span>
            </div>
            <span class="t10 mut" style="margin-top:4px">vs. 36 last month</span>
          </div>
          <div class="sp"></div>
          <div class="col" style="align-items:flex-end">
            <span class="t10 up mut w6">On time</span>
            <span class="t17 w7" style="margin-top:3px">86%</span>
          </div>
        </div>
        <div style="margin-top:16px;position:relative">
          <div class="gl" style="height:64px"><u></u><u></u><u></u></div>
          ${bars([46, 62, 38, 74, 58, 88, 70], { h: 64, on: [5] })}
        </div>
        <div class="row" style="justify-content:space-between;margin-top:6px">
          ${['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'].map((d, i) => `<span class="t10 ${i === 5 ? 'w7' : 'mut'}">${d}</span>`).join('')}
        </div>
      </div>
      <div class="card" style="margin-top:12px;padding:14px">
        <div class="row" style="align-items:center;gap:16px">
          <div class="donut" style="width:96px;height:96px;flex:0 0 auto;--c1:#A3E635;--c2:#38BDF8;--c3:#E2A03F;--c4:#3A4149;--p1:44%;--p2:68%;--p3:86%">
            <div class="in"><div style="text-align:center"><div class="t15 w7">13</div><div class="t10 mut">open</div></div></div>
          </div>
          <div class="col sp" style="gap:8px">
            ${[['Website relaunch', 44, '#A3E635'], ['Mobile app v2', 24, '#38BDF8'], ['Research', 18, '#E2A03F'], ['Other', 14, '#3A4149']].map(([n, p, c]) => `
            <div class="row" style="gap:8px"><span class="dot" style="background:${c}"></span><span class="t11 sp">${n}</span><span class="t10 w6">${p}%</span></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="sec"><h2>Streak</h2><a>24 days</a></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">
        ${Array.from({ length: 35 }, (_, i) => {
          const lvl = [0.08, 0.25, 0.45, 0.7, 1][(i * 7 + 3) % 5];
          return `<span style="aspect-ratio:1;border-radius:4px;background:rgba(163,230,53,${lvl})"></span>`;
        }).join('')}
      </div>
      <div class="row" style="margin-top:6px"><span class="t10 mut">Mon</span><div class="sp"></div><span class="t10 mut">Sun</span></div>
      <div class="row" style="margin-top:14px;gap:10px;padding:11px 12px;border-radius:14px;background:var(--soft)">
        <div class="stack">${[['NP', '#3E8FD0'], ['AR', '#65A30D'], ['IC', '#C0553F']].map(([t, c]) => `<span class="av xs" style="background:${c}">${t}</span>`).join('')}</div>
        <span class="t11 mut sp">Nina leads with 14 tasks this month</span>
        ${icon('chev', 15)}
      </div>
    </div>
    ${tabbar([['home', 'Today', false], ['cal', 'Calendar', false], ['list', 'Projects', false], ['chart', 'Insights', true]])}
  </div>
  ${HOME}
</div>`
});
/* ==========================================================================
   Public API
   ========================================================================== */

/* Measured vertical centre of the primary content (title + hero figure) per screen,
   0 = top of the 844px screen, 1 = bottom. Used by cropPosition(). */
const FOCAL = {
  'finance-summary': 0.19, 'finance-activity': 0.08, 'finance-insight': 0.12, 'finance-budget': 0.13,
  'food-home': 0.24, 'food-menu': 0.28, 'food-tracking': 0.54, 'food-cart': 0.07,
  'travel-search': 0.07, 'travel-trip': 0.30, 'travel-explore': 0.71, 'travel-pass': 0.20,
  'health-today': 0.07, 'health-workouts': 0.08, 'health-detail': 0.23, 'health-sleep': 0.12,
  'social-chats': 0.08, 'social-thread': 0.05, 'social-feed': 0.08, 'social-profile': 0.17,
  'music-player': 0.30, 'music-library': 0.08, 'music-playlist': 0.20, 'music-podcast': 0.14,
  'shop-grid': 0.18, 'shop-product': 0.47, 'shop-cart': 0.07, 'shop-orders': 0.08,
  'work-today': 0.07, 'work-project': 0.07, 'work-calendar': 0.07, 'work-stats': 0.12,
};

/**
 * Where to anchor a crop of screen `id` inside a box of width x height.
 * Returns a CSS object-position value, e.g. "50% 0%".
 * Render the screen at the box's full width and clip the box; this picks the
 * vertical offset so the title and hero stay in frame at that shape.
 */
function cropPosition(id, { width = SCREEN_WIDTH, height } = {}) {
  const v = Math.min(1, (height / width) * (SCREEN_WIDTH / SCREEN_HEIGHT)); // visible share of the screen height
  const f = FOCAL[id] ?? 0.3;
  const top = Math.min(Math.max(f - v / 2, 0), Math.max(0, 1 - v));
  const p = v >= 1 ? 0 : top / (1 - v);
  return `50% ${(p * 100).toFixed(1)}%`;
}

const SCREEN_WIDTH = 390;
const SCREEN_HEIGHT = 844;

const CATEGORIES = [...new Set(SCREENS.map((s) => s.category))];
const BY_ID = new Map(SCREENS.map((s) => [s.id, s]));

function getScreen(id) {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`[sample-screens] unknown screen id: ${id}`);
  return s;
}

/** Inject the stylesheet once per document (mountScreen calls this for you). */
function injectStyles(doc = document) {
  if (doc.getElementById('sample-screens-css')) return;
  const st = doc.createElement('style');
  st.id = 'sample-screens-css';
  st.textContent = CSS;
  doc.head.appendChild(st);
}

/** Raw screen markup (a 390x844 .scr element) for embedding in your own DOM. */
function screenMarkup(id) {
  return getScreen(id).html;
}

/** All ids, in contact-sheet order. */
function screenIds() {
  return SCREENS.map((s) => s.id);
}

/**
 * Mount one screen into an element at a given width.
 * The screen keeps its 390x844 layout and is scaled, so nothing reflows.
 * Returns the rendered height in px.
 */
function mountScreen(el, id, width = SCREEN_WIDTH) {
  const s = getScreen(id);
  injectStyles(el.ownerDocument || document);
  const scale = width / SCREEN_WIDTH;
  el.innerHTML =
    `<div style="position:relative;overflow:hidden;width:${width}px;height:${SCREEN_HEIGHT * scale}px">` +
    `<div style="position:absolute;top:0;left:0;transform-origin:0 0;transform:scale(${scale})">${s.html}</div></div>`;
  return SCREEN_HEIGHT * scale;
}

/**
 * Standalone HTML document for an <iframe srcdoc> / window.
 * width is the rendered width; height follows the phone aspect ratio.
 */
function renderScreenDocument(id, { width = SCREEN_WIDTH, background = '#0B0D10' } = {}) {
  const s = getScreen(id);
  const scale = width / SCREEN_WIDTH;
  const h = Math.round(SCREEN_HEIGHT * scale);
  return `<!doctype html><html><head><meta charset="utf-8">
<style>${CSS}
html,body{margin:0;padding:0;background:${background}}
#host{position:relative;overflow:hidden;width:${width}px;height:${h}px}
#host>div{position:absolute;top:0;left:0;transform-origin:0 0;transform:scale(${scale})}
</style></head><body><div id="host"><div>${s.html}</div></div></body></html>`;
}

export {
  SCREENS, CSS, SCREEN_WIDTH, SCREEN_HEIGHT, CATEGORIES, FOCAL,
  screenMarkup, screenIds, mountScreen, renderScreenDocument, injectStyles, cropPosition,
};
