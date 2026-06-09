/* =====================================================================
   BD ENGINE BUILDER — Self-contained JavaScript embed (Shadow DOM)
   ---------------------------------------------------------------------
   • No iframe. Injects into a Shadow DOM root = full style isolation,
     and media queries read the real page viewport (true responsive).
   • Custom gate form posts to the HubSpot Forms Submission API (keyless).
   • Drop the loader snippet (see bottom of file) anywhere on your page.
   ===================================================================== */
(function () {
  'use strict';

  /* Capture the script element synchronously so we can place the widget. */
  var THIS_SCRIPT = document.currentScript;

  function boot() {

    /* ============================ CONFIG ============================ */
    var HUBSPOT = {
      portalId: "YOUR_PORTAL_ID",   // e.g. "12345678"
      formGuid: "YOUR_FORM_GUID",   // the form's GUID from HubSpot
      region:   "na1"               // "na1" (US) or "eu1" (EU)
    };
    var MOUNT_ID = "bd-engine-root"; // optional: add <div id="bd-engine-root"></div> where you want it

    /* ========================= MOUNT + SHADOW ======================= */
    var mount = document.getElementById(MOUNT_ID);
    if (!mount) {
      mount = document.createElement('div');
      mount.id = MOUNT_ID;
      var parent = (THIS_SCRIPT && THIS_SCRIPT.parentNode) || document.body;
      parent.appendChild(mount);
    }
    var root = mount.attachShadow ? mount.attachShadow({ mode: 'open' }) : mount;

    /* Scoped query helpers (work on ShadowRoot or Element). */
    function $(id){ return root.querySelector('#' + id); }
    function $all(sel){ return root.querySelectorAll(sel); }

    /* ============================== CSS ============================= */
    var CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap');
:host{
  --red:#E51837;--red-d:#C0102A;--blue:#132F51;
  --neutral:#0B0B0B;--white:#fff;
  --grey-bg:#F4F5F7;--grey-bdr:#E2E5EA;--grey-text:#6B7280;
  --green:#059669;--amber:#D97706;
  --sh-sm:0 1px 3px rgba(19,47,81,.07),0 2px 8px rgba(19,47,81,.05);
  --sh-md:0 4px 16px rgba(19,47,81,.09),0 1px 4px rgba(19,47,81,.06);
  --sh-lg:0 10px 32px rgba(19,47,81,.13),0 2px 8px rgba(19,47,81,.07);
  --r:12px;--r-sm:8px;
  display:block;font-family:Lato,Arial,sans-serif;background:var(--grey-bg);
  color:var(--neutral);line-height:1.6;text-align:left;-webkit-font-smoothing:antialiased
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

/* HEADER */
.hdr{background:var(--blue);padding:0 24px;border-bottom:3px solid var(--red)}
.hdr-inner{max-width:760px;margin:0 auto;height:56px;display:flex;align-items:center;justify-content:space-between}
.hdr-logo{display:flex;align-items:center;gap:10px}
.hdr-mark{width:25px;height:25px;background:var(--red);border-radius:6px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.hdr-mark svg{width:13px;height:13px}
.hdr-name{font-size:14px;font-weight:900;color:var(--white);letter-spacing:-.2px;line-height:1.15}
.hdr-name span{font-weight:400;color:rgba(255,255,255,.5);font-size:11px;display:block}
.hdr-tag{font-size:11px;font-weight:700;color:rgba(255,255,255,.5);letter-spacing:.3px}

/* PROGRESS */
.prog-wrap{background:var(--white);border-bottom:1px solid var(--grey-bdr);padding:0 24px}
.prog-wrap.hidden{display:none}
.prog-inner{max-width:760px;margin:0 auto;padding:13px 0}
.prog-track{height:4px;background:var(--grey-bdr);border-radius:10px;overflow:hidden;margin-bottom:9px}
.prog-fill{height:100%;background:linear-gradient(90deg,var(--red),#ff5275);border-radius:10px;transition:width .5s cubic-bezier(.34,1.2,.64,1)}
.prog-meta{display:flex;justify-content:space-between;align-items:center}
.prog-label{font-size:12px;font-weight:700;color:var(--blue)}
.prog-pulse{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:var(--green);padding:2px 9px;background:rgba(5,150,105,.08);border-radius:20px;opacity:0;transition:opacity .3s}
.prog-pulse.visible{opacity:1}
.prog-pulse-dot{width:5px;height:5px;background:var(--green);border-radius:50%;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.prog-name{font-size:12px;color:var(--grey-text);font-weight:600}

/* WRAP */
.wrap{max-width:760px;margin:0 auto;padding:26px 20px 60px}
.step{display:none}
.step.active{display:block;animation:fadeUp .35s cubic-bezier(.16,1,.3,1) both}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}

/* INTRO HERO */
.intro-hero{background:var(--blue);border-radius:var(--r);overflow:hidden;box-shadow:var(--sh-lg);margin-bottom:22px;position:relative}
.intro-hero::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--red),#ff5275,var(--red))}
.intro-hero::after{content:'';position:absolute;bottom:-60px;right:-60px;width:230px;height:230px;background:radial-gradient(circle,rgba(229,24,55,.15) 0%,transparent 65%)}
.intro-body{padding:30px 30px 28px;position:relative;z-index:1}
@media(max-width:480px){.intro-body{padding:24px 20px 22px}}
.intro-eyebrow{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,.45);margin-bottom:8px}
.intro-title{font-size:clamp(24px,5vw,33px);font-weight:900;color:var(--white);letter-spacing:-.5px;line-height:1.12;margin-bottom:12px}
.intro-desc{font-size:15px;color:rgba(255,255,255,.8);line-height:1.6;max-width:520px}

/* STEP INDICATOR */
.step-ind{background:rgba(19,47,81,.04);border:1.5px solid var(--grey-bdr);border-radius:var(--r-sm);padding:10px 14px;margin-bottom:22px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.step-ind-left{display:flex;align-items:center;gap:10px;min-width:0}
.si-dot{width:8px;height:8px;border-radius:50%;background:var(--red);flex-shrink:0}
.si-txt{font-size:12px;font-weight:700;color:var(--blue)}
.step-time{font-size:11px;color:var(--grey-text);font-weight:600;flex-shrink:0}

/* SECTION DIVIDER */
.section-div{display:flex;align-items:center;gap:12px;margin:24px 0 16px}
.section-div-line{flex:1;height:1px;background:var(--grey-bdr)}
.section-div-label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--grey-text);white-space:nowrap}

/* QUESTIONS */
.q-block{margin-bottom:22px}
.q-label{font-size:18px;font-weight:900;color:var(--blue);letter-spacing:-.3px;line-height:1.3;margin-bottom:5px}
.q-helper{font-size:13px;color:var(--grey-text);line-height:1.5;margin-bottom:14px;max-width:540px}

/* COMBOBOX */
.combo{position:relative;user-select:none}
.combo-trigger{width:100%;padding:13px 16px;background:var(--white);border:2px solid var(--grey-bdr);border-radius:var(--r);cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;font-family:Lato,Arial,sans-serif;font-size:14px;font-weight:700;color:var(--neutral);text-align:left;box-shadow:var(--sh-sm);transition:all .15s}
.combo-trigger:hover{border-color:rgba(229,24,55,.3);box-shadow:var(--sh-md)}
.combo.has-value .combo-trigger{border-color:var(--blue);background:rgba(19,47,81,.03)}
.combo.open .combo-trigger{border-color:var(--blue)}
.combo-value{flex:1;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.combo-value.placeholder{color:var(--grey-text);font-weight:400}
.combo-chevron{flex-shrink:0;transition:transform .2s;color:var(--grey-text)}
.combo.open .combo-chevron{transform:rotate(180deg);color:var(--blue)}
.combo-dropdown{position:absolute;top:calc(100% + 6px);left:0;right:0;background:var(--white);border:1.5px solid var(--grey-bdr);border-radius:var(--r);box-shadow:var(--sh-lg);max-height:320px;display:none;flex-direction:column;overflow:hidden;z-index:50}
.combo.open .combo-dropdown{display:flex;animation:comboOpen .18s cubic-bezier(.16,1,.3,1) both}
@keyframes comboOpen{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.combo-search-wrap{position:relative;border-bottom:1px solid var(--grey-bdr)}
.combo-search{width:100%;padding:11px 14px 11px 36px;border:none;font-family:Lato,Arial,sans-serif;font-size:13px;outline:none;color:var(--neutral);background:var(--grey-bg)}
.combo-search::placeholder{color:var(--grey-text)}
.combo-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--grey-text);pointer-events:none}
.combo-options{overflow-y:auto;max-height:260px;padding:4px}
.combo-options::-webkit-scrollbar{width:6px}
.combo-options::-webkit-scrollbar-thumb{background:var(--grey-bdr);border-radius:4px}
.combo-opt{padding:9px 12px;cursor:pointer;font-size:13px;font-weight:600;color:var(--neutral);border-radius:6px;display:flex;align-items:center;gap:10px;line-height:1.4;transition:background .12s}
.combo-opt:hover,.combo-opt.kbd-active{background:rgba(229,24,55,.06);color:var(--blue)}
.combo-opt.selected{background:rgba(19,47,81,.06);color:var(--blue);font-weight:800}
.combo-opt-check{width:14px;height:14px;opacity:0;flex-shrink:0;color:var(--blue);transition:opacity .12s}
.combo-opt.selected .combo-opt-check{opacity:1}
.combo-no-results{padding:18px 14px;text-align:center;color:var(--grey-text);font-size:13px;font-style:italic}

/* OPTION CARDS */
.opt-grid{display:flex;flex-direction:column;gap:8px}
.opt-grid.two-col{display:grid;grid-template-columns:1fr 1fr;gap:8px}
@media(max-width:540px){.opt-grid.two-col{grid-template-columns:1fr}}
.opt-card{background:var(--white);border:2px solid var(--grey-bdr);border-radius:var(--r);padding:12px 14px;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:12px;user-select:none;box-shadow:var(--sh-sm)}
.opt-card:hover{border-color:rgba(229,24,55,.3);box-shadow:var(--sh-md);transform:translateY(-1px)}
.opt-card.selected{border-color:var(--blue);background:rgba(19,47,81,.03);box-shadow:var(--sh-md)}
.opt-card.selected .oc-ind{background:var(--blue);border-color:var(--blue)}
.opt-card.selected .oc-ind::after{display:block}
.opt-card.selected .oc-icon{background:var(--blue);color:var(--white)}
.oc-icon{flex-shrink:0;width:32px;height:32px;border-radius:8px;background:rgba(19,47,81,.06);color:var(--blue);display:flex;align-items:center;justify-content:center;transition:all .15s}
.oc-ind{flex-shrink:0;width:18px;height:18px;border-radius:50%;border:2px solid var(--grey-bdr);background:var(--white);transition:all .15s;position:relative}
.oc-ind::after{content:'';display:none;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:var(--white)}
.oc-lbl{font-size:14px;font-weight:700;color:var(--neutral);line-height:1.3;flex:1}

/* SCALE SELECT */
.scale{user-select:none}
.scale-track{display:grid;gap:6px}
.scale-track.n4{grid-template-columns:repeat(4,1fr)}
.scale-track.n5{grid-template-columns:repeat(5,1fr)}
.scale-seg{background:var(--white);border:2px solid var(--grey-bdr);border-radius:var(--r-sm);padding:11px 5px 9px;cursor:pointer;font-family:Lato,Arial,sans-serif;transition:all .15s;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:var(--sh-sm);min-height:64px;justify-content:flex-end}
.scale-seg:hover{border-color:rgba(229,24,55,.3);transform:translateY(-1px);box-shadow:var(--sh-md)}
.scale-seg-lbl{font-size:11px;font-weight:800;color:var(--grey-text);text-align:center;line-height:1.2;transition:color .15s;order:1}
.scale-seg-dot{width:100%;height:8px;border-radius:6px;background:var(--grey-bdr);transition:background .25s;order:2}
.scale-seg.filled .scale-seg-lbl{color:var(--blue)}
.scale-seg.active{border-color:var(--blue);box-shadow:var(--sh-md)}
.scale-seg.filled.t-red .scale-seg-dot{background:linear-gradient(90deg,#E51837,#ff5275)}
.scale-seg.filled.t-amber .scale-seg-dot{background:linear-gradient(90deg,#D97706,#F59E0B)}
.scale-seg.filled.t-blue .scale-seg-dot{background:linear-gradient(90deg,#2563EB,#60A5FA)}
.scale-seg.filled.t-green .scale-seg-dot{background:linear-gradient(90deg,#059669,#34D399)}
.scale-caption{font-size:12.5px;font-weight:700;color:var(--blue);margin-top:11px;min-height:16px;text-align:center;opacity:0;transition:opacity .2s}
.scale-caption.visible{opacity:1}

/* INLINE BENCHMARK */
.bench{background:var(--white);border:1.5px solid var(--grey-bdr);border-left:4px solid var(--red);border-radius:var(--r-sm);padding:12px 14px;margin-top:14px;display:none}
.bench.visible{display:block;animation:slideIn .3s cubic-bezier(.16,1,.3,1) both}
@keyframes slideIn{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
.bench.green{border-left-color:var(--green)}
.bench.amber{border-left-color:var(--amber)}
.bench-head{display:flex;align-items:center;gap:8px;margin-bottom:5px}
.bench-icon{width:18px;height:18px;border-radius:5px;background:rgba(229,24,55,.1);color:var(--red);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:11px;font-weight:900}
.bench.green .bench-icon{background:rgba(5,150,105,.1);color:var(--green)}
.bench.amber .bench-icon{background:rgba(217,119,6,.1);color:var(--amber)}
.bench-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--blue)}
.bench-body{font-size:13px;color:var(--neutral);line-height:1.5}
.bench-body strong{color:var(--blue)}
.bench-body em{color:var(--grey-text);font-style:normal;font-size:11px;display:block;margin-top:4px}

/* GATE FORM */
.gate-card{background:var(--white);border-radius:var(--r);box-shadow:var(--sh-lg);padding:24px 26px 26px;border:1px solid var(--grey-bdr)}
@media(max-width:480px){.gate-card{padding:20px 18px 22px}}
.gate-card-title{font-size:17px;font-weight:900;color:var(--blue);letter-spacing:-.2px;margin-bottom:4px}
.gate-card-sub{font-size:13px;color:var(--grey-text);margin-bottom:18px;line-height:1.5}
.gate-field-group{margin-bottom:14px}
.gate-label{display:block;font-size:11px;font-weight:800;color:var(--blue);margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px}
.gate-field{width:100%;padding:12px 14px;border:2px solid var(--grey-bdr);border-radius:var(--r-sm);font-family:Lato,Arial,sans-serif;font-size:15px;font-weight:600;color:var(--neutral);background:var(--white);outline:none;transition:border-color .15s,box-shadow .15s}
.gate-field::placeholder{color:#B4BBC7;font-weight:400}
.gate-field:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(19,47,81,.08)}
.gate-field.invalid{border-color:var(--red)}
.gate-field.invalid:focus{box-shadow:0 0 0 3px rgba(229,24,55,.1)}
.gate-error{font-size:12px;color:var(--red);font-weight:700;margin-top:6px;display:none}
.gate-error.visible{display:block;animation:slideIn .25s cubic-bezier(.16,1,.3,1) both}
.gate-privacy{font-size:11.5px;color:var(--grey-text);line-height:1.5;margin:16px 0 18px;display:flex;align-items:flex-start;gap:8px}
.gate-privacy svg{flex-shrink:0;color:var(--grey-text);margin-top:2px}
.gate-start-wrap .btn-next{width:100%;justify-content:center;font-size:15px}

/* NAV BUTTONS */
.step-nav{display:flex;align-items:center;justify-content:space-between;margin-top:26px;gap:12px;flex-wrap:wrap}
.btn-back{display:inline-flex;align-items:center;gap:6px;background:transparent;color:var(--grey-text);font-family:Lato,Arial,sans-serif;font-size:14px;font-weight:700;border:2px solid var(--grey-bdr);border-radius:50px;padding:10px 20px;cursor:pointer;transition:all .15s}
.btn-back:hover{border-color:var(--blue);color:var(--blue)}
.btn-next{display:inline-flex;align-items:center;gap:8px;background:var(--red);color:var(--white);font-family:Lato,Arial,sans-serif;font-size:15px;font-weight:700;border:none;border-radius:50px;padding:12px 28px;cursor:pointer;transition:background .15s,transform .13s,box-shadow .15s;box-shadow:0 3px 14px rgba(229,24,55,.28)}
.btn-next:hover{background:var(--red-d);transform:translateY(-1px);box-shadow:0 5px 18px rgba(229,24,55,.34)}
.btn-next:active{transform:translateY(0)}
.btn-next:disabled{opacity:.4;pointer-events:none}
.btn-next.loading{opacity:.7;pointer-events:none}

/* REPORT */
.report-header{background:var(--blue);border-radius:var(--r);padding:30px 26px;margin-bottom:16px;position:relative;overflow:hidden;box-shadow:var(--sh-lg)}
.report-header::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--red),#ff5275,var(--red))}
.report-header::after{content:'';position:absolute;bottom:-60px;right:-60px;width:210px;height:210px;background:radial-gradient(circle,rgba(229,24,55,.14) 0%,transparent 65%)}
.rh-eyebrow{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,.45);margin-bottom:6px;position:relative;z-index:1}
.rh-title{font-size:clamp(20px,4vw,27px);font-weight:900;color:var(--white);letter-spacing:-.4px;margin-bottom:4px;line-height:1.15;position:relative;z-index:1}
.rh-agency{font-size:14px;color:rgba(255,255,255,.55);margin-bottom:20px;position:relative;z-index:1}
.report-top{display:grid;grid-template-columns:1fr;gap:20px;align-items:center;position:relative;z-index:1}
@media(min-width:600px){.report-top{grid-template-columns:auto 1fr}}
.score-circle{width:96px;height:96px;flex-shrink:0;position:relative;margin:0 auto}
.score-circle svg{width:100%;height:100%;transform:rotate(-90deg)}
.sc-bg{fill:none;stroke:rgba(255,255,255,.12);stroke-width:7}
.sc-fill{fill:none;stroke:var(--red);stroke-width:7;stroke-linecap:round;stroke-dasharray:251;stroke-dashoffset:251;transition:stroke-dashoffset 1.2s cubic-bezier(.34,1.2,.64,1)}
.sc-inner{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.sc-num{font-size:24px;font-weight:900;color:var(--white);line-height:1}
.sc-den{font-size:11px;color:rgba(255,255,255,.45);font-weight:600}
.score-meta{text-align:center}
@media(min-width:600px){.score-meta{text-align:left}}
.score-pill{display:inline-flex;align-items:center;font-size:14px;font-weight:900;padding:6px 16px;border-radius:50px;margin-bottom:8px}
.score-pill.red{background:rgba(229,24,55,.2);color:#FCA5A5}
.score-pill.amber{background:rgba(217,119,6,.2);color:#FCD34D}
.score-pill.blue{background:rgba(255,255,255,.1);color:#93C5FD}
.score-pill.green{background:rgba(5,150,105,.2);color:#6EE7B7}
.score-type{font-size:14px;font-weight:700;color:rgba(255,255,255,.75);line-height:1.4;margin-bottom:8px}
.score-bench{font-size:12px;color:rgba(255,255,255,.5);line-height:1.5}

/* REPORT SECTION */
.report-section{background:var(--white);border-radius:var(--r);box-shadow:var(--sh-sm);padding:22px 24px;margin-bottom:14px}
.rs-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--grey-text);margin-bottom:10px;display:flex;align-items:center;gap:8px}
.rs-title::after{content:'';flex:1;height:1px;background:var(--grey-bdr)}
.rs-body{font-size:14px;color:var(--neutral);line-height:1.6}
.rs-body strong{color:var(--blue)}
.report-section.narrative{background:linear-gradient(135deg,rgba(19,47,81,.03) 0%,rgba(229,24,55,.03) 100%);border-left:3px solid var(--red)}
.report-section.narrative .rs-body{font-size:15px;line-height:1.65}

/* ANALYTICS CARD */
.analytics-card{background:var(--white);border-radius:var(--r);box-shadow:var(--sh-md);padding:26px 26px 22px;margin-bottom:16px;border:1px solid var(--grey-bdr)}
.analytics-head{margin-bottom:22px}
.analytics-sub{font-size:13px;color:var(--grey-text);line-height:1.5;margin-top:6px;max-width:600px}
.analytics-col-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--grey-text);margin-bottom:14px}

/* DISTRIBUTION GAUGE */
.dist-section{margin-bottom:26px;padding-bottom:22px;border-bottom:1px solid var(--grey-bdr)}
.dist-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.dist-title{font-size:13px;font-weight:800;color:var(--blue)}
.dist-score-label{font-size:12px;font-weight:700;color:var(--grey-text);padding:4px 12px;background:var(--grey-bg);border-radius:50px}
.dist-gauge{position:relative;height:58px;border-radius:8px;display:flex;box-shadow:var(--sh-sm)}
.dist-band{position:relative;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}
.dist-band:first-child{border-radius:8px 0 0 8px}
.dist-band:last-child{border-radius:0 8px 8px 0}
.dist-band.b-red{width:40%;background:linear-gradient(135deg,#E51837,#ff5275)}
.dist-band.b-amber{width:20%;background:linear-gradient(135deg,#D97706,#F59E0B)}
.dist-band.b-blue{width:20%;background:linear-gradient(135deg,#2563EB,#60A5FA)}
.dist-band.b-green{width:20%;background:linear-gradient(135deg,#059669,#34D399)}
.dist-band-lbl{font-size:10px;font-weight:800;color:var(--white);text-align:center;line-height:1.25;text-shadow:0 1px 2px rgba(0,0,0,.2);padding:0 6px}
.dist-band-lbl em{font-style:normal;opacity:.85;font-weight:600;font-size:9px}
.dist-avg{position:absolute;top:-8px;bottom:-8px;transform:translateX(-50%);pointer-events:none;display:flex;flex-direction:column;align-items:center}
.dist-avg-tick{width:2px;flex:1;background:rgba(11,11,11,.4)}
.dist-avg-lbl{font-size:9px;font-weight:700;color:var(--grey-text);text-transform:uppercase;letter-spacing:.5px;margin-top:3px}
.dist-marker{position:absolute;top:-14px;bottom:-14px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;transition:left 1.4s cubic-bezier(.34,1.2,.64,1);pointer-events:none}
.dist-marker-pin{width:4px;flex:1;background:var(--neutral);border-radius:2px;box-shadow:0 0 0 3px rgba(11,11,11,.08)}
.dist-marker-lbl{background:var(--neutral);color:var(--white);font-size:11px;font-weight:900;padding:4px 10px;border-radius:50px;margin-top:6px;white-space:nowrap;box-shadow:var(--sh-md)}

/* DIMENSION BARS */
.dim-bars{display:flex;flex-direction:column;gap:8px}
.dim-bar{background:var(--grey-bg);border-radius:var(--r-sm);padding:14px 16px;cursor:pointer;transition:background .15s;border:1px solid transparent}
.dim-bar:hover{background:rgba(19,47,81,.04);border-color:var(--grey-bdr)}
.dim-bar.open{background:var(--white);border-color:var(--grey-bdr);box-shadow:var(--sh-sm)}
.dim-bar-head{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.dim-bar-name{flex:1;font-size:13px;font-weight:800;color:var(--blue)}
.dim-bar-score{font-size:12px;font-weight:700;color:var(--grey-text);padding:2px 9px;background:var(--white);border-radius:50px;box-shadow:var(--sh-sm)}
.dim-bar.open .dim-bar-score{background:var(--grey-bg)}
.dim-bar-toggle{font-size:10px;color:var(--grey-text);transition:transform .2s;flex-shrink:0}
.dim-bar.open .dim-bar-toggle{transform:rotate(180deg)}
.dim-bar-track{height:8px;background:var(--grey-bdr);border-radius:8px;overflow:hidden}
.dim-bar-fill{height:100%;border-radius:8px;transition:width 1s cubic-bezier(.34,1.2,.64,1)}
.dim-bar-fill.red{background:linear-gradient(90deg,#E51837,#ff5275)}
.dim-bar-fill.amber{background:linear-gradient(90deg,#D97706,#F59E0B)}
.dim-bar-fill.blue{background:linear-gradient(90deg,#2563EB,#60A5FA)}
.dim-bar-fill.green{background:linear-gradient(90deg,#059669,#34D399)}
.dim-bar-detail{display:none;margin-top:12px;padding-top:12px;border-top:1px solid var(--grey-bdr)}
.dim-bar.open .dim-bar-detail{display:block;animation:dimOpen .25s cubic-bezier(.16,1,.3,1) both}
@keyframes dimOpen{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.dim-detail-list{display:flex;flex-direction:column;gap:6px}
.dim-detail-item{display:flex;align-items:flex-start;gap:8px;font-size:13px;line-height:1.45}
.dim-detail-item .di-icon{flex-shrink:0;width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;margin-top:1px}
.dim-detail-item.ok .di-icon{background:rgba(5,150,105,.12);color:var(--green)}
.dim-detail-item.gap .di-icon{background:rgba(229,24,55,.1);color:var(--red)}
.dim-detail-fix{font-size:12px;color:var(--neutral);line-height:1.45;margin-top:10px;padding:10px 12px;background:var(--grey-bg);border-radius:6px;border-left:3px solid var(--blue)}
.dim-detail-fix strong{color:var(--blue)}

/* INSIGHT CARDS */
.insight-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
@media(max-width:480px){.insight-row{grid-template-columns:1fr}}
.insight-card{border-radius:var(--r-sm);padding:15px}
.insight-card.str{background:rgba(5,150,105,.06);border:1.5px solid rgba(5,150,105,.2)}
.insight-card.rsk{background:rgba(229,24,55,.05);border:1.5px solid rgba(229,24,55,.15)}
.insight-lbl{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;margin-bottom:6px}
.insight-card.str .insight-lbl{color:var(--green)}
.insight-card.rsk .insight-lbl{color:var(--red)}
.insight-title{font-size:14px;font-weight:900;color:var(--blue);margin-bottom:4px}
.insight-body{font-size:12.5px;color:var(--neutral);line-height:1.45}

/* MARKET INTELLIGENCE */
.intel-market-head{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.intel-signal{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.7px;padding:4px 12px;border-radius:50px}
.intel-signal.growth{background:rgba(5,150,105,.1);color:#065F46}
.intel-signal.stable{background:rgba(37,99,235,.1);color:#1E40AF}
.intel-signal.shift{background:rgba(217,119,6,.1);color:#92400E}
.intel-signal.contract{background:rgba(229,24,55,.1);color:#991B1B}
.intel-signal-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.intel-signal.growth .intel-signal-dot{background:var(--green)}
.intel-signal.stable .intel-signal-dot{background:#2563EB}
.intel-signal.shift .intel-signal-dot{background:var(--amber)}
.intel-signal.contract .intel-signal-dot{background:var(--red)}
.intel-market-name{font-size:16px;font-weight:900;color:var(--blue)}
.intel-fact{font-size:14px;color:var(--neutral);line-height:1.55;margin-bottom:10px}
.intel-fact strong{color:var(--blue)}
.intel-angle{font-size:13px;color:var(--neutral);line-height:1.55;padding:12px 14px;background:rgba(19,47,81,.04);border-radius:var(--r-sm);border-left:3px solid var(--blue);margin-bottom:10px}
.intel-source{font-size:11px;color:var(--grey-text);font-style:italic}

/* RECOMMENDED VALUE ANGLE */
.angle-highlight{background:rgba(229,24,55,.05);border:1.5px solid rgba(229,24,55,.18);border-radius:var(--r-sm);padding:14px 16px;margin-top:14px}
.angle-highlight-lbl{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--red);margin-bottom:5px}
.angle-highlight-text{font-size:14.5px;font-weight:700;color:var(--blue);line-height:1.45}

/* CADENCE TABS */
.cad-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:14px;padding:4px;background:var(--grey-bg);border-radius:50px}
.cad-tab{flex:1;min-width:44px;padding:7px 10px;background:transparent;border:none;border-radius:50px;font-family:Lato,Arial,sans-serif;font-size:12px;font-weight:800;color:var(--grey-text);cursor:pointer;transition:all .15s;text-align:center}
.cad-tab:hover{color:var(--blue)}
.cad-tab.active{background:var(--white);color:var(--blue);box-shadow:var(--sh-sm)}
.cad-tab .cad-tab-day{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.5px;opacity:.7}
.cad-panel{display:none;padding:16px 18px;background:var(--grey-bg);border-radius:var(--r-sm);border-left:3px solid var(--grey-bdr)}
.cad-panel.active{display:block;animation:fadeUp .25s cubic-bezier(.16,1,.3,1) both}
.cad-panel.phone{border-left-color:#0891B2}
.cad-panel.email{border-left-color:var(--red)}
.cad-panel.linkedin{border-left-color:#7C3AED}
.cad-panel-type{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;margin-bottom:6px}
.cad-panel.phone .cad-panel-type{color:#0891B2}
.cad-panel.email .cad-panel-type{color:var(--red)}
.cad-panel.linkedin .cad-panel-type{color:#7C3AED}
.cad-panel-text{font-size:13px;color:var(--neutral);line-height:1.55}
.cad-panel-text strong{color:var(--blue)}
.cad-panel-evidence{font-size:11.5px;color:var(--grey-text);line-height:1.45;margin-top:8px;padding:7px 10px;background:var(--white);border-radius:6px;border-left:2px solid var(--grey-bdr)}

/* TOOL WORKFLOW */
.two-col-card{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:540px){.two-col-card{grid-template-columns:1fr}}
.tool-col{border-radius:var(--r-sm);padding:16px}
.tool-col.ff{background:rgba(124,58,237,.05);border:1.5px solid rgba(124,58,237,.15)}
.tool-col.ro{background:rgba(8,145,178,.05);border:1.5px solid rgba(8,145,178,.15)}
.tool-badge{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;margin-bottom:10px;display:block}
.tool-badge.ff{color:#7C3AED}
.tool-badge.ro{color:#0891B2}
.tool-list{list-style:none;display:flex;flex-direction:column;gap:6px}
.tool-list li{font-size:13px;color:var(--neutral);display:flex;align-items:flex-start;gap:7px;line-height:1.4}
.tool-list li::before{content:'\u2192';color:var(--grey-text);flex-shrink:0;font-size:11px;margin-top:2px}

/* WEEKS */
.week-list{display:flex;flex-direction:column;gap:8px}
.week-item{background:var(--grey-bg);border-radius:var(--r-sm);padding:14px 16px;border-left:3px solid var(--blue);cursor:pointer;transition:background .15s}
.week-item:hover{background:rgba(19,47,81,.06)}
.week-head{display:flex;align-items:center;gap:12px}
.week-num{flex-shrink:0;width:26px;height:26px;background:var(--blue);color:var(--white);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900}
.week-title{font-size:14px;font-weight:900;color:var(--blue);flex:1}
.week-toggle{font-size:10px;color:var(--grey-text);transition:transform .2s}
.week-item.open .week-toggle{transform:rotate(180deg)}
.week-body{font-size:13px;color:var(--neutral);line-height:1.55;padding-top:10px;padding-left:38px;display:none}
.week-item.open .week-body{display:block}
.week-body strong{color:var(--blue)}

/* SOURCES */
.sources-card{background:var(--white);border-radius:var(--r);box-shadow:var(--sh-sm);padding:16px 22px;margin-bottom:14px}
.sources-title{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--grey-text);margin-bottom:8px}
.sources-list{font-size:11px;color:var(--grey-text);line-height:1.6}

:focus-visible{outline:3px solid var(--red);outline-offset:2px}
@media(max-width:480px){
  .wrap{padding:20px 14px 52px}
  .report-header{padding:24px 18px}
  .report-section,.analytics-card{padding:18px 16px}
  .scale-seg-lbl{font-size:10px}
}
@media(prefers-reduced-motion:reduce){*{animation:none !important;transition:none !important}}
`;

    /* ============================= HTML ============================ */
    var HTML = `
<header class="hdr">
  <div class="hdr-inner">
    <div class="hdr-logo">
      <div class="hdr-mark"><svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="white" stroke-width="1.5"/><circle cx="7" cy="7" r="2.5" fill="white"/></svg></div>
      <div class="hdr-name">Build Your BD Plan<span>Firefish × Ringover</span></div>
    </div>
    <span class="hdr-tag" aria-hidden="true">Diagnostic</span>
  </div>
</header>

<div class="prog-wrap hidden" id="prog-wrap">
  <div class="prog-inner">
    <div class="prog-track"><div class="prog-fill" id="prog-fill" style="width:0%"></div></div>
    <div class="prog-meta">
      <span class="prog-label" id="prog-label">Step 1 of 2</span>
      <span class="prog-pulse" id="prog-pulse"><span class="prog-pulse-dot"></span><span id="prog-pulse-txt">Reading market signals</span></span>
      <span class="prog-name" id="prog-name">Your point of view</span>
    </div>
  </div>
</div>

<main class="wrap">

<div class="step active" id="step-gate">
  <div class="intro-hero">
    <div class="intro-body">
      <p class="intro-eyebrow">Firefish × Ringover · UK Recruitment BD Diagnostic</p>
      <h1 class="intro-title">Build your BD plan</h1>
      <p class="intro-desc">Six quick questions. Get a personalised readiness score, your live UK market signal and a 30-day plan you can act on.</p>
    </div>
  </div>
  <div class="gate-card">
    <p class="gate-card-title">First, who is this plan for?</p>
    <p class="gate-card-sub">Enter your details to start the diagnostic and get your personalised plan.</p>
    <div class="gate-field-group">
      <label class="gate-label" for="gate-name">Your name</label>
      <input id="gate-name" class="gate-field" type="text" autocomplete="name" placeholder="Alex Morgan" oninput="BDE.checkGate()" onkeydown="BDE.gateKey(event)">
    </div>
    <div class="gate-field-group">
      <label class="gate-label" for="gate-company">Company name</label>
      <input id="gate-company" class="gate-field" type="text" autocomplete="organization" placeholder="Your agency" oninput="BDE.checkGate()" onkeydown="BDE.gateKey(event)">
    </div>
    <div class="gate-field-group">
      <label class="gate-label" for="gate-email">Work email</label>
      <input id="gate-email" class="gate-field" type="email" inputmode="email" autocomplete="email" placeholder="alex@youragency.com" oninput="BDE.checkGate()" onkeydown="BDE.gateKey(event)">
      <p class="gate-error" id="gate-email-error">Enter a valid email address.</p>
    </div>
    <p class="gate-privacy"><svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 1l5 2v3.5c0 3.2-2.1 5.4-5 6.5-2.9-1.1-5-3.3-5-6.5V3l5-2z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg><span>We use these details to generate your plan and may follow up about it. We will not share them with anyone else.</span></p>
    <div class="gate-start-wrap">
      <button class="btn-next" id="gate-start" onclick="BDE.startApp()" disabled>Get started <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M7 3l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
  </div>
</div>

<div class="step" id="step-1">
  <div class="step-ind" style="margin-top:0">
    <div class="step-ind-left"><span class="si-dot" aria-hidden="true"></span><span class="si-txt">Step 1 of 2 — Your point of view</span></div>
    <span class="step-time">≈ 60s</span>
  </div>
  <div class="q-block">
    <p class="q-label">What is your target market?</p>
    <p class="q-helper">Pick where you can explain why a buyer should choose you. We'll show the live UK signal.</p>
    <div id="s1-market"></div>
    <div class="bench" id="bench-market"></div>
  </div>
  <div class="section-div"><div class="section-div-line"></div><span class="section-div-label">Account focus</span><div class="section-div-line"></div></div>
  <div class="q-block">
    <p class="q-label">Which accounts are you focused on?</p>
    <p class="q-helper">Pick the play to focus on first.</p>
    <div class="opt-grid two-col" id="s1-account" role="radiogroup" aria-label="Account play"></div>
    <div class="bench" id="bench-account"></div>
  </div>
  <div class="section-div"><div class="section-div-line"></div><span class="section-div-label">Reason to call</span><div class="section-div-line"></div></div>
  <div class="q-block">
    <p class="q-label">What client pain do you solve best?</p>
    <p class="q-helper">Lead with the problem, not the service — it becomes your opening line.</p>
    <div id="s1-problem"></div>
    <div class="bench" id="bench-problem"></div>
  </div>
  <div class="step-nav">
    <span></span>
    <button class="btn-next" id="s1-next" onclick="BDE.goTo(2)" disabled>
      Next: your readiness
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M7 3l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </div>
</div>

<div class="step" id="step-2">
  <div class="step-ind">
    <div class="step-ind-left"><span class="si-dot" aria-hidden="true"></span><span class="si-txt">Step 2 of 2 — Your engine readiness</span></div>
    <span class="step-time">≈ 60s</span>
  </div>
  <div class="q-block">
    <p class="q-label">How well is the buying committee mapped?</p>
    <p class="q-helper">Aim for two to three mapped contacts per account, each with verified details.</p>
    <div id="s2-coverage"></div>
    <div class="bench" id="bench-coverage"></div>
  </div>
  <div class="section-div"><div class="section-div-line"></div><span class="section-div-label">Usable data</span><div class="section-div-line"></div></div>
  <div class="q-block">
    <p class="q-label">Can your team act on the data?</p>
    <p class="q-helper">On 10 owned accounts — contacts, details, last touch and owner visible in under two minutes?</p>
    <div id="s2-data"></div>
    <div class="bench" id="bench-data"></div>
  </div>
  <div class="section-div"><div class="section-div-line"></div><span class="section-div-label">Review &amp; coaching</span><div class="section-div-line"></div></div>
  <div class="q-block">
    <p class="q-label">How do you review BD today?</p>
    <p class="q-helper">Activity shows effort; conversion shows progress.</p>
    <div id="s2-coaching"></div>
    <div class="bench" id="bench-coaching"></div>
  </div>
  <div class="step-nav">
    <button class="btn-back" onclick="BDE.goTo(1)"><svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true"><path d="M8 2L3 6.5l5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Back</button>
    <button class="btn-next" id="s2-next" onclick="BDE.unlock()" disabled>
      Build my plan
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 1v6M4 4.5l3-3 3 3M2 9.5A1.5 1.5 0 013.5 8h7A1.5 1.5 0 0112 9.5v2A1.5 1.5 0 0110.5 13h-7A1.5 1.5 0 012 11.5v-2z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </div>
</div>

<div class="step" id="step-report"><div id="report-content"></div></div>

</main>`;

    /* Inject CSS + HTML into the shadow root. */
    var styleEl = document.createElement('style');
    styleEl.textContent = CSS;
    root.appendChild(styleEl);
    var holder = document.createElement('div');
    holder.innerHTML = HTML;
    while (holder.firstChild) root.appendChild(holder.firstChild);

    /* ============================ HELPERS =========================== */
    function esc(s){if(!s)return'';return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

    /* ============================== DATA ============================ */
    var MARKETS=['Construction, Trades & Labour','Education','Energy, Offshore & Marine','Finance & Accountancy','HR & Rec2Rec','Manufacturing, Engineering, FMCG, Warehousing','Pharmaceutical & Life Sciences','Professional Services','Public & Not for Profit','Retail, Hospitality, Tourism & Leisure','Sales & Marketing','Social Care, Healthcare & Vets','Technology','Transportation'];

    var ACCOUNT_GROUPS=[
      {id:'defend',label:'Defend existing accounts',icon:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1.5l5 2v3.5c0 3.2-2.1 5.4-5 6.5-2.9-1.1-5-3.3-5-6.5V3.5l5-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'},
      {id:'grow',label:'Grow existing accounts',icon:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 11l3.5-3.5L8 10l5-5M10 5h3v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
      {id:'winback',label:'Win back lapsed clients',icon:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 8a5.5 5.5 0 105.5-5.5M2.5 3v3h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
      {id:'break',label:'Break into new accounts',icon:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'},
      {id:'cross',label:'Cross-sell across desks',icon:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 5h8l-2.5-2.5M13 11H5l2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
    ];

    var PROBLEMS=['Roles are staying open too long','Shortlist quality is inconsistent','Clients are relying on too many suppliers','Existing suppliers are underperforming','Salary expectations are moving quickly','Candidate availability is low','Hiring managers lack market visibility','Candidate drop-off is increasing','Compliance risk is slowing hiring','Workforce planning is reactive','Project delivery is at risk','Hiring processes are too slow','Clients are missing out on passive talent','Retention pressure is increasing','Internal teams are stretched','Hiring demand is unpredictable'];

    var COVERAGE=[
      {id:'one_cold',label:'One contact, and it is cold',short:'1 cold'},
      {id:'one_warm',label:'One warm contact',short:'1 warm'},
      {id:'two',label:'Two mapped contacts',short:'2 mapped'},
      {id:'three',label:'Three or more mapped contacts',short:'3+ mapped'},
      {id:'active',label:'Active relationships across several stakeholders',short:'Active'},
    ];
    var COVERAGE_SCORE={one_cold:4,one_warm:10,two:17,three:22,active:25};

    var DATA_OPTS=[
      {id:'rarely',label:'Rarely — it is scattered or out of date',short:'Rarely'},
      {id:'sometimes',label:'Sometimes — partial, needs chasing',short:'Sometimes'},
      {id:'mostly',label:'Mostly — a few gaps to fill',short:'Mostly'},
      {id:'yes',label:'Yes — clean, owned and current',short:'Yes, clean'},
    ];
    var DATA_SCORE={rarely:4,sometimes:12,mostly:19,yes:25};

    var COACHING=[
      {id:'none',label:'No structured BD review',short:'None'},
      {id:'activity',label:'We review activity — calls and emails sent',short:'Activity'},
      {id:'conversion',label:'We review conversion — meetings and pipeline',short:'Conversion'},
      {id:'evidence',label:'We review conversion and coach from real calls',short:'+ Coaching'},
    ];
    var COACHING_SCORE={none:2,activity:6,conversion:11,evidence:15};

    var MARKET_CTX={
      'Construction, Trades & Labour':{signal:'growth',fact:'Engineering and construction was the <strong>only UK sector</strong> to report stronger permanent demand in early 2026.',angle:'Lead with skills scarcity and project delivery risk — buyers here are still hiring while many sectors have paused.',value:'talent availability and project-delivery-risk insight',source:'REC Report on Jobs, Feb 2026'},
      'Education':{signal:'stable',fact:'Education hiring is broadly stable, with <strong>shortages persisting in specialist and STEM roles</strong>.',angle:'Lead with candidate availability and speed-to-cover — buyers face rota and cover pressure regardless of the slowdown.',value:'candidate availability and speed-to-cover',source:'REC Labour Market Tracker 2026'},
      'Energy, Offshore & Marine':{signal:'growth',fact:'Energy transition and infrastructure investment drive <strong>specialist demand across UK engineering disciplines</strong>.',angle:'Lead with candidate network depth and speed-to-shortlist — generalists cannot match a specialist on availability data.',value:'specialist candidate network depth',source:'REC / APSCo Hiring Trends 2026'},
      'Finance & Accountancy':{signal:'stable',fact:'Compliance and FCA-regulated hiring remains resilient; the <strong>Employment Rights Act 2025</strong> adds compliance workload from April 2026.',angle:'Lead with regulatory readiness and compliance hiring expertise — buyers are scrutinising supplier quality closely.',value:'compliance and FCA-regulated hiring expertise',source:'APSCo · Pinsent Masons ERA 2025'},
      'HR & Rec2Rec':{signal:'shift',fact:'The <strong>Employment Rights Act 2025 (April 2026)</strong> and new Fair Work Agency are driving senior HR and compliance demand.',angle:'Lead with regulatory expertise — ERA compliance and day-one rights are active concerns you can open with before a vacancy.',value:'ERA 2025 and Fair Work Agency compliance expertise',source:'Pinsent Masons ERA 2025 · GOV.UK'},
      'Manufacturing, Engineering, FMCG, Warehousing':{signal:'growth',fact:'Engineering was the standout UK sector for permanent demand in early 2026, with <strong>skills scarcity compounding</strong>.',angle:'Use the demand gap as a hook — most agencies are pulling back, so a targeted campaign positions you as the one still in market.',value:'specialist availability data',source:'REC Report on Jobs, Feb–Mar 2026'},
      'Pharmaceutical & Life Sciences':{signal:'stable',fact:'<strong>Regulated science staffing remains active</strong> despite the slowdown, with persistent candidate scarcity in specialist areas.',angle:'Lead with specialist network depth and a shortlist hypothesis — scarcity, not vacancy volume, is the defining pain.',value:'specialist talent network depth and a shortlist hypothesis',source:'APSCo Professional Staffing Trends 2026'},
      'Professional Services':{signal:'stable',fact:'Professional staffing stayed <strong>broadly static</strong> into Q1 2026 — more resilient than the wider market.',angle:'Lead with niche depth and senior placement track record — 2026 rewards specialists over generalists.',value:'niche depth and senior placement track record',source:'APSCo Hiring Trends with Bullhorn, 2026'},
      'Public & Not for Profit':{signal:'stable',fact:'Public sector hiring is relatively stable, with <strong>ERA 2025 adding compliance workload</strong> from April 2026.',angle:'Lead with compliance readiness and framework-savvy delivery — buyers need supplier confidence, not just volume.',value:'compliance readiness and framework-savvy delivery',source:'APSCo · GOV.UK ERA 2025'},
      'Retail, Hospitality, Tourism & Leisure':{signal:'contract',fact:'Retail and Hotel & Catering saw the <strong>sharpest drops in permanent vacancies</strong> across the UK in early 2026.',angle:'Lead with cost efficiency and operational continuity — buyers are margin-pressured, so the talk is doing more with less.',value:'cost-efficient, fast delivery and operational continuity',source:'REC Report on Jobs, Feb–Apr 2026'},
      'Sales & Marketing':{signal:'shift',fact:'UK permanent vacancies have fallen for <strong>28 consecutive months</strong>, but the decline is the slowest since May 2025.',angle:'Lead with intent signals and pipeline insight — buyers engage when the angle is specific; generic outreach fails.',value:'intent signals and pipeline insight',source:'REC Labour Market Tracker, Mar 2026'},
      'Social Care, Healthcare & Vets':{signal:'growth',fact:'Health and social care was the <strong>only UK sector to grow employment</strong> in December 2025 as overall payroll fell.',angle:'A defensive market — lead with workforce continuity and retention; providers want fewer, more reliable suppliers.',value:'workforce continuity and retention insight',source:'ONS Labour Market Bulletin, Jan 2026'},
      'Technology':{signal:'shift',fact:'AI roles are growing <strong>3× faster than the UK average</strong>; 71% of firms report a cybersecurity skills shortage.',angle:'Generic tech outreach is oversupplied — niche BD (AI, cyber, data) converts far higher. Lead with specialist availability.',value:'niche intent signals (AI / cyber / data) and specialist availability',source:'PwC AI Jobs Barometer · APSCo/REC 2026'},
      'Transportation':{signal:'shift',fact:'Driver and operational vacancies stay elevated; <strong>ERA 2025 zero-hours measures</strong> will reshape scheduling from late 2026.',angle:'Lead with compliance and scheduling expertise — zero-hours reform is a pressing concern that opens doors early.',value:'ERA 2025 scheduling and zero-hours compliance expertise',source:'APSCo · GOV.UK ERA 2025'},
    };

    var ACCOUNT_CTX={
      defend:'Lowest-risk play in 2026 — your existing database is your highest-ROI channel. Deepen and multi-thread before a client looks elsewhere.',
      grow:'Highly efficient — second-hire and cross-desk conversations convert faster than cold outreach right now.',
      winback:'One of the strongest plays this year. Dormant reactivation beats cold outreach when paired with a specific angle.',
      break:'Needs the sharpest differentiation — buyers are more selective than ever. Specific intelligence and a clear pre-vacancy angle win.',
      cross:'Compounds existing client value and protects revenue without adding headcount.',
    };

    /* ============================= STATE ============================ */
    var STATE={userName:'',company:'',email:'',market:null,account:null,problem:null,coverage:null,data:null,coaching:null};
    var currentStep='gate';
    var STEP_NAMES=['','Your point of view','Your engine readiness'];

    /* ============================== GATE ============================ */
    function gval(id){var el=$(id);return el?el.value.trim():''}
    function setVal(id,v){var el=$(id);if(el&&v)el.value=v}
    function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
    function checkGate(){
      var name=gval('gate-name'),company=gval('gate-company'),email=gval('gate-email');
      var ok=validEmail(email);
      var err=$('gate-email-error'),f=$('gate-email');
      if(email&&!ok){if(err)err.classList.add('visible');if(f)f.classList.add('invalid')}
      else{if(err)err.classList.remove('visible');if(f)f.classList.remove('invalid')}
      var btn=$('gate-start');if(btn)btn.disabled=!(name&&company&&ok);
    }
    function gateKey(e){if(e.key==='Enter'){e.preventDefault();var b=$('gate-start');if(b&&!b.disabled)startApp()}}

    function submitToHubSpot(name,company,email){
      if(!HUBSPOT.portalId||HUBSPOT.portalId==='YOUR_PORTAL_ID'||!HUBSPOT.formGuid||HUBSPOT.formGuid==='YOUR_FORM_GUID')return;
      try{
        var parts=name.trim().split(/\s+/);
        var first=parts.shift()||name;
        var last=parts.join(' ');
        var hutk=(document.cookie.match(/hubspotutk=([^;]+)/)||[])[1];
        var fields=[{name:'email',value:email},{name:'firstname',value:first}];
        if(last)fields.push({name:'lastname',value:last});
        fields.push({name:'company',value:company});
        var ctx={pageUri:location.href,pageName:document.title};
        if(hutk)ctx.hutk=hutk;
        var hostName=(HUBSPOT.region&&HUBSPOT.region.toLowerCase().indexOf('eu')===0)?'api-eu1.hsforms.com':'api.hsforms.com';
        var url='https://'+hostName+'/submissions/v3/integration/submit/'+HUBSPOT.portalId+'/'+HUBSPOT.formGuid;
        fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:fields,context:ctx})}).catch(function(){});
      }catch(e){}
    }

    var gateSubmitted=false;
    function startApp(){
      var name=gval('gate-name'),company=gval('gate-company'),email=gval('gate-email');
      if(!(name&&company&&validEmail(email))){checkGate();return}
      STATE.userName=name;STATE.company=company;STATE.email=email;save();
      if(!gateSubmitted){gateSubmitted=true;submitToHubSpot(name,company,email);}
      goTo(1);
    }

    /* ============================== NAV ============================= */
    function goTo(n){
      save();
      $('step-'+currentStep).classList.remove('active');
      currentStep=n;
      $('step-'+n).classList.add('active');
      var pw=$('prog-wrap'),fill=$('prog-fill'),pulse=$('prog-pulse');
      pw.classList.remove('hidden');
      if(n==='report'){
        fill.style.width='100%';
        $('prog-label').textContent='Plan ready';
        $('prog-name').textContent='Your BD plan';
        pulse.classList.remove('visible');
      }else{
        fill.style.width=((n-1)/2*100)+'%';
        $('prog-label').textContent='Step '+n+' of 2';
        $('prog-name').textContent=STEP_NAMES[n]||'';
        if(n===2){$('prog-pulse-txt').textContent='Calibrating your score';pulse.classList.add('visible')}
        else pulse.classList.remove('visible');
      }
      try{mount.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}
    }

    /* ====================== CARD SELECT (single) ==================== */
    function buildSingle(cid,items,key,onChange){
      var c=$(cid);if(!c)return;c.innerHTML='';
      items.forEach(function(item){
        var val=item.id,lbl=item.label;
        var card=document.createElement('div');
        card.className='opt-card';card.setAttribute('role','radio');card.setAttribute('tabindex','0');card.setAttribute('aria-label',lbl);card.setAttribute('aria-checked',STATE[key]===val?'true':'false');
        if(STATE[key]===val)card.classList.add('selected');
        card.innerHTML=(item.icon?'<span class="oc-icon" aria-hidden="true">'+item.icon+'</span>':'')+'<span class="oc-lbl">'+esc(lbl)+'</span><span class="oc-ind" aria-hidden="true"></span>';
        var sel=function(){c.querySelectorAll('.opt-card').forEach(function(x){x.classList.remove('selected');x.setAttribute('aria-checked','false')});card.classList.add('selected');card.setAttribute('aria-checked','true');STATE[key]=val;if(onChange)onChange();save()};
        card.addEventListener('click',sel);
        card.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();sel()}});
        c.appendChild(card);
      });
    }

    /* ====================== SCALE SELECT (meter) =================== */
    function buildScale(cid,items,key,onChange){
      var c=$(cid);if(!c)return;
      var n=items.length;
      var cur=items.findIndex(function(i){return i.id===STATE[key]});
      var segs='';
      items.forEach(function(item,i){segs+='<button type="button" class="scale-seg" data-i="'+i+'" role="radio" aria-checked="false" tabindex="-1" aria-label="'+esc(item.label)+'"><span class="scale-seg-lbl">'+esc(item.short)+'</span><span class="scale-seg-dot" aria-hidden="true"></span></button>'});
      c.innerHTML='<div class="scale" role="radiogroup"><div class="scale-track n'+n+'">'+segs+'</div><div class="scale-caption" aria-live="polite"></div></div>';
      var scale=c.querySelector('.scale');
      scale._items=items;scale._key=key;scale._change=onChange;
      scale.querySelectorAll('.scale-seg').forEach(function(seg){
        seg.addEventListener('click',function(){selectScale(scale,Number(seg.dataset.i),false)});
        seg.addEventListener('keydown',function(e){
          var i=Number(seg.dataset.i);
          if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();selectScale(scale,Math.min(i+1,n-1),true)}
          else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();selectScale(scale,Math.max(i-1,0),true)}
          else if(e.key===' '||e.key==='Enter'){e.preventDefault();selectScale(scale,i,false)}
        });
      });
      if(cur>=0)applyScale(scale,cur);
      else{var f=scale.querySelector('.scale-seg');if(f)f.setAttribute('tabindex','0')}
    }
    function selectScale(scale,idx,focus){
      STATE[scale._key]=scale._items[idx].id;
      applyScale(scale,idx);
      if(focus){var seg=scale.querySelector('.scale-seg[data-i="'+idx+'"]');if(seg)seg.focus()}
      if(scale._change)scale._change();
      save();
    }
    function applyScale(scale,idx){
      var n=scale._items.length;
      var tone=barTone((idx+1)/n);
      scale.querySelectorAll('.scale-seg').forEach(function(seg,i){
        seg.classList.remove('filled','active','t-red','t-amber','t-blue','t-green');
        seg.setAttribute('aria-checked','false');seg.setAttribute('tabindex','-1');
        if(i<=idx)seg.classList.add('filled','t-'+tone);
        if(i===idx){seg.classList.add('active');seg.setAttribute('aria-checked','true');seg.setAttribute('tabindex','0')}
      });
      var cap=scale.querySelector('.scale-caption');
      cap.textContent=scale._items[idx].label;cap.classList.add('visible');
    }

    /* ============================ COMBOBOX ========================== */
    function buildCombo(cid,items,key,onChange,placeholder){
      var c=$(cid);if(!c)return;
      var opts=items.map(function(i){return{val:i,lbl:i}});
      var cur=opts.filter(function(o){return o.val===STATE[key]})[0];var has=!!cur;
      c.innerHTML='<div class="combo'+(has?' has-value':'')+'" role="combobox" aria-expanded="false" aria-haspopup="listbox"><button type="button" class="combo-trigger" onclick="BDE.comboToggle(event,this)"><span class="combo-value'+(has?'':' placeholder')+'">'+(has?esc(cur.lbl):esc(placeholder||'Choose one…'))+'</span><svg class="combo-chevron" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="combo-dropdown"><div class="combo-search-wrap"><svg class="combo-search-icon" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="4.5" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 9.5L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><input class="combo-search" placeholder="Search…" oninput="BDE.comboFilter(this)" onkeydown="BDE.comboKey(event,this)"></div><div class="combo-options" role="listbox">'+opts.map(function(o){return'<div class="combo-opt'+(o.val===STATE[key]?' selected':'')+'" data-val="'+esc(o.val)+'" role="option" aria-selected="'+(o.val===STATE[key])+'" onclick="BDE.comboSelect(event,this)"><svg class="combo-opt-check" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7l3.5 3.5L12 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>'+esc(o.lbl)+'</span></div>'}).join('')+'</div></div></div>';
      c._comboKey=key;c._comboChange=onChange;
    }
    function closeAllCombos(){$all('.combo.open').forEach(function(c){c.classList.remove('open');c.setAttribute('aria-expanded','false')})}
    function comboToggle(ev,btn){if(ev)ev.stopPropagation();var combo=btn.closest('.combo');var open=combo.classList.contains('open');closeAllCombos();if(!open){combo.classList.add('open');combo.setAttribute('aria-expanded','true');var inp=combo.querySelector('.combo-search');if(inp)setTimeout(function(){inp.focus()},60)}}
    function comboFilter(input){var combo=input.closest('.combo');var q=input.value.toLowerCase().trim();var vis=0;combo.querySelectorAll('.combo-opt').forEach(function(opt){var show=!q||opt.textContent.toLowerCase().indexOf(q)!==-1;opt.style.display=show?'':'none';opt.classList.remove('kbd-active');if(show)vis++});var el=combo.querySelector('.combo-options');var nr=combo.querySelector('.combo-no-results');if(!vis){if(!nr){nr=document.createElement('div');nr.className='combo-no-results';nr.textContent='No matches';el.appendChild(nr)}}else if(nr)nr.remove()}
    function comboKey(ev,input){var combo=input.closest('.combo');var opts=[].slice.call(combo.querySelectorAll('.combo-opt')).filter(function(o){return o.style.display!=='none'});var idx=opts.findIndex(function(o){return o.classList.contains('kbd-active')});if(ev.key==='ArrowDown'){ev.preventDefault();if(idx>=0)opts[idx].classList.remove('kbd-active');idx=Math.min(idx+1,opts.length-1);if(opts[idx]){opts[idx].classList.add('kbd-active');opts[idx].scrollIntoView({block:'nearest'})}}else if(ev.key==='ArrowUp'){ev.preventDefault();if(idx>=0)opts[idx].classList.remove('kbd-active');idx=idx<=0?0:idx-1;if(opts[idx]){opts[idx].classList.add('kbd-active');opts[idx].scrollIntoView({block:'nearest'})}}else if(ev.key==='Enter'){ev.preventDefault();if(idx>=0&&opts[idx])comboSelect(null,opts[idx]);else if(opts.length===1)comboSelect(null,opts[0])}else if(ev.key==='Escape'){combo.classList.remove('open');combo.setAttribute('aria-expanded','false')}}
    function comboSelect(ev,opt){if(ev)ev.stopPropagation();var combo=opt.closest('.combo');var container=combo.parentElement;var val=opt.dataset.val;var lbl=opt.querySelector('span').textContent;combo.querySelectorAll('.combo-opt').forEach(function(o){o.classList.remove('selected');o.setAttribute('aria-selected','false')});opt.classList.add('selected');opt.setAttribute('aria-selected','true');var v=combo.querySelector('.combo-value');v.textContent=lbl;v.classList.remove('placeholder');combo.classList.add('has-value');combo.classList.remove('open');combo.setAttribute('aria-expanded','false');STATE[container._comboKey]=val;if(container._comboChange)container._comboChange();save();var s=combo.querySelector('.combo-search');if(s){s.value='';comboFilter(s)}}

    /* Close combos on clicks inside the widget (outside any combo) and on the page. */
    root.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.combo')))closeAllCombos()});
    document.addEventListener('click',function(e){var path=e.composedPath?e.composedPath():[];if(path.indexOf(mount)===-1)closeAllCombos()});

    /* =========================== BENCHMARKS ========================= */
    function showBench(elId,title,body,src,variant){
      var el=$(elId);if(!el)return;
      el.className='bench visible'+(variant?' '+variant:'');
      el.innerHTML='<div class="bench-head"><span class="bench-icon" aria-hidden="true">i</span><span class="bench-title">'+esc(title)+'</span></div><div class="bench-body">'+body+(src?'<em>'+esc(src)+'</em>':'')+'</div>';
    }
    function checkS1(){
      $('s1-next').disabled=!(STATE.market&&STATE.account&&STATE.problem);
      if(STATE.market){var c=MARKET_CTX[STATE.market];if(c){var v=c.signal==='growth'?'green':c.signal==='contract'?'amber':'';showBench('bench-market','UK '+STATE.market.split(',')[0]+' signal',c.fact,c.source,v)}}
      if(STATE.account){var f=ACCOUNT_CTX[STATE.account];if(f)showBench('bench-account','This play in 2026',f,'Firefish 2026 / REC')}
      if(STATE.problem)showBench('bench-problem','Why this works','Specific, named pain converts where generic outreach is ignored — the defining BD shift in 2026.','Firefish 2026');
    }
    function checkS2(){
      $('s2-next').disabled=!(STATE.coverage&&STATE.data&&STATE.coaching);
      if(STATE.coverage){
        var weak=STATE.coverage==='one_cold'||STATE.coverage==='one_warm';
        var ok=STATE.coverage==='three'||STATE.coverage==='active';
        showBench('bench-coverage','Coverage signal',weak?'<strong>Risk.</strong> A single-threaded account is one role change from going cold. Aim for two to three contacts.':ok?'<strong>Strong.</strong> Multi-threaded accounts convert far more reliably — durable pipeline, not vulnerable.':'<strong>Getting there.</strong> Two is the floor; add a third role to protect the account.',null,weak?'amber':ok?'green':'');
      }
      if(STATE.data){
        showBench('bench-data','Data signal',STATE.data==='yes'?'<strong>Ready.</strong> Clean, owned, current data is what makes coordinated outreach possible.':STATE.data==='mostly'?'<strong>Nearly there.</strong> Close the last gaps before launch so the campaign does not stall on admin.':'<strong>Enrich first.</strong> Gaps slow the campaign before it starts — agencies name CRM data the top ROI lever for 2026.',null,STATE.data==='yes'?'green':STATE.data==='mostly'?'':'amber');
      }
      if(STATE.coaching){
        showBench('bench-coaching','Coaching signal',STATE.coaching==='evidence'?'<strong>Evidence-based.</strong> Coaching from real calls is what turns learning into repeatable revenue.':STATE.coaching==='conversion'?'<strong>Good base.</strong> Next, coach the conversations behind the numbers using real examples.':'<strong>Go beyond activity.</strong> Volumes show effort, not quality — review conversion and coach from calls.',null,STATE.coaching==='evidence'?'green':STATE.coaching==='conversion'?'':'amber');
      }
    }

    /* ============================ SCORING =========================== */
    function calcScore(){
      var s=0;
      if(STATE.market)s+=10;if(STATE.account)s+=10;if(STATE.problem)s+=15;
      s+=COVERAGE_SCORE[STATE.coverage]||0;s+=DATA_SCORE[STATE.data]||0;s+=COACHING_SCORE[STATE.coaching]||0;
      return Math.min(s,100);
    }
    function scoreInfo(n){
      if(n>=80)return{status:'Ready to scale',cls:'green'};
      if(n>=60)return{status:'Ready to test',cls:'blue'};
      if(n>=40)return{status:'Needs tightening',cls:'amber'};
      return{status:'Not ready to launch',cls:'red'};
    }
    function getAreas(){
      return[
        {name:'Point of View',key:'pov',s:(STATE.market?10:0)+(STATE.account?10:0),m:20},
        {name:'Differentiation',key:'dif',s:STATE.problem?15:0,m:15},
        {name:'Account Coverage',key:'cov',s:COVERAGE_SCORE[STATE.coverage]||0,m:25},
        {name:'Data Readiness',key:'dat',s:DATA_SCORE[STATE.data]||0,m:25},
        {name:'Coaching & Review',key:'coa',s:COACHING_SCORE[STATE.coaching]||0,m:15},
      ].map(function(a){return Object.assign({},a,{pct:a.m>0?a.s/a.m:0})});
    }
    function getBDType(){
      var cov=COVERAGE_SCORE[STATE.coverage]||0,dat=DATA_SCORE[STATE.data]||0,coa=COACHING_SCORE[STATE.coaching]||0;
      if(dat<=12&&cov<=10)return'Foundations First';
      if(cov<=10&&dat>12)return'Contact-Light Account Team';
      if(dat<=12)return'Data Gaps Holding You Back';
      if(coa<=6&&cov>10&&dat>12)return'Activity Without Visibility';
      var sc=calcScore();
      if(sc>=80)return'Ready-to-Scale Team';
      if(sc>=60)return'Ready-to-Test Team';
      return'Tightening the Engine';
    }
    function getPeerBench(score){
      if(score>=80)return'Top quartile vs. UK mid-market agencies — 2026 Firefish benchmark';
      if(score>=60)return'Above the UK mid-market average';
      if(score>=40)return'Around the UK mid-market average';
      return'Below the UK mid-market average — focused changes move the score fast';
    }
    var STR_DESC={'Point of View':'Clear market and account focus — that shapes every other decision.','Differentiation':'You lead with a specific problem, not a generic pitch.','Account Coverage':'Multiple contacts mapped — pipeline stays durable when one relationship cools.','Data Readiness':'Usable data — consultants can act without chasing.','Coaching & Review':'You review conversion and coach from real conversations.'};
    var RISK_DESC={'Point of View':'Without a defined market and play, effort spreads too thin.','Differentiation':'Without a lead problem, outreach defaults to generic pitching.','Account Coverage':'One contact mapped leaves the account vulnerable to a single change.','Data Readiness':'Data gaps slow the campaign and blur the results.','Coaching & Review':'Reviewing activity keeps the team busy without getting better.'};

    function findById(arr,id){for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];return null}
    function getDimDetail(a){
      var items=[];var fix='';var o;
      switch(a.key){
        case'pov':
          items.push(STATE.market?{t:'ok',x:'Market: <strong>'+esc(STATE.market)+'</strong>'}:{t:'gap',x:'No market chosen'});
          o=findById(ACCOUNT_GROUPS,STATE.account);
          items.push(STATE.account?{t:'ok',x:'Account play: <strong>'+esc(o?o.label:'')+'</strong>'}:{t:'gap',x:'No account play chosen'});
          fix='Keep the first campaign to one market and one play — focus is what makes outreach answerable.';break;
        case'dif':
          items.push(STATE.problem?{t:'ok',x:'Lead problem: <strong>'+esc(STATE.problem)+'</strong>'}:{t:'gap',x:'No lead problem defined'});
          fix='Turn the problem into one short point of view for calls, emails and meetings.';break;
        case'cov':{var ok=STATE.coverage==='three'||STATE.coverage==='active';o=findById(COVERAGE,STATE.coverage);items.push({t:ok?'ok':'gap',x:'Coverage: <strong>'+esc(o?o.label:'')+'</strong>'});if(!ok)items.push({t:'gap',x:'Fewer than three mapped roles'});fix='Map four roles: commercial owner, operational user, gatekeeper, influencer. Aim for two to three before outreach.';break;}
        case'dat':{var ok2=STATE.data==='yes';o=findById(DATA_OPTS,STATE.data);items.push({t:ok2?'ok':'gap',x:'Data: <strong>'+esc(o?o.label:'')+'</strong>'});if(!ok2)items.push({t:'gap',x:'Consultants cannot act without chasing'});fix='Validate phone, email, title, owner, last touch and next step on your target set.';break;}
        case'coa':{var ok3=STATE.coaching==='evidence';o=findById(COACHING,STATE.coaching);items.push({t:ok3?'ok':'gap',x:'Review: <strong>'+esc(o?o.label:'')+'</strong>'});if(!ok3)items.push({t:'gap',x:'Not yet anchored in real call data'});fix='Review conversion by persona and coach one behaviour a week from real recordings.';break;}
      }
      return{items:items,fix:fix};
    }
    function barTone(p){if(p>=0.8)return'green';if(p>=0.6)return'blue';if(p>=0.4)return'amber';return'red'}
    function buildDimBars(areas){
      return areas.map(function(a){
        var pct=Math.round(a.pct*100),tone=barTone(a.pct),d=getDimDetail(a);
        var items=d.items.map(function(i){return'<div class="dim-detail-item '+i.t+'"><span class="di-icon" aria-hidden="true">'+(i.t==='ok'?'✓':'!')+'</span><span>'+i.x+'</span></div>'}).join('');
        return'<div class="dim-bar" onclick="BDE.toggleDimBar(this)" tabindex="0" role="button" aria-expanded="false" onkeydown="if(event.key===\\' \\'||event.key===\\'Enter\\'){event.preventDefault();BDE.toggleDimBar(this);}"><div class="dim-bar-head"><span class="dim-bar-name">'+esc(a.name)+'</span><span class="dim-bar-score">'+a.s+'/'+a.m+' · '+pct+'%</span><span class="dim-bar-toggle" aria-hidden="true">▼</span></div><div class="dim-bar-track" aria-label="Score '+pct+'%"><div class="dim-bar-fill '+tone+'" style="width:0%" data-target="'+pct+'"></div></div><div class="dim-bar-detail"><div class="dim-detail-list">'+items+'</div>'+(d.fix?'<p class="dim-detail-fix"><strong>Next step:</strong> '+esc(d.fix)+'</p>':'')+'</div></div>';
      }).join('');
    }
    function toggleDimBar(el){el.classList.toggle('open');el.setAttribute('aria-expanded',el.classList.contains('open'))}
    function getCoachFocus(risk){
      if(risk.key==='dif')return'opener quality — lead with the market insight, not a pitch';
      if(risk.key==='cov')return'multi-threading — map a second and third contact before chasing the first';
      if(risk.key==='dat')return'logging discipline — capture every call outcome and next step in Firefish';
      if(risk.key==='coa')return'reviewing conversion, not activity — coach from real Ringover calls';
      if(risk.key==='pov')return'account selection — agree why each account matters before outreach';
      return'next-step setting — close every call with a clear agreed action';
    }

    /* =========================== NARRATIVE ========================== */
    function buildNarrative(company,score,risk,acctLbl,market,problem,coach){
      var acct=esc(acctLbl.toLowerCase()),mkt=esc((market||'').split(',')[0]),prob=esc((problem||'').toLowerCase());
      var band;
      if(score>=80)band='That puts you in the top quartile of UK mid-market agencies — the engine is built, so focus on scaling what works.';
      else if(score>=60)band='That sits above the UK mid-market average — you are ready to test, and one or two fixes reach top quartile.';
      else if(score>=40)band='That is around the UK mid-market average. Tighten <strong>'+esc(risk.name.toLowerCase())+'</strong> before launch for the next gain.';
      else band='That is below the UK mid-market average, concentrated in <strong>'+esc(risk.name.toLowerCase())+'</strong> — the fastest place to improve.';
      var who=company?esc(company):'You';return who+' '+(company?'is':'are')+' focused on <strong>'+acct+'</strong> in <strong>'+mkt+'</strong>, leading with <strong>"'+prob+'"</strong>. '+band+' Coach '+esc(coach)+' first.';
    }
    function buildMarketIntel(market){
      var m=MARKET_CTX[market];if(!m)return'';
      var label=({growth:'Market growing',stable:'Market stable',shift:'Market shifting',contract:'Market contracting'})[m.signal]||m.signal;
      return'<div class="report-section"><p class="rs-title">UK market intelligence</p><div class="intel-market-head"><span class="intel-signal '+m.signal+'"><span class="intel-signal-dot"></span>'+esc(label)+'</span><span class="intel-market-name">'+esc(market.split(',')[0])+'</span></div><p class="intel-fact">'+m.fact+'</p><p class="intel-angle">'+esc(m.angle)+'</p><p class="intel-source">Source: '+esc(m.source)+'</p></div>';
    }

    /* ========================= BUILD REPORT ========================= */
    function unlock(){
      save();
      var btn=$('s2-next');btn.classList.add('loading');btn.innerHTML='Build your plan';
      setTimeout(function(){btn.classList.remove('loading');buildReport(calcScore(),scoreInfo(calcScore()))},260);
    }
    function buildReport(score,si){
      var bdType=getBDType(),areas=getAreas(),sorted=areas.slice().sort(function(a,b){return b.pct-a.pct});
      var str=sorted[0],risk=sorted[sorted.length-1];
      var acctObj=findById(ACCOUNT_GROUPS,STATE.account);var acctLbl=acctObj?acctObj.label:'your target accounts';
      var market=STATE.market||'your target market';
      var problem=STATE.problem||'the key hiring challenge';
      var mkt=MARKET_CTX[STATE.market];
      var value=mkt?mkt.value:'your specialist expertise';
      var coach=getCoachFocus(risk);
      var company=STATE.company||'Your agency';
      var firstName=(STATE.userName||'').trim().split(/\s+/)[0];
      var markerName=company.length<=16?company:company.slice(0,15)+'…';
      var circ=251,offset=circ*(1-score/100);
      var mk=market.split(',')[0];

      var cad=[
        {day:1,type:'email',label:'Value-led email',text:'"We are seeing '+esc(problem.toLowerCase())+' across <strong>'+esc(mk)+'</strong> teams. The agencies filling these roles fastest lean on '+esc(value)+'. Worth comparing notes?"',ev:mkt?mkt.fact.replace(/<[^>]+>/g,''):null},
        {day:2,type:'linkedin',label:'LinkedIn connect',text:'"Hi [Name], I work with '+esc(mk)+' leaders dealing with '+esc(problem.toLowerCase())+'. Thought it useful to connect."',ev:null},
        {day:3,type:'phone',label:'Phone — owner or operational user',text:'"We are speaking with [job title] leaders getting ahead of '+esc(problem.toLowerCase())+'. Is that showing up for you?" Log every outcome in Ringover.',ev:'A strong opener offers an insight and invites a reaction — it does not pitch.'},
        {day:4,type:'email',label:'Second stakeholder touch',text:'Light note to the gatekeeper or operational user: "I am speaking with [primary contact] about '+esc(problem.toLowerCase())+'. Seeing the same?"',ev:null},
        {day:5,type:'email',label:'Short follow-up',text:'"The short version: '+esc(value)+' is what separates the teams hiring well. Happy to share what is working across similar employers."',ev:'Follow-up within 24–48 hours is the highest-leverage discipline change in mid-market BD.'},
        {day:7,type:'linkedin',label:'LinkedIn nudge',text:'"Are you seeing the same with '+esc(problem.toLowerCase())+' in '+esc(mk)+' right now?" One question. No pitch.',ev:null},
        {day:10,type:'phone',label:'Phone + close-out',text:'"Should I park this, speak to someone else, or pick it up next month?" Update account status in Firefish.',ev:'The strongest teams know when to recycle rather than keep chasing.'},
      ];
      var cadTabs=cad.map(function(c,i){return'<button class="cad-tab'+(i===0?' active':'')+'" data-day="'+c.day+'" onclick="BDE.cadTab('+c.day+')"><span class="cad-tab-day">Day</span>'+c.day+'</button>'}).join('');
      var cadPanels=cad.map(function(c,i){return'<div class="cad-panel '+c.type+(i===0?' active':'')+'" id="cad-panel-'+c.day+'"><p class="cad-panel-type">'+esc(c.label)+'</p><p class="cad-panel-text">'+c.text+'</p>'+(c.ev?'<p class="cad-panel-evidence">'+esc(c.ev)+'</p>':'')+'</div>'}).join('');

      var weeks=[
        {n:1,title:'Focus &amp; map the committee',body:'Lock the market (<strong>'+esc(mk)+'</strong>) and play (<strong>'+esc(acctLbl.toLowerCase())+'</strong>), define the angle — <strong>'+esc(value)+'</strong> — and map four roles: commercial owner, operational user, gatekeeper, influencer. Do not launch until contacts are clear.'},
        {n:2,title:'Audit &amp; enrich the data',body:'Validate phone, email, title, owner, last touch and next step in Firefish. The goal is usable data, not more data.'},
        {n:3,title:'Launch across 20–30 accounts',body:'Run the cadence across the set. Call in Ringover and log every outcome in Firefish — activity outside the plan cannot be coached.'},
        {n:4,title:'Review &amp; coach one variable',body:'Review conversion by persona and message. Coach <strong>'+esc(coach)+'</strong>. Improve one thing before scaling.'},
      ];
      var weekItems=weeks.map(function(w,i){return'<div class="week-item'+(i===0?' open':'')+'" onclick="BDE.toggleWeek(this)"><div class="week-head"><span class="week-num">'+w.n+'</span><span class="week-title">'+w.title+'</span><span class="week-toggle" aria-hidden="true">▼</span></div><div class="week-body">'+w.body+'</div></div>'}).join('');

      $('report-content').innerHTML=
      '<div class="report-header"><p class="rh-eyebrow">'+(firstName?esc(firstName)+', your':'Your')+' account-based BD plan</p><h1 class="rh-title">BD readiness report</h1><p class="rh-agency">'+esc(company)+' · '+esc(mk)+'</p><div class="report-top"><div class="score-circle" role="img" aria-label="Score '+score+' out of 100"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="sc-bg" cx="50" cy="50" r="40"/><circle class="sc-fill" id="sc-fill" cx="50" cy="50" r="40" style="stroke-dashoffset:'+circ+'"/></svg><div class="sc-inner"><span class="sc-num" id="sc-num">0</span><span class="sc-den">/100</span></div></div><div class="score-meta"><div class="score-pill '+si.cls+'">'+esc(si.status)+'</div><p class="score-type">'+esc(bdType)+'</p><p class="score-bench">'+esc(getPeerBench(score))+'</p></div></div></div>'+
      '<div class="analytics-card"><div class="analytics-head"><p class="rs-title">Your BD engine analytics</p><p class="analytics-sub">Five dimensions of a repeatable BD engine. Tap any bar for what scored and the fix.</p></div><div class="dist-section"><div class="dist-head"><span class="dist-title">Where you sit on the UK mid-market scale</span><span class="dist-score-label">'+score+'/100 · '+esc(si.status)+'</span></div><div class="dist-gauge"><div class="dist-band b-red"><span class="dist-band-lbl">Not ready<br><em>0–39</em></span></div><div class="dist-band b-amber"><span class="dist-band-lbl">Needs work<br><em>40–59</em></span></div><div class="dist-band b-blue"><span class="dist-band-lbl">Ready to test<br><em>60–79</em></span></div><div class="dist-band b-green"><span class="dist-band-lbl">Ready to scale<br><em>80–100</em></span></div><div class="dist-avg" style="left:52%"><span class="dist-avg-tick"></span><span class="dist-avg-lbl">UK avg</span></div><div class="dist-marker" id="dist-marker" style="left:0%"><span class="dist-marker-pin"></span><span class="dist-marker-lbl">'+esc(markerName)+' · '+score+'</span></div></div></div><p class="analytics-col-title">Dimension breakdown · tap for detail</p><div class="dim-bars">'+buildDimBars(areas)+'</div><div class="insight-row"><div class="insight-card str"><p class="insight-lbl">Strongest area</p><p class="insight-title">'+esc(str.name)+'</p><p class="insight-body">'+esc(STR_DESC[str.name]||'Build from here.')+'</p></div><div class="insight-card rsk"><p class="insight-lbl">Biggest risk</p><p class="insight-title">'+esc(risk.name)+'</p><p class="insight-body">'+esc(RISK_DESC[risk.name]||'Address before launch.')+'</p></div></div></div>'+
      '<div class="report-section narrative"><p class="rs-title">Where you stand</p><p class="rs-body">'+buildNarrative(company,score,risk,acctLbl,market,problem,coach)+'</p></div>'+
      buildMarketIntel(STATE.market)+
      '<div class="report-section"><p class="rs-title">Your recommended first play</p><p class="rs-body">Run a focused <strong>'+esc(acctLbl.toLowerCase())+'</strong> campaign in <strong>'+esc(market)+'</strong>, leading with <strong>"'+esc(problem)+'"</strong>. Keep it to 20–30 accounts so you can see what converts.</p><div class="angle-highlight"><p class="angle-highlight-lbl">Lead with this before a vacancy exists</p><p class="angle-highlight-text">'+esc(value.charAt(0).toUpperCase()+value.slice(1))+'</p></div></div>'+
      '<div class="report-section"><p class="rs-title">Your 10-day cadence — tap any day</p><div class="cad-tabs" role="tablist">'+cadTabs+'</div>'+cadPanels+'</div>'+
      '<div class="report-section"><p class="rs-title">Connect the workflow</p><div class="two-col-card"><div class="tool-col ff"><span class="tool-badge ff">Firefish — the account plan</span><ul class="tool-list"><li>Enrich and complete records before launch</li><li>Segment by market, desk and campaign</li><li>Assign ownership, avoid duplicates</li><li>Track activity and next steps across the committee</li></ul></div><div class="tool-col ro"><span class="tool-badge ro">Ringover — the conversation</span><ul class="tool-list"><li>Click-to-call from the account record</li><li>Log every call outcome instantly</li><li>Keep calling visible to managers</li><li>Coach from real calls, not opinion</li></ul></div></div></div>'+
      '<div class="report-section"><p class="rs-title">30-day plan — tap any week</p><div class="week-list">'+weekItems+'</div></div>'+
      '<div class="sources-card"><p class="sources-title">Data sources</p><p class="sources-list">KPMG &amp; REC UK Report on Jobs (2026) · ONS Labour Market Bulletin · APSCo Hiring Trends with Bullhorn (2026) · Firefish Annual Recruitment Report 2026 · UK Employment Rights Act 2025 · PwC AI Jobs Barometer · Firefish × Ringover Recruitment BD Playbook.</p></div>';

      goTo('report');
      setTimeout(function(){
        var fill=$('sc-fill'),num=$('sc-num');
        if(fill)fill.style.strokeDashoffset=offset;
        if(num){var cur=0;var iv=setInterval(function(){cur=Math.min(cur+score/40,score);num.textContent=Math.round(cur);if(cur>=score)clearInterval(iv)},25)}
        var marker=$('dist-marker');if(marker)marker.style.left=score+'%';
        $all('.dim-bar-fill').forEach(function(b){var t=b.dataset.target;if(t)requestAnimationFrame(function(){b.style.width=t+'%'})});
      },250);
    }
    function cadTab(day){$all('.cad-tab').forEach(function(t){t.classList.toggle('active',Number(t.dataset.day)===day)});$all('.cad-panel').forEach(function(p){p.classList.remove('active')});var p=$('cad-panel-'+day);if(p)p.classList.add('active')}
    function toggleWeek(el){el.classList.toggle('open')}

    /* ============================ PERSIST =========================== */
    function save(){try{localStorage.setItem('bde_gated_v1',JSON.stringify(STATE))}catch(e){}}
    function load(){try{var raw=localStorage.getItem('bde_gated_v1');if(!raw)return;var d=JSON.parse(raw);['userName','company','email','market','account','problem','coverage','data','coaching'].forEach(function(k){if(d[k])STATE[k]=d[k]})}catch(e){try{localStorage.removeItem('bde_gated_v1')}catch(_){}}}

    /* ====================== EXPOSE INLINE HANDLERS ================== */
    window.BDE=window.BDE||{};
    window.BDE.checkGate=checkGate;
    window.BDE.gateKey=gateKey;
    window.BDE.startApp=startApp;
    window.BDE.goTo=goTo;
    window.BDE.unlock=unlock;
    window.BDE.comboToggle=comboToggle;
    window.BDE.comboFilter=comboFilter;
    window.BDE.comboKey=comboKey;
    window.BDE.comboSelect=comboSelect;
    window.BDE.toggleDimBar=toggleDimBar;
    window.BDE.cadTab=cadTab;
    window.BDE.toggleWeek=toggleWeek;

    /* ============================== INIT ============================ */
    load();
    buildCombo('s1-market',MARKETS,'market',checkS1,'Choose your target market…');
    buildSingle('s1-account',ACCOUNT_GROUPS,'account',checkS1);
    buildCombo('s1-problem',PROBLEMS,'problem',checkS1,'Choose the lead client problem…');
    buildScale('s2-coverage',COVERAGE,'coverage',checkS2);
    buildScale('s2-data',DATA_OPTS,'data',checkS2);
    buildScale('s2-coaching',COACHING,'coaching',checkS2);
    checkS1();checkS2();
    setVal('gate-name',STATE.userName);setVal('gate-company',STATE.company);setVal('gate-email',STATE.email);
    if(STATE.userName&&STATE.company&&validEmail(STATE.email||'')){goTo(1)}else{checkGate()}
  }

  /* Run once the DOM is ready. */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
