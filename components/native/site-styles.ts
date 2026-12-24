// The site's own sheet. Tokens come from recipe-styles.ts (pine ground, amber accent,
// white cards); every page, the chrome and the tool are styled here.
const S = 8;
const sp = (n: number) => `${n * S}px`;

export const siteStyles: string = `
/* main paints a white ground here, so the ink tokens follow it (no white text on white). */
:root{--surface:#FFFFFF;--surface-alt:#F1F7F5;--line:#CFE0DB;--text:var(--ink);--text-muted:color-mix(in srgb, var(--text) 62%, var(--surface));--container:1200px;--space-section:clamp(56px,8vw,96px);--space-group:${sp(4)};--space-related:${sp(1.5)};--ink:#10231F;--pine-2:#0F5A50;--pine-3:#083530}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:96px}
body{font-size:18px;line-height:1.6}
main{background:var(--surface);color:var(--ink)}
.wrap{min-height:100vh;display:flex;flex-direction:column}
main{flex:1}
.skip{position:absolute;left:${sp(2)};top:-80px;z-index:50;background:var(--accent);color:var(--ink);padding:${sp(1.5)} ${sp(2)};border-radius:var(--radius-control);font-weight:700}
.skip:focus{top:${sp(2)};color:var(--ink)}
.ss-container{max-width:var(--container);padding-inline:clamp(16px,4vw,${sp(4)})}
h1,h2,h3{color:inherit}
main a{color:var(--pine-2)}
main a:hover{color:var(--pine-3)}
.ss-band a,.vc-header a,.vc-footer a,.vc-page-head a{color:var(--accent)}
b,strong{font-weight:700}

/* chrome */
.vc-header{background:var(--background);position:sticky;top:0;z-index:20}
.vc-header .brand,.vc-footer .brand{display:inline-flex;align-items:center;gap:${sp(1)};min-height:44px;font:800 20px/1 var(--font-display);color:#fff;text-decoration:none}
.brand-mark{flex:none}
.vc-header a:hover{color:var(--accent)}
.vc-header [aria-current=page]{color:var(--accent);text-decoration-thickness:2px}
.ss-header-nav{gap:${sp(3)}}
.ss-header-nav a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none;font-size:17px}
.ss-header-nav a:hover{text-decoration:underline}
.ss-header-menu>summary{padding-inline:${sp(1.5)};border:1px solid #CFEDE4;border-radius:var(--radius-control);color:#fff}
.ss-header-drawer a{color:#fff;min-height:44px;font-size:17px}
.vc-footer{background:var(--pine-3);color:#fff;padding-inline:0}
.vc-footer .ss-footer-columns{grid-template-columns:2fr repeat(auto-fit,minmax(9rem,1fr))}
.vc-footer h2{font-size:14px;font-weight:700;text-transform:none;letter-spacing:0;margin:0}
.vc-footer ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${sp(0.5)}}
.vc-footer a{display:inline-block;padding-block:4px;text-decoration:none;color:#CFEDE4}
.vc-footer a:hover{color:var(--accent);text-decoration:underline}
.vc-footer .brand{color:#fff}
.vc-fine{font-size:var(--step-small);color:var(--text-on-field-quiet);margin:0}
.vc-footer .vc-fine{display:flex;flex-wrap:wrap;gap:${sp(0.5)} ${sp(3)};list-style:none}
.ss-footer-small{color:#CFEDE4}

/* page rhythm */
main .ss-section{padding-block:clamp(40px,6vw,${sp(8)})}
main .ss-section>.ss-container{display:flex;flex-direction:column;gap:${sp(3)}}
main .ss-section h2{color:var(--ink);max-width:22ch}
main .ss-band{background:var(--background);color:#fff}
main .ss-band h2,main .ss-band h3{color:#fff}
.ss-band p{max-inline-size:var(--ss-lead)}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:${sp(2.5)};counter-reset:s}
.steps li{background:var(--surface-alt);padding:${sp(3)};border-radius:var(--radius);display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:${sp(2)};align-items:start}
.steps li>b{grid-row:1;grid-column:1;width:36px;height:36px;border-radius:50%;background:var(--pine-2);color:#fff;font:800 16px/36px var(--font-display);text-align:center}
.steps li>h3{grid-row:1;grid-column:2;margin:0;align-self:center}
.steps li>p{grid-column:2;margin:${sp(1)} 0 0;max-inline-size:var(--ss-lead)}
/* A code-drawn figure of the whole path, so scanning visitors see the shape of the job without reading the steps. */
.vc-flow{margin:${sp(3)} 0 0;display:grid;gap:${sp(1.5)}}
.vc-flow svg{width:100%;height:auto;display:block}
.vc-flow-box{fill:#fff;stroke:var(--pine-2)}
.vc-flow-num circle{fill:var(--pine-2)}
.vc-flow-num text{fill:#fff;font:800 11px var(--font-display);text-anchor:middle}
.vc-flow-label{fill:var(--ink);font:600 13px var(--font-body);text-anchor:middle}
.vc-flow-arrow line{stroke:var(--text-muted);stroke-width:2}
.vc-flow-arrow polygon{fill:var(--text-muted)}
.vc-flow figcaption{color:var(--text-muted);font-size:15px}
.band-facts{display:grid;gap:${sp(3)}}
@media(min-width:720px){.band-facts{grid-template-columns:repeat(4,1fr)}}
.band-facts strong{display:block;font:800 clamp(28px,3.4vw,40px)/1.1 var(--font-display);color:var(--accent)}
.band-facts span{color:#CFEDE4}
.tbl-wrap,.vc-table-wrap{overflow-x:auto}
.tbl,.vc-table{width:100%;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}
.tbl caption,.vc-table caption{text-align:left;color:var(--text-muted);padding-bottom:${sp(1.5)}}
.tbl th,.tbl td,.vc-table th,.vc-table td{padding:${sp(1.5)} ${sp(2)};text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
.tbl thead th,.vc-table thead th{font-family:var(--font-display);font-weight:700;background:var(--surface-alt)}
.tbl .yes{color:var(--pine-2);font-weight:700}
.tbl .no{color:#8A3A35;font-weight:700}
.qa{display:grid;gap:${sp(1)};max-inline-size:var(--ss-lead)}
.qa details{background:var(--surface-alt);border-radius:var(--radius-control);padding:0 ${sp(3)}}
.qa summary{cursor:pointer;min-height:48px;display:flex;align-items:center;font-weight:700;list-style:none}
.qa summary::-webkit-details-marker{display:none}
.qa summary::after{content:"+";margin-left:auto;font:700 22px/1 var(--font-display);color:var(--pine-2)}
.qa details[open] summary::after{content:"–"}
.qa p{margin:0 0 ${sp(2)}}
.photo{margin:0}.photo img{width:100%;height:auto;border-radius:var(--radius);display:block}
.photo figcaption{font-size:var(--step-small);color:var(--text-muted);margin-top:${sp(1)}}
.ss-points{gap:${sp(3)}}
.ss-points li,.ss-points>div{background:var(--surface-alt);padding:${sp(3)};border-radius:var(--radius)}
.ss-points h3{margin-bottom:${sp(0.5)}}
#start{align-items:flex-start;text-align:left}
#start .btn{margin-top:${sp(1)}}

/* buttons */
.btn,.vc-btn{display:inline-flex;align-items:center;justify-content:center;gap:${sp(1)};min-height:48px;padding:0 ${sp(3)};border-radius:var(--radius-control);border:2px solid transparent;font:700 17px/1.2 var(--font-display);cursor:pointer;text-decoration:none;transition:background-color .15s,border-color .15s,color .15s,opacity .15s}
.btn-primary,.vc-btn-primary{background:var(--accent);color:var(--ink);border-color:var(--accent)}
/* the band and head link rules above would recolour a filled button's ink; the ink on the accent stays. */
main .btn-primary,main .vc-btn-primary,main .btn-primary:hover,main .vc-btn-primary:hover{color:var(--ink)}
main .ss-section .is-featured h2,main .ss-section .vc-contact-side h2{color:#fff}
.btn-primary:hover,.vc-btn-primary:hover{background:#FFC768;border-color:#FFC768;color:var(--ink)}
.btn-primary:active,.vc-btn-primary:active{background:#E8981F;border-color:#E8981F}
.btn-secondary,.vc-btn-secondary{background:#fff;color:var(--ink);border-color:var(--pine-2)}
.btn-secondary:hover,.vc-btn-secondary:hover{border-color:var(--accent);background:var(--surface-alt)}
.btn-secondary:active,.vc-btn-secondary:active{background:var(--line)}
.btn[aria-disabled=true],.vc-btn[aria-disabled=true],.vc-btn:disabled{background:#B9CCC6;border-color:#B9CCC6;color:#33473F;cursor:not-allowed;opacity:1}
.ss-band .vc-btn[aria-disabled=true]{background:#1E5D54;border-color:#1E5D54;color:#CFEDE4}
.btn:focus-visible,.vc-btn:focus-visible,.vc-btn-secondary:focus-visible{outline:3px solid var(--accent-deep);outline-offset:2px}
.ss-band :focus-visible,.vc-header :focus-visible,.vc-footer :focus-visible{outline-color:var(--accent)}
.vc-linkbtn{background:none;border:0;padding:${sp(0.5)} 0;min-height:44px;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.vc-linkbtn:hover{color:var(--accent)}

/* home first screen */
.vc-hero{display:grid;gap:${sp(1.5)};padding-block:${sp(5)} ${sp(3)}}
.vc-hero h1{font-size:clamp(36px,4.4vw,60px);max-width:20ch}
.vc-hero .lead{margin:0;max-inline-size:var(--ss-lead);font-size:20px;color:#E3F3EE}
.vc-hero-tail{margin-top:${sp(3)}}
.vc-hero-tail .lead{margin:0;max-inline-size:var(--ss-lead)}
.vc-trust{list-style:none;margin:${sp(0.5)} 0 0;padding:0;display:flex;flex-wrap:wrap;gap:${sp(1)} ${sp(2.5)};font-size:var(--step-small);color:#CFEDE4}
.vc-trust li::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);margin-right:${sp(1)}}
#compress{padding-bottom:clamp(40px,6vw,${sp(8)})}

/* tool. ToolFrame is the kit frame the measurement watcher reads; the work grid is the card. */
.ss-tool:has(>.vc-work){display:block;width:100%;max-width:none;padding:0;background:transparent;border:0;box-shadow:none;border-radius:0}
.vc-work{--text-on-field-quiet:var(--text-muted);background:var(--card);color:var(--ink);border-radius:var(--radius);padding:clamp(${sp(3)},3vw,${sp(5)});display:grid;gap:${sp(4)}}
@media(min-width:1000px){.vc-work{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:start}}
.vc-col{display:flex;flex-direction:column;gap:${sp(2)};min-width:0}
.vc-col-file{background:var(--surface-alt);border-radius:var(--radius-control);padding:${sp(3)}}
.vc-step{font:800 20px/1.2 var(--font-display);margin:0}
main .ss-band .vc-work :is(h2,h3){color:var(--ink)}
.vc-drop{border:2px dashed var(--pine-2);border-radius:var(--radius-control);padding:${sp(4)} ${sp(3)};text-align:center;background:#fff;transition:border-color .15s,background-color .15s}
.vc-drop.is-over{border-style:solid;border-color:var(--accent);background:#FFF3DD}
.vc-choose{display:inline-flex;flex-direction:column;align-items:center;gap:${sp(0.5)};font-weight:700;min-height:44px;justify-content:center;cursor:pointer}
.vc-choose::before{content:"";width:18px;height:18px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V4m0 0L7 9m5-5l5 5M4 20h16'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V4m0 0L7 9m5-5l5 5M4 20h16'/%3E%3C/svg%3E") center/contain no-repeat}
.vc-work .vc-btn[aria-disabled=true],.vc-work .vc-btn:disabled{background:var(--pine-2);border-color:var(--pine-2);color:#fff;opacity:1}
.vc-drop-hint{margin:${sp(1)} 0 0;font-size:var(--step-small);color:var(--text-muted)}
.vc-queue{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${sp(1.5)}}
.vc-qrow{background:#fff;border-radius:var(--radius-control);padding:${sp(1.5)} ${sp(2)};display:flex;flex-direction:column;gap:${sp(0.5)}}
.vc-qhead{display:flex;justify-content:space-between;gap:${sp(1.5)};align-items:center;flex-wrap:wrap}
.vc-qname{font-weight:700;overflow-wrap:anywhere}
.vc-qmeta{font-size:var(--step-small);color:var(--text-muted);font-variant-numeric:tabular-nums}
.vc-qresult{font-size:15px;font-weight:600;color:var(--pine-2)}
.vc-progress{display:flex;flex-direction:column;gap:${sp(1)}}
.vc-progress-total{display:flex;align-items:center;gap:${sp(1.5)}}
.vc-progress>div>div,.vc-progress-total>div{height:12px;border-radius:6px;background:var(--line);overflow:hidden;flex:1}
.vc-progress span[style*="width"]{display:block;height:100%;background:var(--accent);transition:width .3s}
.vc-stage{display:flex;justify-content:space-between;gap:${sp(2)};flex-wrap:wrap;margin:0;font-weight:600;font-variant-numeric:tabular-nums}
.vc-progress[role=progressbar]{height:12px;border-radius:6px;background:var(--line);overflow:hidden}
.vc-actions{display:flex;flex-wrap:wrap;gap:${sp(1.5)};align-items:center;margin-top:${sp(1)}}
.vc-actions .vc-btn{flex:1 1 auto;min-width:180px}
.vc-fields{display:grid;gap:${sp(2)}}
@media(min-width:600px){.vc-fields{grid-template-columns:repeat(2,1fr)}}
.vc-field{display:flex;flex-direction:column;gap:${sp(0.5)};font-weight:600}
.vc-field-inline{display:flex;align-items:center;gap:${sp(1)};flex-wrap:wrap;font-weight:600}
.vc-select-wrap{position:relative;display:block}
.vc-select,.vc-input{min-height:44px;border:2px solid var(--pine-2);border-radius:var(--radius-control);background:#fff;color:var(--ink);font:400 17px var(--font-body);padding:0 ${sp(3)} 0 ${sp(1.5)}}
.vc-select{appearance:none;width:100%;padding-right:${sp(4)}}
.vc-select-wrap::after{content:"";position:absolute;right:${sp(1.5)};top:50%;width:8px;height:8px;border:solid var(--ink);border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}
.vc-input{width:8ch;text-align:right}
.vc-select:hover,.vc-input:hover{border-color:var(--accent)}
.vc-select:focus-visible,.vc-input:focus-visible{outline:3px solid var(--accent);outline-offset:1px;border-color:var(--ink)}
.vc-radio{display:inline-flex;align-items:center;gap:${sp(1)};min-height:44px;cursor:pointer;font-weight:600}
.vc-check,.vc-radio input{width:22px;height:22px;accent-color:var(--pine-2);cursor:pointer}
.vc-col-limit{background:var(--surface-alt);border-radius:var(--radius-control);padding:${sp(3)};display:flex;flex-direction:column;gap:${sp(2)};text-align:left}
.vc-col-result{background:#fff;border-radius:var(--radius-control);padding:${sp(3)};min-height:120px}
.vc-col-result[data-state=working],.vc-col-result[data-state=done]{background:var(--surface-alt)}
.vc-result{background:#fff;border-radius:var(--radius-control);padding:${sp(2.5)};display:flex;flex-direction:column;gap:${sp(1.5)};animation:vc-in .35s ease-out}
@keyframes vc-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.vc-result-head{display:flex;justify-content:space-between;gap:${sp(2)};flex-wrap:wrap;align-items:center}
.vc-tag{font-size:14px;font-weight:700;padding:4px ${sp(1.5)};border-radius:999px}
.vc-pass{background:#DDF1E6;color:#1E5D40}
.vc-fail{background:#FBE3DF;color:#8A1C14}
.vc-bars{position:relative;display:grid;gap:${sp(1)};padding-bottom:6px}
.vc-bar{position:relative;height:26px;border-radius:6px;background:#E6EEEB;overflow:hidden}
.vc-bar>span{display:block;height:100%;background:var(--pine-2);transition:width .4s}
.vc-bar-after>span{background:var(--accent)}
.vc-bar label{position:absolute;inset-inline-start:${sp(1.5)};top:0;line-height:26px;font-size:14px;font-weight:700;color:var(--ink);pointer-events:none}
.vc-bar-limit{position:absolute;top:-4px;bottom:0;width:2px;background:#B3261E}
.vc-gauge{position:relative;height:14px;border-radius:7px;background:linear-gradient(90deg,#DDF1E6 0 66%,#FFF0D2 66% 90%,#FBE3DF 90%)}
.vc-gauge-mark{position:absolute;top:-4px;width:4px;height:22px;border-radius:2px;background:var(--ink)}
.vc-facts{margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:${sp(1.5)}}
.vc-facts div{display:flex;flex-direction:column}
.vc-facts dt{font-size:14px;color:var(--text-muted)}
.vc-facts dd{margin:0;font:800 20px/1.2 var(--font-display);font-variant-numeric:tabular-nums}
.vc-preview{width:100%;border-radius:var(--radius-control);background:#000;aspect-ratio:16/9}
.vc-col-result .vc-fine{color:var(--text-muted)}
.vc-error{color:#8A1C14;background:#FBE3DF;border-radius:var(--radius-control);padding:${sp(1.5)} ${sp(2)};margin:0}
.vc-notice{color:#5A4100;background:#FFF3DD;border-radius:var(--radius-control);padding:${sp(1.5)} ${sp(2)};margin:0}
.vc-fitnote{margin:0;font-weight:600;color:#8A1C14}
.vc-more{display:flex;flex-direction:column;gap:${sp(1)}}
.vc-more summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font:700 17px var(--font-display);color:var(--pine-2);list-style:none}
.vc-more summary::-webkit-details-marker{display:none}
.vc-more summary::before{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.vc-more[open] summary::before{transform:rotate(-135deg)}
.vc-more summary:hover{color:var(--accent)}
.vc-contact-side section+section{margin-top:${sp(3)}}
.vc-fail-text{color:#8A1C14}
.vc-file-input{font:700 15px/1.2 var(--font-display);color:var(--pine-2);max-width:100%;margin-top:${sp(2)}}
.vc-file-input::file-selector-button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 ${sp(3)};margin:0 ${sp(2)} 0 0;border-radius:var(--radius-control);border:2px solid var(--pine-2);background:#fff;color:var(--ink);font:700 17px/1.2 var(--font-display);cursor:pointer}
.vc-file-input::file-selector-button:hover{border-color:var(--accent);background:var(--surface-alt)}
.vc-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.vc-working{display:flex;align-items:center;gap:${sp(1.5)}}
.vc-bar-before>span{min-width:2px}

/* inner page heads */
.vc-page-head{padding-block:clamp(${sp(5)},7vw,${sp(9)});padding-inline:0;background:var(--background);color:#fff}
		.vc-page-head > .ss-container{display:flex;flex-direction:column;gap:${sp(2)}}
.vc-page-head h1{max-width:20ch}
.vc-lede{margin:0;max-inline-size:var(--ss-lead);font-size:20px;line-height:1.55;color:#E3F3EE}
main .vc-lede{color:var(--text-muted)}
.vc-guide-ctas{display:flex;flex-wrap:wrap;gap:${sp(2)};margin:0}
@media(max-width:599px){.vc-guide-ctas{flex-direction:column}.vc-guide-ctas .vc-btn{width:100%}}
.vc-guide-cards{list-style:none;margin:${sp(3)} 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:${sp(3)}}
.vc-guide-cards li{background:#fff;border:1px solid var(--pine-2);border-radius:var(--radius-control);padding:${sp(3)};color:var(--ink)}
.vc-guide-cards h3,.vc-guide-faq h3{margin:0;font-size:20px}
.vc-guide-cards p{margin:${sp(1)} 0 0;color:var(--text-muted)}
.vc-guide-faq{list-style:none;margin:0;padding:0;display:grid;gap:${sp(3)}}
.vc-guide-faq p{margin:${sp(1)} 0 0}
.vc-page-head+.ss-section,.vc-page-head+div>.ss-section{padding-top:clamp(${sp(4)},5vw,${sp(6)})}

/* pricing */
.vc-billing-toggle{display:inline-flex;flex-self:flex-start;background:var(--surface-alt);border-radius:999px;padding:4px;width:max-content}
.vc-billing-toggle button{border:0;background:none;min-height:44px;padding:0 ${sp(3)};border-radius:999px;font:700 17px var(--font-display);color:var(--text-muted);cursor:pointer}
.vc-billing-toggle button:hover{color:var(--ink)}
.vc-billing-toggle button[aria-pressed=true]{background:var(--pine-2);color:#fff}
.vc-billing-toggle button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.vc-plan-grid{display:grid;gap:${sp(3)};margin-top:${sp(2)}}
@media(min-width:1000px){.vc-plan-grid{grid-template-columns:repeat(3,1fr)}}
.vc-plan{background:var(--surface-alt);border-radius:var(--radius);padding:${sp(4)};display:flex;flex-direction:column;gap:${sp(1.5)};position:relative}
.vc-plan.is-featured{background:var(--background);color:#fff}
.vc-plan.is-featured .vc-plan-body,.vc-plan.is-featured .vc-plan-cancel,.vc-plan.is-featured .vc-plan-terms{color:#CFEDE4}
.vc-plan.is-featured .vc-plan-items li::before{background:var(--accent)}
.vc-plan-flag{position:absolute;top:-14px;inset-inline-start:${sp(3)};margin:0;background:var(--accent);color:var(--ink);font:700 14px/1 var(--font-display);padding:6px ${sp(1.5)};border-radius:999px}
.vc-plan h2{margin:0;font-size:24px}
.vc-plan-price{margin:0;display:flex;align-items:baseline;gap:${sp(1)}}
.vc-plan-price strong{font:800 56px/1 var(--font-display);font-variant-numeric:tabular-nums}
.vc-plan-price span{color:var(--text-muted)}
.is-featured .vc-plan-price span{color:#CFEDE4}
.vc-plan-terms,.vc-plan-body,.vc-plan-cancel{margin:0;font-size:16px}
.vc-plan-terms s{color:#6E827C}
.vc-plan-items{list-style:none;margin:${sp(1)} 0 0;padding:0;display:grid;gap:${sp(1)}}
.vc-plan-items li{padding-inline-start:${sp(2.5)};position:relative}
.vc-plan-items li::before{content:"";position:absolute;left:0;top:.6em;width:10px;height:10px;border-radius:50%;background:var(--pine-2)}
.vc-plan .vc-btn{margin-top:auto;width:100%}
.vc-plan-grid[hidden]{display:none}
.vc-table th[scope=row]{font-family:var(--font-body);font-weight:600}
/* On a phone the label column keeps its words on one line: the table scrolls
   inside its frame instead of wrapping "Largest file" onto two lines. */
.tbl th[scope=row],.vc-table th[scope=row]{min-width:9rem}
.vc-legal-section{max-inline-size:var(--ss-lead)}
.vc-legal-list{margin:0;padding-left:1.2em;display:grid;gap:${sp(1)}}

/* contact */
.vc-contact{display:grid;gap:${sp(4)}}
@media(min-width:1000px){.vc-contact{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}}
.vc-contact-form{background:var(--surface-alt);border-radius:var(--radius);padding:${sp(4)};display:flex;flex-direction:column;gap:${sp(2)}}
.vc-contact-form label{display:flex;flex-direction:column;gap:${sp(0.5)};font-weight:600}
.vc-contact-form input,.vc-contact-form textarea{min-height:48px;border:2px solid var(--pine-2);border-radius:var(--radius-control);background:#fff;color:var(--ink);font:400 17px/1.5 var(--font-body);padding:${sp(1)} ${sp(1.5)}}
.vc-contact-form textarea{resize:vertical;min-height:180px}
.vc-contact-form input:hover,.vc-contact-form textarea:hover{border-color:var(--accent)}
.vc-contact-form :is(input,textarea):focus-visible{outline:3px solid var(--accent);outline-offset:1px}
.vc-contact-form .vc-btn{align-self:flex-start;min-width:200px}
.vc-contact-form .vc-btn[aria-disabled=true]{background:#E0B25E;border-color:#E0B25E;color:var(--ink);cursor:progress}
.vc-contact-status{margin:0;min-height:1.5em;font-weight:600}
.vc-contact-status[data-ok=true]{color:#1E5D40}
.vc-contact-status[data-ok=false]{color:#8A1C14}
.vc-contact-side{background:var(--background);color:#fff;border-radius:var(--radius);padding:${sp(4)};align-self:start;display:flex;flex-direction:column;gap:${sp(3)}}
.vc-contact-side h2{color:#fff}
.vc-contact-side li{margin-bottom:${sp(1)}}
.vc-contact-side a{color:#fff;text-decoration:underline;text-underline-offset:2px}
.vc-contact-side a:hover{color:#FFC768}
.vc-prose{max-inline-size:var(--ss-lead)}
.vc-prose p{margin:0 0 ${sp(1.5)}}

/* legal */
.vc-legal{display:grid;gap:${sp(5)};padding-block:0 ${sp(6)}}
@media(min-width:1000px){.vc-legal{grid-template-columns:15rem minmax(0,1fr)}}
.vc-legal-rail{position:sticky;top:96px;align-self:start;font-size:15px}
.vc-legal-rail ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.vc-legal-rail a{display:block;padding:6px 0 ${sp(0.5)} 12px;border-left:3px solid var(--line);text-decoration:none;color:var(--text-muted)}
.vc-legal-rail a:hover{color:var(--ink);border-color:var(--accent)}
.vc-legal-body{max-width:72ch}
.vc-legal-section{padding-block:${sp(3)} ${sp(2)}}
.vc-legal-section+ .vc-legal-section{border-top:0}
.vc-legal-section p{margin:0 0 ${sp(1.5)}}

@media (max-width:390px){.vc-facts{grid-template-columns:repeat(2,1fr)}}
@media (prefers-reduced-motion:reduce){.vc-result{animation:none}*{transition:none!important}}
`;
