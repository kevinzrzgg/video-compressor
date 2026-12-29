# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-24 · Cloudflare zone videocompressortool.com added (id 9e7bcfd83b5af924448534d9614d487e, pending, NS aleena/alex.ns.cloudflare.com; SSL strict, Always Use HTTPS, min TLS 1.2). No Workers route, DNS record, Email Routing or co — why: Repair task asked only to create the zone if missing and name the nameservers; nothing else until the zone is active. The domain is already registered (original NS launch1/launch2.spaceship.net), so the owner only needs to switch NS at the registrar. (from run_731d2941-a9e)
- 2026-12-14 · Site domain is compressvideotool.com (Cloudflare zone 72ceb92aecb832fa31144d3b52dcbf14, pending, NS aleena/alex.ns.cloudflare.com). It replaces the earlier pick videocompressortool.com at the owner's request. — why: Owner asked 换一个域名: RDAP (Verisign .com) 404 + no NS records confirm compressvideotool.com is unregistered; zone created and set to SSL strict / Always Use HTTPS / min TLS 1.2. Owner still must register the domain and set those nameservers at the registrar; the (from run_a23c15d0-086)
- 2026-12-10 · 首页工作台在运行和完成时，结果只出现在右栏（手机上排到最前）；未达标时目标框旁红字提示，结果栏给「仍高于上限」判定和照样下载。 — why: 首次渲染实测：结果在队列和结果栏重复、手机上下载键落在首屏外（1251px/844）。 (from run_270a4cc8-66e-design)

## Open issues
- 2026-12-29 · trial_task production measurement exists (backend/trial-task.mjs, project prj_34ba2a10-bd8) but on-device compress jobs reserve no entitlement and deliver no server proof, so access/outcome stay unproven and no row is wr — why: Task asked for server-only settlement rows; inventing access or outcome from page claims or current plan is forbidden. (from run_012a33d5-1de)
- 2026-12-29 · QA keeps finding: site-outcome:checkout-manage-missing: the site sells a subscription and its pricing page offers no way to manage or cancel it, on the page or in its menus (a control marked data-shipsite-billing-portal  — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_397342ec-1c1-infra-qa)
- 2026-12-29 · Selling switch done in UI only: /pricing now renders data-shipsite-checkout links for pro/pro-annual/studio/studio-annual/credit-pack and the header mounts <AccountArea />; backend/pay.mjs is still all-Stripe and must be — why: Build check passed on the controls (entry_points_missing was the only finding), but QA checkout and /api/pay/status still run Stripe paths; leaving it recorded stops the next run from thinking selling is fully on. (from run_58ac7952-bf2)
- 2026-12-10 · /compress-video-for-email/ links to /how-to-compress-a-video/, /compress-video-to-20mb/ and /video-compressor-for-discord/ only as plain text, and those pages carry no link to it, because they are not built yet (PRD defe — why: The build check fails a link to a route that does not exist; the task asked for these links both ways. (from run_4898fd89-df6)

## Lessons
- 2026-12-25 · check_design 的 components 检查扫的是 prose 正文里的组件规范（须含 primary button / secondary button / not-ready / upload area / text input / select (dropdown) / slider 英文关键词），只写进契约 components 字段不算数。 — why: 2026-12-25 设计轮 components 字段三次被判缺失，把规范写进 prose 后通过。 (from run_c8a635f5-6ff-design)
- 2026-12-25 · 本站 render_draft 的 pages 参数只接受验收输入 routes 里的值；画首页传 pages:""（空字符串），传 "/" 会报 not a route。 — why: 2026-12-25 设计轮两轮渲染因此报错，空字符串一次通过。 (from run_c8a635f5-6ff-design)
- 2026-12-12 · On /pricing/ the Pro intro sentence “Get Pro — $1 first month, then $5.99/month” belongs only on the monthly Pro button. Studio and yearly buttons must name their own price, not reuse that sentence. — why: QA counted that exact sentence three times (monthly Pro, Studio, yearly Pro) because all three CTAs shared one string. (from run_83b08774-492)
- 2026-12-10 · Analytics tags must be loaded by components/SiteAnalytics.tsx with each vendor's bootstrap as ordinary code in a useEffect (production build only); an inline <script> with text is blocked by the production CSP and GA4 ne — why: The live production page was found with GA4 not loaded: the bootstrap was inline script text the CSP's script-src refused. (from run_8131d86d-81c)
- 2026-12-10 · components/native/site-styles.ts is one template string: one stray ")" or unclosed "{" makes the browser drop every rule after it (buttons lost fill/height, white-on-white text). After editing it, check brace depth is 0. — why: Findings 4–7 and all the check's contrast lines came from three such typos. (from run_be1d08f3-f01)
