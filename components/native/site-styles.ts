// The site's own stylesheet, after the design's recipe (recipe-styles.ts carries the tokens and base rules).
// One system: pine field, white panels, one apricot line (the limit), one ink block (the file).
export const siteStyles: string = `
:root{--container:1240px;--gutter:clamp(16px,4vw,32px);--space-section:clamp(48px,7vw,88px);--space-group:clamp(20px,3vw,32px);--space-related:12px;--surface-alt:#0F5A50;--ink:#10231F;--ink-muted:#3d5a54;--on-accent:#10231F;--accent-soft:#FFF1D8;--radius:16px;--radius-control:8px;--ss-sticky-top:96px}
html{scroll-behavior:smooth}
body{font-family:var(--font-body)}
.skip{position:absolute;left:16px;top:-80px;z-index:100;background:var(--accent);color:var(--on-accent);padding:12px 20px;border-radius:var(--radius-control);font-weight:700}
.skip:focus{top:12px}
.wrap{overflow-x:clip}
a{color:var(--accent-deep)}.ss-band a,.on-field a{color:var(--accent)}
.on-field a:hover{color:#FFD08A}.panel a:hover,.ss-section:not(.ss-band) a:hover{color:#0B463F}
p{margin:0}
.panel p+p,.ss-flow p+p{margin-block-start:var(--space-related)}
.panel{color:var(--ink)}.panel :is(h2,h3){color:var(--ink)}
h1,h2,h3{overflow-wrap:anywhere}
.lead{font-size:20px;line-height:1.5;max-width:60ch}

/* Brand */
.brand{display:inline-flex;align-items:center;gap:10px;min-height:44px;color:#fff;text-decoration:none;font:800 20px/1 var(--font-display);letter-spacing:-.01em}
.brand:hover{color:var(--accent)}
.brand:focus-visible{outline:3px solid var(--accent);outline-offset:4px;border-radius:6px}
.brand-mark{width:32px;height:32px;flex:none;border-radius:8px;background:var(--accent);display:grid;place-items:center;gap:0}
.brand-mark span{display:block;width:26px;height:6px;border-radius:2px;background:var(--ink);margin:2px 0;transform-origin:left center}
.brand-mark span:nth-child(2){width:18px}.brand-mark span:nth-child(3){width:10px}

/* Buttons: one flat fill, one family */
.btn{gap:8px;min-width:0;text-align:center}
.btn:hover{cursor:pointer}
.btn[aria-disabled=true]:hover{cursor:not-allowed}
.btn[aria-busy=true]{cursor:progress}
.btn-sm{min-height:40px;padding:0 16px;font-size:16px}
.btn-quiet{background:transparent;color:var(--accent-deep);border-color:var(--accent-deep)}
.btn-quiet:hover{background:var(--surface-quiet);border-color:var(--accent)}
.btn-quiet:active{background:#B9E0D4}
.btn-link{display:inline-flex;align-items:center;min-height:24px;background:none;border:0;padding:2px 0;color:var(--accent-deep);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.btn-link:hover{color:#0B463F;text-decoration-thickness:2px}
.btn:disabled{opacity:.6}
.link-plain{text-decoration:none}
.panel :is(a,button,summary):focus-visible,.on-field :focus-visible{outline-color:var(--accent)}
.panel :is(a,button,summary,[tabindex]):focus-visible{outline-color:var(--accent-deep)}

/* Header */
.vc-header{background:var(--background);color:#fff}
.vc-header nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:#fff;text-decoration:none;font-weight:700;font-size:17px}
.vc-header nav a:hover{color:var(--accent)}
.vc-header nav a[aria-current=page]{color:var(--accent);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:8px}
.vc-header-drawer{top:calc(100% + 8px);inset-inline-end:var(--gutter)}
.vc-header .ss-header-drawer nav{display:flex;flex-direction:column}
.vc-header .ss-header-drawer a{min-height:44px}
.vc-header-drawer .ss-header-drawer{width:min(20rem,calc(100vw - 32px))}
.vc-menu-wrap{position:relative}
.vc-menu-wrap>summary{color:#fff;min-height:44px;min-width:44px;justify-content:center;border-radius:var(--radius-control)}
.vc-menu-wrap>summary:hover{color:var(--accent)}
.vc-menu-wrap .ss-header-drawer{position:absolute;top:calc(100% + 8px);inset-inline-end:0;width:min(20rem,calc(100vw - 32px));display:flex;flex-direction:column;gap:4px;padding:16px;background:#fff;border-radius:var(--radius);box-shadow:0 12px 32px rgb(0 0 0/.28)}
.vc-menu-wrap .ss-header-drawer a{display:flex;align-items:center;min-height:44px;color:var(--ink);text-decoration:none;font-weight:700;padding:0 8px;border-radius:var(--radius-control)}
.vc-menu-wrap .ss-header-drawer a:hover{background:var(--surface-quiet);color:var(--ink)}
.vc-menu-wrap .ss-header-drawer a[aria-current=page]{color:var(--accent-deep);text-decoration:underline}
.vc-menu-wrap>summary::-webkit-details-marker{display:none}

/* First screen */
.vc-hero{padding-block:clamp(24px,4vw,48px) clamp(32px,5vw,64px);display:grid;gap:var(--space-group)}
.vc-hero h1{color:#fff;font-size:clamp(38px,5.2vw,68px);max-width:18ch}
.vc-hero .lead{color:var(--text-on-field-quiet)}
.vc-trust{display:flex;flex-wrap:wrap;gap:4px 20px;color:var(--text-on-field-quiet);font-size:17px}
.vc-trust li{display:flex;align-items:center;gap:8px;min-height:24px}
.vc-trust li::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--accent);flex:none}

/* Workbench */
.vc-work{background:var(--card);color:var(--ink);border-radius:var(--radius);padding:clamp(16px,2.5vw,32px);display:grid;gap:clamp(16px,2vw,28px);grid-template-columns:minmax(0,5fr) minmax(0,4fr) minmax(0,4fr)}
.vc-col{display:flex;flex-direction:column;gap:var(--space-related);min-width:0}
.vc-col>h2,.vc-col>h3{display:flex;align-items:baseline;gap:8px;color:var(--ink)}
.vc-col>h2>span,.vc-col>h3>span{font:700 14px/1 var(--font-body);color:var(--ink-muted)}
.vc-col-label{margin:0;font-size:14px;font-weight:700;color:var(--ink-muted)}
.drop{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:172px;padding:20px;background:#fff;text-align:center;color:var(--ink)}
.drop.has-file{display:none}
.drop.is-over{border-style:solid;border-color:var(--accent);background:var(--surface-quiet)}
.drop input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.drop:has(input:focus-visible){outline:3px solid var(--accent-deep);outline-offset:2px}
.drop svg{color:var(--accent-deep)}
.drop p{color:var(--ink-muted);font-size:15px}
.drop-hint{font-size:15px;color:var(--ink-muted)}
.drop .btn{pointer-events:none}
.drop-error{color:var(--error);font-size:15px}
.queue{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.qrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;background:var(--surface-quiet);border-radius:var(--radius-control);padding:12px}
.qrow.is-done{background:#fff}
.qname{font-weight:700;overflow-wrap:anywhere}
.qmeta{grid-column:1;font-size:14px;color:var(--ink-muted);font-variant-numeric:tabular-nums}
.qacts{grid-column:2;grid-row:1/span 2;display:flex;flex-direction:column;gap:4px;align-items:stretch}
.qgauge{grid-column:1/-1;height:8px;border-radius:4px;background:#fff;position:relative;overflow:hidden}
.qgauge i{position:absolute;inset:0 auto 0 0;background:var(--accent-deep);transform-origin:left center;transition:transform .4s ease-out}
.qgauge.is-over i{background:var(--error)}
.qverdict{grid-column:1/-1;font-size:14px;font-weight:700;color:var(--accent-deep)}
.qverdict.is-over{color:var(--error)}
.vc-prog{grid-column:1/-1;display:flex;flex-direction:column;gap:4px}
.vc-prog-text{font-size:14px;color:var(--ink-muted)}
.progress{height:8px;border-radius:4px;background:#fff;overflow:hidden}
.progress>i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s linear}
.qdl{grid-column:2}
.vc-fields{display:grid;gap:12px}
.field-wrap{display:grid;gap:4px}
.field-wrap>label,.field-wrap>span:first-child{font-size:14px;font-weight:700;color:var(--ink-muted)}
.field-wrap output{justify-self:end;font-size:14px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;margin-top:-20px}
select.field{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10' viewBox='0 0 16 10'%3E%3Cpath d='M2 2l6 6 6-6' fill='none' stroke='%230F5A50' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 12px center;padding-right:36px;cursor:pointer}
select.field:hover{border-color:var(--accent)}
.field:hover{border-color:var(--accent)}
.field::placeholder{color:#5b7a74}
.check{display:flex;align-items:center;gap:10px;min-height:40px;cursor:pointer;font-size:16px}
.check input{appearance:none;width:22px;height:22px;flex:none;border:2px solid var(--accent-deep);border-radius:5px;background:#fff;display:grid;place-items:center;margin:0;cursor:pointer}
.check input:checked{background:var(--accent-deep)}
.check input:checked::after{content:"";width:11px;height:6px;border:solid #fff;border-width:0 0 2.5px 2.5px;transform:translateY(-1px) rotate(-45deg)}
.check input:hover{border-color:var(--accent)}
.check small{display:block;color:var(--ink-muted)}
.vc-hint{font-size:14px;color:var(--ink-muted)}
.vc-limit{display:grid;gap:4px}
.vc-limit-line{height:28px;position:relative;background:var(--surface-quiet);border-radius:6px;overflow:hidden}
.vc-limit-line>i{position:absolute;inset:0 auto 0 0;width:var(--fill,0%);background:var(--ink);transition:width .5s ease-out}
.vc-limit-line.is-over>i{background:var(--error)}
.vc-limit-line::after{content:"";position:absolute;inset:0 0 0 var(--line,100%);width:3px;background:var(--accent)}
.vc-limit-line.is-over::after{background:var(--accent)}
.vc-limit-text{display:flex;justify-content:space-between;gap:12px;font-size:14px;color:var(--ink-muted);font-variant-numeric:tabular-nums}
.vc-limit-text b{color:var(--ink)}
.vc-limit-text .over{color:var(--error);font-weight:700}
.vc-primary{width:100%;min-height:56px;font-size:20px}
.vc-result{display:flex;flex-direction:column;gap:var(--space-related);animation:none}
.vc-result h3{display:flex;align-items:center;gap:10px}
.vc-verdict{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border-radius:14px;background:var(--accent-soft);color:#7a4a00;font:700 14px/1 var(--font-body)}
.vc-verdict.is-over{background:#FBE3E1;color:var(--error)}
.vc-empty{color:var(--ink-muted);font-size:15px}
.dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 16px;margin:0;font-variant-numeric:tabular-nums}
.dl dt{color:var(--ink-muted)}.dl dd{margin:0;font-weight:700;text-align:right}
.dl .big{font:800 28px/1.1 var(--font-display)}
.vc-result .btn{width:100%}
.vc-result.is-in>*{animation:vc-rise .45s ease-out both}
.vc-result.is-in>*:nth-child(2){animation-delay:.06s}.vc-result.is-in>*:nth-child(3){animation-delay:.12s}.vc-result.is-in>*:nth-child(4){animation-delay:.18s}
@keyframes vc-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.vc-preview{width:100%;border-radius:var(--radius-control);background:var(--ink);display:block;aspect-ratio:16/9;object-fit:contain}
.vc-error{color:var(--error);font-size:15px}

/* Sections below the tool */
.ss-section{color:var(--ink)}
.ss-band{color:#fff}
.ss-band :is(h2,h3){color:#fff}
.ss-band .ss-lead{color:var(--text-on-field-quiet)}
.ss-band :is(p,li){color:var(--text-on-field-quiet)}
.ss-band strong,.ss-band .ss-point-title{color:#fff}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:0;grid-template-columns:repeat(3,minmax(0,1fr))}
.steps li{padding:20px 24px 24px 0;border-top:4px solid var(--accent);display:grid;gap:8px;align-content:start}
.steps li+li{padding-left:24px}
.steps b{font:800 40px/1 var(--font-display);color:var(--ink)}
.steps h3{font-size:20px}
.steps p{color:var(--ink-muted);font-size:16px}
.photo{margin:0;display:grid;gap:12px}
.photo img{display:block;width:100%;height:auto;border-radius:var(--radius);aspect-ratio:4/3;object-fit:cover}
.photo figcaption{font-size:14px;color:var(--ink-muted)}
.facts{list-style:none;margin:0;padding:0;display:grid;gap:0}
.facts li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 16px;padding:16px 0;border-top:1px solid var(--line)}
.facts b{font:800 32px/1.1 var(--font-display);grid-column:2;grid-row:1/span 2;font-variant-numeric:tabular-nums;text-align:right}
.facts span{color:var(--ink-muted);font-size:15px}
.tbl-wrap{overflow-x:auto}
.tbl{width:100%;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}
.tbl caption{text-align:start;color:var(--ink-muted);font-size:15px;padding-bottom:12px}
.tbl th,.tbl td{text-align:start;padding:14px 12px;border-bottom:1px solid var(--line);vertical-align:top}
.tbl th{font-family:var(--font-display);font-weight:700}
.tbl thead th{border-top:3px solid var(--ink);border-bottom:3px solid var(--ink)}
.tbl td:not(:first-child),.tbl th:not(:first-child){text-align:right}
.tbl tr>*:first-child{padding-left:0}
.tbl .yes{color:var(--accent-deep);font-weight:700}.tbl .no{color:var(--ink-muted)}
.tbl-num{font-weight:700}
.qa{display:grid;gap:0;max-width:none}
.qa details{padding:16px 0;border-top:1px solid var(--line)}
.qa details:last-child{border-bottom:1px solid var(--line)}
.qa summary{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:44px;cursor:pointer;font:700 18px/1.3 var(--font-display);list-style:none}
.qa summary::-webkit-details-marker{display:none}
.qa summary::after{content:"";width:10px;height:10px;flex:none;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:translateY(-2px) rotate(45deg)}
.qa details[open] summary::after{transform:translateY(1px) rotate(225deg)}
.qa summary:hover{color:var(--accent-deep)}
.qa details p{max-width:80ch;color:var(--ink-muted);padding-top:4px}
.band-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-group);margin:0}
.band-facts div{display:grid;gap:4px;align-content:start;border-top:4px solid var(--accent);padding-top:12px}
.band-facts strong{font:800 48px/1 var(--font-display);color:#fff;font-variant-numeric:tabular-nums}
.band-facts span{color:var(--text-on-field-quiet);font-size:16px}

/* Inner pages */
.page-hero{padding-block:clamp(32px,5vw,64px) var(--space-group);display:grid;gap:var(--space-related)}
.page-hero h1{color:#fff;max-width:22ch}
.page-hero .lead{color:var(--text-on-field-quiet)}
.page-hero .vc-trust{margin-top:4px}
.crumbs{display:flex;gap:8px;font-size:15px;color:var(--text-on-field-muted)}
.crumbs a{color:var(--text-on-field-muted);text-decoration:none;min-height:24px;display:inline-flex;align-items:center}
.crumbs a:hover{color:var(--accent)}
.paper{background:var(--card);border-radius:var(--radius);padding:clamp(20px,3vw,40px);color:var(--ink)}
.paper :is(h2,h3){color:var(--ink)}
.paper :is(a,button,input,textarea,select,summary):focus-visible{outline-color:var(--accent-deep)}

/* Pricing */
.toggle{display:inline-flex;gap:4px;padding:4px;background:var(--surface-quiet);border-radius:12px;align-self:start}
.toggle label{position:relative;display:inline-flex}
.toggle input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.toggle span{display:inline-flex;align-items:center;min-height:40px;padding:0 18px;border-radius:8px;font-weight:700;color:var(--accent-deep);cursor:pointer}
.toggle input:checked+span{background:#fff;color:var(--ink)}
.toggle input:focus-visible+span{outline:3px solid var(--accent-deep);outline-offset:2px}
.toggle input:hover+span{background:color-mix(in srgb,#fff 55%,var(--surface-quiet))}
.plans{display:grid;gap:var(--space-group);grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
.plan{display:flex;flex-direction:column;gap:var(--space-related);padding:28px;background:var(--card);border-radius:var(--radius);color:var(--ink)}
.plan.lead-plan{background:var(--ink);color:#fff}
.plan.lead-plan :is(h2,h3){color:#fff}
.plan .tag{align-self:start;display:inline-flex;min-height:28px;align-items:center;padding:0 12px;border-radius:14px;background:var(--accent);color:var(--on-accent);font:700 14px/1 var(--font-body)}
.plan h2,.plan h3{font-size:26px}
.plan .benefit{color:var(--ink-muted);font-size:16px;min-height:3.2em}
.plan.lead-plan .benefit{color:var(--text-on-field-quiet)}
.price{display:grid;gap:2px}
.price .now{display:flex;align-items:baseline;gap:6px;font:800 56px/1 var(--font-display);font-variant-numeric:tabular-nums}
.price .now small{font:700 16px/1.2 var(--font-body)}
.price .was{color:var(--ink-muted);font-size:16px}
.price .was s{font-weight:700}
.plan.lead-plan .was{color:var(--text-on-field-quiet)}
.price .terms{font-size:14px;color:var(--ink-muted)}
.plan.lead-plan .terms{color:var(--text-on-field-quiet)}
.plan ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:16px}
.plan li{display:grid;grid-template-columns:20px minmax(0,1fr);gap:8px;align-items:start}
.plan li::before{content:"";width:12px;height:7px;margin-top:8px;border:solid var(--accent);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg)}
.plan li.off{color:var(--ink-muted)}
.plan li.off::before{border-color:var(--ink-muted);transform:rotate(45deg) scale(.8);width:10px;height:10px;margin-top:7px}
.plan .btn{width:100%;margin-top:auto}
.plan.lead-plan .btn-primary{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.plan.lead-plan .btn-primary:hover{background:#FFC66B;border-color:#FFC66B}
.plan.lead-plan .btn-primary:active{background:#E89A1E}
.plans-note{font-size:15px;color:var(--ink-muted)}

/* Contact */
.contact-grid{display:grid;gap:var(--space-group);grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:start}
.contact-form{display:grid;gap:16px}
.contact-form label{display:grid;gap:6px;font-weight:700}
.contact-form :is(input,textarea){width:100%;font:400 17px/1.5 var(--font-body)}
.contact-form textarea{min-height:180px;padding:12px;resize:vertical}
.contact-form input{padding:0 12px}
.contact-form input:hover,.contact-form textarea:hover{border-color:var(--accent)}
.contact-form [aria-invalid=true]{border-color:var(--error)}
.contact-form .btn{justify-self:start;min-width:220px}
.form-status{font-size:16px;color:var(--accent-deep);font-weight:700;min-height:24px}
.form-status.is-error{color:var(--error)}
.ask-list{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.ask-list li{background:var(--surface-quiet);border-radius:var(--radius-control);padding:14px 16px;font-size:16px}
.ask-list b{display:block}

/* Legal: the ledger */
.legal-grid{display:grid;gap:var(--space-group);grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.ledger{display:grid;gap:0;align-content:start}
.ledger>div{display:grid;gap:2px;padding:16px 0;border-top:3px solid var(--accent)}
.ledger b{font:700 17px/1.3 var(--font-display)}
.ledger span{color:var(--ink-muted);font-size:15px}
.ledger .aside-note{border:0;padding:16px;background:var(--surface-quiet);border-radius:var(--radius-control)}

/* Refund: the route a cancellation takes */
.route{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0}
.route li{position:relative;padding:24px 20px 8px 0;display:grid;gap:6px;align-content:start}
.route li::before{content:"";position:absolute;top:0;left:0;right:0;height:4px;background:var(--accent-deep)}
.route li:last-child::before{background:var(--accent)}
.route b{font:700 15px/1.3 var(--font-display);color:var(--ink-muted)}
.route strong{font:800 26px/1.1 var(--font-display)}
.route p{font-size:15px;color:var(--ink-muted)}
.refund-rows{display:grid;gap:0}
.refund-rows>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:4px 24px;padding:16px 0;border-top:1px solid var(--line)}
.refund-rows>div>*{grid-row:1/span 2}
.refund-rows dt{font-weight:700;font-size:17px}
.refund-rows dt small{display:block;font-weight:400;color:var(--ink-muted);font-size:15px}
.refund-rows dd{margin:0;color:var(--ink-muted)}

/* Footer */
.vc-footer{background:var(--background);color:#fff;border-top:4px solid var(--accent)}
.vc-footer-columns{grid-template-columns:2fr 1fr 1fr 1fr;align-items:start}
.vc-footer h2,.vc-footer h3{font-size:17px;color:var(--accent);margin:0 0 4px}
.vc-footer ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.vc-footer a{display:inline-flex;align-items:center;min-height:32px;color:#fff;text-decoration:none;font-size:16px}
.vc-footer a:hover{color:var(--accent);text-decoration:underline}
.vc-footer .ss-footer-small{color:var(--text-on-field-quiet);font-size:15px}
.vc-footer .ss-footer-small p{max-width:80ch}
.vc-footer .ss-footer-small a{display:inline;min-height:0;color:var(--accent)}
.vc-fine{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:8px}
.vc-fine li{display:flex;align-items:center;gap:8px;font-size:15px;color:var(--text-on-field-quiet)}
.vc-fine li::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--accent)}
.vc-footer .brand{font-size:18px}
.ship-note{font-size:14px}

/* Phone */
@media (max-width:1100px){
.vc-work{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.vc-work .vc-col-result{grid-column:1/-1;grid-row:2}
.vc-work .vc-col-input{grid-row:1;grid-column:1}.vc-work .vc-col-limit{grid-row:1;grid-column:2}
.vc-work.is-phone-first .vc-col-result{display:none}
}
@media (max-width:719px){
.vc-hero h1{max-width:none}
.vc-work{grid-template-columns:minmax(0,1fr);padding:16px}
.vc-work .vc-col-result{grid-column:1;grid-row:1}
.vc-work .vc-col-input{grid-row:2;grid-column:1}.vc-work .vc-col-limit{grid-row:3;grid-column:1}
.steps,.route{grid-template-columns:minmax(0,1fr)}
.steps li+li,.route li+li{padding-left:0}
.steps li,.route li{padding-inline:0 0 12px}
.band-facts{grid-template-columns:minmax(0,1fr) 1fr}
.plans,.contact-grid,.legal-grid{grid-template-columns:minmax(0,1fr)}
.vc-footer-columns{grid-template-columns:repeat(2,minmax(0,1fr))}
.vc-footer-columns>*:first-child{grid-column:1/-1}
.facts b{font-size:26px}
.qacts{flex-direction:row}
.qacts .btn-link{min-height:32px;padding-inline:6px}
.vc-sticky-dl{position:sticky;bottom:8px;z-index:15;padding:8px;border-radius:var(--radius-control);background:var(--card);box-shadow:0 -2px 16px rgb(16 35 31/.18)}
.tbl-wrap{margin-inline:-16px;padding-inline:16px}
}
@media (prefers-reduced-motion:reduce){.vc-result.is-in>*,.qgauge i,.progress>i,.vc-limit-line>i{animation:none;transition:none}}
/* Platform surfaces (header drop, phone drawer, account menu) are light cards on the pine ground. */
.ss-header-drop,.ss-header-drawer,[data-shipsite-account-menu]{--surface:#FFFFFF;--text:var(--text-on-field);--text-muted:var(--ink-muted);--line:#dfe7e4}
.btn-secondary,.field,.ss-header-drawer .btn-secondary{color:var(--ink)}
.ss-section{background:var(--card);color:var(--ink)}
.ss-band .vc-work :is(h2,h3,.vc-step,.vc-fine,.vc-fine li,.vc-btn,.vc-file-name,.vc-empty,.vc-progress-label,.vc-visually-hidden+label){color:var(--ink)}
.ss-band .vc-work .vc-fine li{color:var(--ink-muted)}
.ss-band .vc-work :is(.btn-primary,.vc-btn-primary,.vc-start){color:#fff}
.ss-section a{color:var(--accent-deep)}
.ss-band .vc-work :is(h2,.vc-step,.vc-fine,.vc-col-result,.vc-queue,.vc-queue li,.vc-notice,.vc-progress-label,.vc-progress-pct,.vc-drop,.vc-drop-hint,.vc-estimate,.vc-result){color:var(--ink)}
.ss-band .vc-work .vc-fine,.ss-band .vc-work .vc-drop-hint,.ss-band .vc-work :is(.vc-meta,.vc-estimate,.vc-progress-label,.vc-fine li,.vc-table td,.vc-table small){color:var(--ink-muted)}
.ss-band .vc-work .vc-btn-primary{background:var(--accent-deep);color:#fff}
.vc-legal-rail a,.ss-band a[href^="#"]{color:#fff;text-decoration:underline;text-decoration-color:#cfede4}
.vc-legal-rail a:hover{color:#fff;text-decoration-color:#fff}
.ss-section.ss-band{background:var(--band,#0b3d36);color:#fff}
.ss-band :is(h2,.ss-lead,.ss-flow p,.ss-flow li,.vc-fine,.vc-fine li){color:#fff}
.ss-band .ss-lead,.ss-band .vc-fine li{color:#cfede4}
.ss-band .btn{background:var(--accent);color:var(--on-accent)}

.vc-btn[aria-disabled=true],.vc-work .btn[aria-disabled=true]{background:var(--surface-quiet);color:var(--accent-deep);border-color:var(--surface-quiet);cursor:not-allowed}
.vc-btn[aria-disabled=true]:hover{background:#3f7d74}
/* Section rhythm: one seam size between sections; tone steps, no rules. */
.vc-page .ss-section{padding-top:0;padding-bottom:0}
.vc-page .ss-section+ .ss-section{margin-top:64px}
.vc-page .ss-section+ .ss-band{margin-top:64px}
.vc-page .ss-band+ .ss-section{outline:0}
.vc-page .ss-section+ .ss-band{margin-top:0}
.vc-page .ss-band{padding-top:56px;padding-bottom:56px}
.vc-page .ss-band+.ss-section{margin-top:56px}
.vc-page .ss-band+.ss-band{margin-top:0}
.vc-page .ss-section,.vc-page .ss-band{scroll-margin-top:88px}
.vc-page h2{margin:0 0 12px}
.vc-page h2~*{margin-top:0}
.vc-page h2 ~ .ss-lead{margin-bottom:24px}
.vc-page h2 ~ p{margin-top:0}
.vc-page h2 ~ p:first-of-type{margin-top:12px}
.vc-page h2 ~ .vc-legal-list{margin-top:12px}
.vc-page h2 ~ .qa{margin-top:0}
.vc-page h2 ~ .plan-grid,.vc-page h2 ~ .contact-grid{margin-top:24px}
/* Not-ready primary keeps its shape, only quieter. */
.vc-work .vc-btn[aria-disabled=true]{min-height:44px}
.vc-work .vc-btn[aria-disabled=true]:hover{background:var(--surface-quiet);cursor:not-allowed}
/* Section titles on the light ground. */
.vc-page .ss-section h2{color:var(--ink)}
.vc-page .ss-band h2{color:#fff}


/* ---------- Inner pages: page rhythm (appended) ---------- */
.vc-page h1{margin:0;font-weight:800;letter-spacing:-.02em;line-height:1.05;text-wrap:balance}
.vc-page h3{color:inherit}
.vc-page p,li{line-height:1.55;text-wrap:pretty}
.vc-page a{color:var(--accent-deep);text-underline-offset:2px}
.vc-page a:hover{color:#0a3f38}
.vc-page :is(a,button,input,select,textarea,summary):focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.vc-lede{font-size:17px;line-height:1.5;max-width:72ch}
.vc-page-head{padding:28px 0 32px}
.vc-page-head h1{font-size:clamp(34px,4.2vw,56px);margin:0 0 10px}
.vc-page-head p{font-size:17px;max-width:78ch;margin:0}

/* ---------- Pricing ---------- */
.vc-billing-toggle{display:inline-flex;border-radius:10px;padding:4px;background:var(--surface-quiet);gap:4px;margin:0 0 28px}
.vc-billing-toggle label{position:relative;cursor:pointer;margin:0}
.vc-billing-toggle input{position:absolute;opacity:0;width:1px;height:1px}
.vc-billing-toggle span{display:inline-flex;align-items:center;min-height:40px;padding:8px 18px;border-radius:8px;font-weight:600;color:#0F5A50}
.vc-billing-toggle label:hover span{background:#fff}
.vc-billing-toggle input:checked+span{background:var(--accent);color:#10231F}
.vc-billing-toggle input:focus-visible+span{outline:3px solid var(--accent-deep);outline-offset:2px}
.vc-plan-grid{display:grid;gap:20px;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;margin-top:8px}
.vc-plan{position:relative;background:#fff;border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:10px;min-width:0;border:2px solid #D5E2DF}
.vc-plan.is-featured{border:3px solid var(--accent);background:#FFF7EA}
.vc-plan-flag{position:absolute;top:-14px;left:20px;background:var(--accent);color:#10231F;font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px}
.vc-plan h3{margin:4px 0 0;font-size:24px}
.vc-plan-price{font-size:40px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.vc-plan-price s{font-size:20px;font-weight:600;color:#5B6F6B;margin-left:8px}
.vc-plan-terms{font-size:14px;color:#3C514D;margin:0}
.vc-plan-body{margin:6px 0 0;font-size:16px}
.vc-plan-items{list-style:none;padding:0;margin:4px 0 12px;font-size:15px}
.vc-plan-items li{position:relative;padding-left:20px}
.vc-plan-items li::before{content:"";position:absolute;left:2px;top:.6em;width:9px;height:5px;border-left:2px solid var(--accent-deep);border-bottom:2px solid var(--accent-deep);transform:rotate(-45deg)}
.vc-plan .vc-btn{width:100%;margin-top:auto}
.vc-plan-cancel{font-size:13px;color:#3C514D;margin:4px 0 0}
.vc-table-wrap{overflow-x:auto;margin-top:12px}
.vc-page table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}
.vc-page th,.vc-page td{border-bottom:1px solid #D5E2DF;padding:12px;text-align:left;vertical-align:top}
.vc-page th{font-weight:700;background:var(--surface-quiet)}
.vc-page caption{text-align:left;font-weight:600;padding:0 0 10px}

/* ---------- Contact ---------- */
.vc-contact{display:grid;gap:40px;grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:start}
.vc-contact-side{background:#F3F7F6;border-radius:16px;padding:24px}
.vc-contact-form{display:grid;gap:16px;max-width:640px}
.vc-contact-form label{font-weight:600;font-size:15px}
.vc-contact-form :is(input,textarea){width:100%;margin-top:6px}
.vc-contact-form textarea{min-height:150px;resize:vertical;border:1.5px solid #6B7F7B;border-radius:10px;padding:10px 12px;font:400 16px/1.5 var(--font-body,inherit);color:#10231F;background:#fff}
.vc-contact-form textarea:hover{border-color:#0F5A50}
.vc-contact-status{min-height:24px;font-weight:600;margin:0}
.vc-contact-form .vc-btn{justify-self:start;min-width:220px}
.vc-prose{max-width:78ch}

/* ---------- Legal ---------- */
.vc-legal-body,.vc-legal-section{max-width:84ch}
.vc-legal-list{margin:0}
.vc-legal-list dt{font-weight:700;margin-top:14px}
.vc-legal-list dd{margin:0 0 6px 0}

@media (max-width:820px){
 .vc-plan-grid,.vc-plan-grid-yearly,.vc-contact{grid-template-columns:minmax(0,1fr)}
 .vc-plan.is-featured{order:-1}
 .vc-page-head{padding:20px 0 24px}
}
@media (prefers-reduced-motion:reduce){.vc-page *{animation:none!important;transition:none!important}}
`;
