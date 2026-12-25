// The site's own sheet. Tokens come from recipe-styles.ts (the dark editing-room
// stage: #12151C ground, #1D2430 cards, amber #FFB23F accent). PageRenderer links
// this sheet after the recipe; it is emitted as a static asset by prebuild.
export const siteStyles: string = `
/* main paints the dark stage ground; cards lift one tone step (recipe tokens). */
:root{--card:var(--surface);--well:#171C26;--line-strong:#64708A;--text-on-field-quiet:var(--text-quiet);--text-muted:var(--text-quiet);--ink:var(--text);--bad:#FFA198;--ok:var(--mint);--warn:#FFC264;--accent-ink:var(--on-accent);--step-small:14px;--surface-alt:var(--surface);--pine-2:var(--accent);--pine-3:#FFC264;--container:1200px;--space-section:clamp(56px,8vw,96px);--space-group:32px;--space-related:12px;--font-display:'Gabarito',system-ui,sans-serif;--font-body:'Hanken Grotesk',system-ui,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:96px}
body{font-size:17px;line-height:1.6}
main{background:var(--background);color:var(--text)}
.wrap{min-height:100vh;display:flex;flex-direction:column}
main{flex:1}
.skip{position:absolute;left:16px;top:-80px;z-index:50;background:var(--accent);color:var(--on-accent);padding:12px 16px;border-radius:var(--radius-control);font-weight:700}
.skip:focus{top:16px;color:var(--on-accent)}
.ss-container{max-width:var(--container);padding-inline:clamp(16px,4vw,32px)}
h1,h2,h3{color:inherit}
main a{color:var(--accent)}
main a:hover{color:#FFC264}
.ss-band a,.vc-header a,.vc-footer a,.vc-page-head a{color:var(--accent)}
b,strong{font-weight:700}

/* chrome */
.vc-header{background:var(--background);position:sticky;top:0;z-index:20;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.vc-header .brand,.vc-footer .brand{display:inline-flex;align-items:center;gap:8px;min-height:44px;font:800 20px/1 var(--font-display);color:var(--text);text-decoration:none}
.brand-mark{flex:none}
.vc-header a:hover{color:var(--accent)}
.vc-header [aria-current=page]{color:var(--accent);text-decoration-thickness:2px}
.ss-header-nav{gap:24px}
.ss-header-nav a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none;font-size:17px}
.ss-header-nav a:hover{text-decoration:underline}
.ss-header-menu>summary{padding-inline:12px;border:1.5px solid var(--line-strong);border-radius:var(--radius-control);color:var(--text)}
.ss-header-drawer a{color:var(--text);min-height:44px;font-size:17px}
.vc-footer{background:#0E1117;color:var(--text);padding-inline:0}
.vc-footer .ss-footer-columns{grid-template-columns:2fr repeat(auto-fit,minmax(9rem,1fr))}
.vc-footer h2{font-size:14px;font-weight:700;text-transform:none;letter-spacing:0;margin:0}
.vc-footer ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.vc-footer a{display:inline-block;padding-block:4px;text-decoration:none;color:var(--text-quiet)}
.vc-footer a:hover{color:var(--accent);text-decoration:underline}
.vc-footer .brand{color:var(--text)}
.vc-fine{font-size:var(--step-small);color:var(--text-on-field-quiet);margin:0}
.vc-footer .vc-fine{display:flex;flex-wrap:wrap;gap:4px 24px;list-style:none}
.ss-footer-small{color:var(--text-quiet)}

/* page rhythm */
main .ss-section{padding-block:clamp(40px,6vw,64px)}
main .ss-section>.ss-container{display:flex;flex-direction:column;gap:24px}
main .ss-section h2{color:var(--text);max-width:22ch}
main .ss-band{background:var(--surface);color:var(--text)}
main .ss-band h2,main .ss-band h3{color:var(--text)}
.ss-band p{max-inline-size:var(--ss-lead)}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:20px;counter-reset:s}
.steps li{background:var(--surface);padding:24px;border-radius:var(--radius);display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:16px;align-items:start}
.steps li>b{grid-row:1;grid-column:1;width:36px;height:36px;border-radius:50%;background:var(--accent);color:var(--on-accent);font:800 16px/36px var(--font-display);text-align:center}
.steps li>h3{grid-row:1;grid-column:2;margin:0;align-self:center}
.steps li>p{grid-column:2;margin:8px 0 0;max-inline-size:var(--ss-lead)}
/* A code-drawn figure of the whole path, so scanning visitors see the shape of the job without reading the steps. */
.vc-flow{margin:24px 0 0;display:grid;gap:12px}
.vc-flow svg{width:100%;height:auto;display:block}
.vc-flow-box{fill:var(--surface);stroke:var(--line-strong)}
.vc-flow-num circle{fill:var(--accent)}
.vc-flow-num text{fill:var(--on-accent);font:800 11px var(--font-display);text-anchor:middle}
.vc-flow-label{fill:var(--text);font:600 13px var(--font-body);text-anchor:middle}
.vc-flow-arrow line{stroke:var(--text-quiet);stroke-width:2}
.vc-flow-arrow polygon{fill:var(--text-quiet)}
.vc-flow figcaption{color:var(--text-quiet);font-size:15px}
.band-facts{display:grid;gap:24px}
@media(min-width:720px){.band-facts{grid-template-columns:repeat(4,1fr)}}
.band-facts strong{display:block;font:800 clamp(28px,3.4vw,40px)/1.1 var(--font-display);color:var(--accent)}
.band-facts span{color:var(--text-quiet)}
.tbl-wrap,.vc-table-wrap{overflow-x:auto}
.tbl,.vc-table{width:100%;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}
.tbl caption,.vc-table caption{text-align:left;color:var(--text-muted);padding-bottom:12px}
.tbl th,.tbl td,.vc-table th,.vc-table td{padding:12px 16px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
.tbl thead th,.vc-table thead th{font-family:var(--font-display);font-weight:700;background:var(--well)}
.tbl .yes{color:var(--mint);font-weight:700}
.tbl .no{color:var(--bad);font-weight:700}
.qa{display:grid;gap:8px;max-inline-size:var(--ss-lead)}
.qa details{background:var(--surface);border-radius:var(--radius-control);padding:0 24px}
.qa summary{cursor:pointer;min-height:48px;display:flex;align-items:center;font-weight:700;list-style:none}
.qa summary::-webkit-details-marker{display:none}
.qa summary::after{content:"+";margin-left:auto;font:700 22px/1 var(--font-display);color:var(--accent)}
.qa details[open] summary::after{content:"–"}
.qa p{margin:0 0 16px}
.photo{margin:0}.photo img{width:100%;height:auto;border-radius:var(--radius);display:block}
.photo figcaption{font-size:var(--step-small);color:var(--text-muted);margin-top:8px}
.ss-points{gap:24px}
.ss-points li,.ss-points>div{background:var(--surface);padding:24px;border-radius:var(--radius)}
.ss-points h3{margin-bottom:4px}
#start{align-items:flex-start;text-align:left}
#start .btn{margin-top:8px}

/* buttons */
.btn,.vc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px;border-radius:var(--radius-control);border:2px solid transparent;font:700 17px/1.2 var(--font-display);cursor:pointer;text-decoration:none;transition:background-color .15s,border-color .15s,color .15s,opacity .15s}
.btn-primary,.vc-btn-primary{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
/* the band and head link rules above would recolour a filled button's ink; the ink on the accent stays. */
main .btn-primary,main .vc-btn-primary,main .btn-primary:hover,main .vc-btn-primary:hover{color:var(--on-accent)}
main .ss-section .is-featured h2,main .ss-section .vc-contact-side h2{color:var(--text)}
.btn-primary:hover,.vc-btn-primary:hover{background:#FFC264;border-color:#FFC264;color:var(--on-accent)}
.btn-primary:active,.vc-btn-primary:active{background:#E89B2B;border-color:#E89B2B}
.btn-secondary,.vc-btn-secondary{background:transparent;color:var(--text);border-color:var(--line-strong)}
.btn-secondary:hover,.vc-btn-secondary:hover{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
.btn-secondary:active,.vc-btn-secondary:active{background:color-mix(in srgb,var(--accent) 18%,var(--surface))}
.btn[aria-disabled=true],.vc-btn[aria-disabled=true],.vc-btn:disabled{background:color-mix(in srgb,var(--accent) 32%,var(--surface));border-color:color-mix(in srgb,var(--accent) 32%,var(--surface));color:var(--text-quiet);cursor:not-allowed;opacity:1}
.ss-band .vc-btn[aria-disabled=true]{background:color-mix(in srgb,var(--accent) 26%,var(--background));border-color:color-mix(in srgb,var(--accent) 26%,var(--background));color:var(--text-quiet)}
.btn:focus-visible,.vc-btn:focus-visible,.vc-btn-secondary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.ss-band :focus-visible,.vc-header :focus-visible,.vc-footer :focus-visible{outline-color:var(--accent)}
.vc-linkbtn{background:none;border:0;padding:4px 0;min-height:44px;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.vc-linkbtn:hover{color:var(--accent)}

/* home first screen */
.vc-hero{display:grid;gap:12px;padding-block:40px 24px}
.vc-hero h1{font-size:clamp(36px,4.4vw,60px);max-width:20ch}
.vc-hero .lead{margin:0;max-inline-size:var(--ss-lead);font-size:20px;color:var(--text-muted)}
.vc-hero-tail{margin-top:24px}
.vc-hero-tail .lead{margin:0;max-inline-size:var(--ss-lead)}
.vc-trust{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:var(--step-small);color:var(--text-muted)}
.vc-trust li::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);margin-right:8px}
#compress{padding-bottom:clamp(40px,6vw,64px)}

/* tool. ToolFrame is the kit frame the measurement watcher reads; the work grid is the card. */
.ss-tool:has(>.vc-work){display:block;width:100%;max-width:none;padding:0;background:transparent;border:0;box-shadow:none;border-radius:0}
.vc-work{--text-on-field-quiet:var(--text-muted);background:var(--card);color:var(--text);border-radius:var(--radius);padding:clamp(24px,3vw,40px);display:grid;gap:32px;position:relative}
@media(min-width:1000px){.vc-work{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:start}}
.vc-col{display:flex;flex-direction:column;gap:16px;min-width:0}
.vc-col-file{background:var(--well);border-radius:var(--radius-control);padding:24px}
.vc-step{font:800 20px/1.2 var(--font-display);margin:0}
main .ss-band .vc-work :is(h2,h3){color:var(--text)}
.vc-drop{border:2px dashed var(--line-strong);border-radius:var(--radius-control);padding:32px 24px;text-align:center;background:transparent;transition:border-color .15s,background-color .15s}
.vc-drop.is-over{border-style:solid;border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--well))}
.vc-choose{display:inline-flex;flex-direction:column;align-items:center;gap:4px;font-weight:700;min-height:44px;justify-content:center;cursor:pointer}
.vc-choose::before{content:"";width:18px;height:18px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V4m0 0L7 9m5-5l5 5M4 20h16'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V4m0 0L7 9m5-5l5 5M4 20h16'/%3E%3C/svg%3E") center/contain no-repeat}
.vc-work .vc-btn[aria-disabled=true],.vc-work .vc-btn:disabled{background:color-mix(in srgb,var(--accent) 32%,var(--surface));border-color:color-mix(in srgb,var(--accent) 32%,var(--surface));color:var(--text-quiet);opacity:1}
.vc-drop-hint{margin:8px 0 0;font-size:var(--step-small);color:var(--text-muted)}
.vc-queue{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.vc-qrow{background:var(--well);border-radius:var(--radius-control);padding:12px 16px;display:flex;flex-direction:column;gap:4px}
.vc-qhead{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.vc-qname{font-weight:700;overflow-wrap:anywhere}
.vc-qmeta{font-size:var(--step-small);color:var(--text-muted);font-variant-numeric:tabular-nums}
.vc-qresult{font-size:15px;font-weight:600;color:var(--mint)}
.vc-progress{display:flex;flex-direction:column;gap:8px}
.vc-progress-total{display:flex;align-items:center;gap:12px}
.vc-progress>div>div,.vc-progress-total>div{height:12px;border-radius:6px;background:var(--well);overflow:hidden;flex:1}
.vc-progress span[style*="width"]{display:block;height:100%;background:var(--accent);transition:width .3s}
.vc-stage{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0;font-weight:600;font-variant-numeric:tabular-nums}
.vc-progress[role=progressbar]{height:12px;border-radius:6px;background:var(--well);overflow:hidden}
.vc-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px}
.vc-actions .vc-btn{flex:1 1 auto;min-width:180px}
.vc-fields{display:grid;gap:16px}
@media(min-width:600px){.vc-fields{grid-template-columns:repeat(2,1fr)}}
.vc-field{display:flex;flex-direction:column;gap:4px;font-weight:600}
.vc-field-inline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:600}
.vc-select-wrap{position:relative;display:block}
.vc-select,.vc-input{min-height:44px;border:1.5px solid var(--line-strong);border-radius:var(--radius-control);background:var(--well);color:var(--text);font:400 17px var(--font-body);padding:0 24px 0 12px}
.vc-select{appearance:none;width:100%;padding-right:32px}
.vc-select-wrap::after{content:"";position:absolute;right:12px;top:50%;width:8px;height:8px;border:solid var(--text);border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}
.vc-input{width:8ch;text-align:right}
.vc-select:hover,.vc-input:hover{border-color:var(--accent)}
.vc-select:focus-visible,.vc-input:focus-visible{outline:3px solid var(--accent);outline-offset:1px;border-color:var(--text)}
.vc-radio{display:inline-flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;font-weight:600}
.vc-check,.vc-radio input{width:22px;height:22px;accent-color:var(--accent);cursor:pointer}
.vc-col-limit{background:var(--well);border-radius:var(--radius-control);padding:24px;display:flex;flex-direction:column;gap:16px;text-align:left}
.vc-col-result{background:transparent;border-radius:var(--radius-control);padding:24px;min-height:120px}
.vc-col-result[data-state=working],.vc-col-result[data-state=done]{background:var(--well)}
.vc-result{background:transparent;border-radius:var(--radius-control);padding:0;display:flex;flex-direction:column;gap:12px;animation:vc-in .35s ease-out}
@keyframes vc-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.vc-result-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}
.vc-tag{font-size:14px;font-weight:700;padding:4px 12px;border-radius:999px}
.vc-pass{background:color-mix(in srgb,var(--mint) 18%,var(--well));color:var(--mint)}
.vc-fail{background:color-mix(in srgb,var(--bad) 18%,var(--well));color:var(--bad)}
.vc-bars{position:relative;display:grid;gap:8px;padding-bottom:6px}
.vc-bar{position:relative;height:26px;border-radius:6px;background:var(--well);overflow:hidden}
.vc-bar>span{display:block;height:100%;background:var(--text-muted);transition:width .4s}
.vc-bar-after>span{background:var(--accent)}
.vc-bar label{position:absolute;inset-inline-start:12px;top:0;line-height:26px;font-size:14px;font-weight:700;color:var(--text);pointer-events:none}
.vc-bar-limit{position:absolute;top:-4px;bottom:0;width:2px;background:#FF6E5E}
.vc-gauge{position:relative;height:14px;border-radius:7px;background:linear-gradient(90deg,color-mix(in srgb,var(--mint) 20%,var(--well)) 0 66%,color-mix(in srgb,var(--accent) 20%,var(--well)) 66% 90%,color-mix(in srgb,var(--bad) 20%,var(--well)) 90%)}
.vc-gauge-mark{position:absolute;top:-4px;width:4px;height:22px;border-radius:2px;background:var(--text)}
.vc-facts{margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.vc-facts div{display:flex;flex-direction:column}
.vc-facts dt{font-size:14px;color:var(--text-muted)}
.vc-facts dd{margin:0;font:800 20px/1.2 var(--font-display);font-variant-numeric:tabular-nums}
.vc-preview{width:100%;border-radius:var(--radius-control);background:#000;aspect-ratio:16/9}
.vc-col-result .vc-fine{color:var(--text-muted)}
.vc-error{color:#FFB4AB;background:color-mix(in srgb,var(--bad) 14%,var(--well));border-radius:var(--radius-control);padding:12px 16px;margin:0}
.vc-notice{color:#FFD9A0;background:color-mix(in srgb,var(--accent) 14%,var(--well));border-radius:var(--radius-control);padding:12px 16px;margin:0}
.vc-fitnote{margin:0;font-weight:600;color:var(--bad)}
.vc-more{display:flex;flex-direction:column;gap:8px}
.vc-more summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font:700 17px var(--font-display);color:var(--accent);list-style:none}
.vc-more summary::-webkit-details-marker{display:none}
.vc-more summary::before{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.vc-more[open] summary::before{transform:rotate(-135deg)}
.vc-more summary:hover{color:#FFC264}
.vc-contact-side section+section{margin-top:24px}
.vc-fail-text{color:var(--bad)}
/* Keep the real file input usable (not display:none) but off-screen, so the browser's localized "Choose file / No file chosen" never shows. The English button calls fileInput.click(). */
.vc-file-input{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.vc-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.vc-working{display:flex;align-items:center;gap:12px}
.vc-bar-before>span{min-width:2px}

/* inner page heads */
.vc-page-head{padding-block:clamp(40px,7vw,72px);padding-inline:0;background:var(--background);color:var(--text)}
.vc-page-head > .ss-container{display:flex;flex-direction:column;gap:16px}
.vc-page-head h1{max-width:20ch}
.vc-lede{margin:0;max-inline-size:var(--ss-lead);font-size:20px;line-height:1.55;color:var(--text-muted)}
main .vc-lede{color:var(--text-muted)}
.vc-guide-ctas{display:flex;flex-wrap:wrap;gap:16px;margin:0}
@media(max-width:599px){.vc-guide-ctas{flex-direction:column}.vc-guide-ctas .vc-btn{width:100%}}
.vc-guide-cards{list-style:none;margin:24px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px}
.vc-guide-cards li{background:var(--surface);border-radius:var(--radius-control);padding:24px;color:var(--text)}
.vc-guide-cards h3,.vc-guide-faq h3{margin:0;font-size:20px}
.vc-guide-cards p{margin:8px 0 0;color:var(--text-muted)}
.vc-guide-faq{list-style:none;margin:0;padding:0;display:grid;gap:24px}
.vc-guide-faq p{margin:8px 0 0}
.vc-page-head+.ss-section,.vc-page-head+div>.ss-section{padding-top:clamp(32px,5vw,48px)}

/* pricing */
.vc-billing-toggle{display:inline-flex;flex-self:flex-start;background:var(--well);border-radius:999px;padding:4px;width:max-content}
.vc-billing-toggle button{border:0;background:none;min-height:44px;padding:0 24px;border-radius:999px;font:700 17px var(--font-display);color:var(--text-muted);cursor:pointer}
.vc-billing-toggle button:hover{color:var(--text)}
.vc-billing-toggle button[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
.vc-billing-toggle button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.vc-plan-grid{display:grid;gap:24px;margin-top:32px}
@media(min-width:1080px){.vc-plan-grid{grid-template-columns:repeat(4,1fr)}}
@media(min-width:600px) and (max-width:1079px){.vc-plan-grid{grid-template-columns:repeat(2,1fr)}}
.vc-plan{background:var(--surface);border-radius:var(--radius);padding:32px;display:flex;flex-direction:column;gap:12px;position:relative}
.vc-plan.is-featured{background:#2B3345;color:var(--text)}
.vc-plan.is-featured .vc-plan-body,.vc-plan.is-featured .vc-plan-cancel,.vc-plan.is-featured .vc-plan-terms{color:var(--text-muted)}
.vc-plan.is-featured .vc-plan-items li::before{background:var(--accent)}
.vc-plan-flag{position:absolute;top:-14px;inset-inline-start:24px;margin:0;background:var(--accent);color:var(--on-accent);font:700 14px/1 var(--font-display);padding:6px 12px;border-radius:999px}
.vc-plan h2{margin:0;font-size:24px}
.vc-plan-price{margin:0;display:flex;align-items:baseline;gap:8px}
.vc-plan-price strong{font:800 56px/1 var(--font-display);font-variant-numeric:tabular-nums}
.vc-plan-price span{color:var(--text-muted)}
.is-featured .vc-plan-price span{color:var(--text-muted)}
.vc-plan-terms,.vc-plan-body,.vc-plan-cancel{margin:0;font-size:16px}
.vc-plan-terms s{color:var(--text-muted)}
.vc-plan-items{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
.vc-plan-items li{padding-inline-start:20px;position:relative}
.vc-plan-items li::before{content:"";position:absolute;left:0;top:.6em;width:10px;height:10px;border-radius:50%;background:var(--accent)}
.vc-plan .vc-btn{margin-top:auto;width:100%}
.vc-plan-grid[hidden]{display:none}
.vc-table th[scope=row]{font-family:var(--font-body);font-weight:600}
/* On a phone the label column keeps its words on one line: the table scrolls
   inside its frame instead of wrapping "Largest file" onto two lines. */
.tbl th[scope=row],.vc-table th[scope=row]{min-width:9rem}
.vc-legal-section{max-inline-size:var(--ss-lead)}
.vc-legal-list{margin:0;padding-left:1.2em;display:grid;gap:8px}

/* contact */
.vc-contact{display:grid;gap:32px}
@media(min-width:1000px){.vc-contact{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}}
.vc-contact-form{background:var(--surface);border-radius:var(--radius);padding:32px;display:flex;flex-direction:column;gap:16px}
.vc-contact-form label{display:flex;flex-direction:column;gap:4px;font-weight:600}
.vc-contact-form input,.vc-contact-form textarea{min-height:48px;border:1.5px solid var(--line-strong);border-radius:var(--radius-control);background:var(--well);color:var(--text);font:400 17px/1.5 var(--font-body);padding:8px 12px}
.vc-contact-form textarea{resize:vertical;min-height:180px}
.vc-contact-form input:hover,.vc-contact-form textarea:hover{border-color:var(--accent)}
.vc-contact-form :is(input,textarea):focus-visible{outline:3px solid var(--accent);outline-offset:1px}
.vc-contact-form .vc-btn{align-self:flex-start;min-width:200px}
.vc-contact-form .vc-btn[aria-disabled=true]{background:color-mix(in srgb,var(--accent) 55%,var(--surface));border-color:color-mix(in srgb,var(--accent) 55%,var(--surface));color:var(--on-accent);cursor:progress}
.vc-contact-status{margin:0;min-height:1.5em;font-weight:600}
.vc-contact-status[data-ok=true]{color:var(--mint)}
.vc-contact-status[data-ok=false]{color:var(--bad)}
.vc-contact-side{background:var(--surface);color:var(--text);border-radius:var(--radius);padding:32px;align-self:start;display:flex;flex-direction:column;gap:24px}
.vc-contact-side h2{color:var(--text)}
.vc-contact-side li{margin-bottom:8px}
.vc-contact-side a{color:var(--text);text-decoration:underline;text-underline-offset:2px}
.vc-contact-side a:hover{color:#FFC264}
.vc-prose{max-inline-size:var(--ss-lead)}
.vc-prose p{margin:0 0 12px}

/* legal */
.vc-legal{display:grid;gap:40px;padding-block:0 48px}
@media(min-width:1000px){.vc-legal:has(.vc-legal-rail){grid-template-columns:15rem minmax(0,1fr)}}
.vc-legal-rail{position:sticky;top:96px;align-self:start;font-size:15px}
.vc-legal-rail ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.vc-legal-rail a{display:block;padding:6px 0 4px;text-decoration:none;color:var(--text-muted)}
.vc-legal-rail a:hover{color:var(--accent)}
.vc-legal-body{max-width:72ch}
.vc-legal-section{padding-block:24px 16px}
.vc-legal-section+ .vc-legal-section{border-top:0}
.vc-legal-section p{margin:0 0 12px}

@media (max-width:390px){.vc-facts{grid-template-columns:repeat(2,1fr)}}
@media (prefers-reduced-motion:reduce){.vc-result{animation:none}*{transition:none!important}}
`;
