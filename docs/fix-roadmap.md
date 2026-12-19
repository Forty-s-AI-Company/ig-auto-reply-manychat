# Latest - 2026-07-04 Meta Dashboard preflight callback update

Current status:

- `[x]` Correct Meta app `InboxPilot` (`924285843989683`) was verified in the logged-in Meta Developers dashboard.
- `[x]` Production Meta Webhook callback is persisted as `https://inboxpilot.carry-digital-nomad.in.net/api/webhooks/meta`.
- `[x]` Instagram Webhook object shows core comments/messages subscriptions: `comments`, `message_reactions`, `messages`, `messaging_postbacks`, `messaging_seen`, and `standby`.
- `[x]` Basic Settings contain production domains, privacy/terms URLs, data deletion callback, and website URL.
- `[x]` Added `docs/meta-app-review-final-recording-preflight.md` as the one-page recording gate.

Remaining:

- `[ ]` Required Instagram permissions remain `可供測試`; App Review / Advanced Access is still not approved.
- `[ ]` App icon still appears as an upload target; prepare reviewer-safe branding before final submission if required.
- `[ ]` Final reviewer recording, redaction pass, reviewer-safe asset handoff, and manual Submit remain Hold.

# Latest - 2026-07-03 Instagram media permission error clarity

Current status:

- `[x]` Instagram media fetch failures now distinguish token expiry, invalid token, permission / unsupported request, and generic read failure.
- `[x]` Permission / unsupported request failures point operators to App Review / test-account / IG professional account checks.
- `[x]` Media error mapping lives in a pure helper instead of the route module.

Remaining:

- `[ ]` Real Instagram media picker evidence still needs reviewer-safe approved/testable Meta permissions and connected assets.

# Latest - 2026-07-03 Instagram token cron summary safe error

Current status:

- `[x]` Protected cron token refresh failure summaries now use safe channel-action wording.
- `[x]` `failures.reason` no longer echoes raw provider token errors.

Remaining:

- `[ ]` Keep cron outputs out of public screenshots and reviewer evidence unless redacted.

# Latest - 2026-07-03 Instagram token refresh safe error

Current status:

- `[x]` `/api/instagram/token/refresh` now returns safe channel-action feedback instead of raw provider errors.
- `[x]` Token refresh failures point operators to reconnect Instagram and avoid echoing access-token wording / fbtrace details.

Remaining:

- `[ ]` Continue auditing protected cron / operator-only token refresh summaries for any raw provider details before public evidence recording.

# Latest - 2026-07-03 Instagram comment sync safe error

Current status:

- `[x]` Instagram comment sync API failures now use safe Chinese messages instead of raw Meta Graph errors.
- `[x]` Unsupported request / `fbtrace_id` details are redacted before reaching the API response.
- `[x]` Token-expired failures point operators back to Instagram reconnect.

Remaining:

- `[ ]` Real reviewer-safe staging comment evidence still requires approved permissions / test assets before Meta submission.

# Latest - 2026-07-03 Login submit gate clarity

Current status:

- `[x]` Email login now blocks empty Email / password before calling `/api/auth/login`.
- `[x]` Login failure and network failure states now render as accessible alerts.
- `[x]` The login submit button explains why it is disabled and shows a loading label while submitting.

Remaining:

- `[ ]` Continue checking first-run onboarding pages for any remaining raw error, ambiguous disabled state, or mobile CTA friction.

# Latest - 2026-07-03 Automations empty-state duplicate CTA polish

Current status:

- `[x]` The Automations header create CTA is hidden only for the truly empty first-run state.
- `[x]` The empty-state primary CTAs remain visible, so new users have one clear path instead of duplicate "新增自動化" buttons.

Remaining:

- `[ ]` Continue checking Automations mobile/editor paths for any remaining duplicate or unclear CTAs.

# Latest - 2026-07-03 Mock webhook workspace/channel scope

Current status:

- `[x]` Authenticated production-mode mock webhook writes can pass the current workspace into `handleInboundMessage`.
- `[x]` If a selected Instagram channel exists, mock inbound writes target that channel instead of creating a detached mock channel.
- `[x]` If no selected channel exists but the workspace has exactly one enabled Instagram channel, the mock webhook falls back to that channel.

Remaining:

- `[ ]` Keep this route protected by auth or shared secret in deployed environments.
- `[ ]` Treat mock webhook data as reviewer-safe synthetic data only.

# Latest - 2026-07-03 Meta OAuth/Webhook helper extraction

Current status:

- `[x]` Meta OAuth callback error mapping and Instagram app-secret selection helpers now live in `src/lib/meta-oauth-callback.ts`.
- `[x]` Meta OAuth start login-preference helper now lives in `src/lib/meta-oauth-start.ts`.
- `[x]` Meta webhook fallback config helper now lives in `src/lib/meta-webhook-config.ts`.

Remaining:

- `[ ]` Keep route handlers thin and avoid importing route modules directly in unit tests.
- `[ ]` Do not change Meta Dashboard settings or App Review status from this refactor.

# Latest - 2026-07-03 Reviewer-safe local rehearsal smoke

Current status:

- `[x]` `npm run e2e:reviewer:ensure` creates reviewer-safe local demo data in `TEST_DATABASE_URL`.
- `[x]` `npm run test:e2e:reviewer` verifies Dashboard, Channels, Inbox, Contacts, and Automations with reviewer-safe labels on desktop and mobile.

Remaining:

- `[ ]` Keep reviewer-safe staging credentials and real Instagram assets as manual handoff items.
- `[ ]` Do not treat local rehearsal as final Meta App Review evidence.

# Latest - 2026-07-03 Simple release E2E runner

Current status:

- `[x]` `npm run test:e2e:simple` now sets `INBOXPILOT_RELEASE_CHANNEL=simple` before running Playwright.
- `[x]` The script also seeds the local E2E admin before the authenticated simple-release smoke.

Remaining:

- `[ ]` Keep simple-release smoke local / preview-safe; do not use it as a production deployment trigger.
- `[ ]` Continue watching for skipped Playwright suites that should be executable local smoke.

# Latest - 2026-07-03 Empty workspace E2E script entry

Current status:

- `[x]` `npm run test:e2e:empty` now runs the empty workspace seed helper before the activation-path Playwright smoke.
- `[x]` The empty workspace path covers Dashboard, Channels connect, Inbox empty, Contacts empty, and Automations empty on desktop and mobile.

Remaining:

- `[ ]` Keep this smoke on TEST_DATABASE_URL only.
- `[ ]` Use it as the local baseline before any future staging empty-tenant rehearsal.

# Latest - 2026-07-03 Contacts E2E seed preflight

Current status:

- `[x]` `npm run test:e2e:contacts` now runs `e2e:admin:ensure` before the authenticated Contacts smoke.
- `[x]` The prior Contacts smoke failure was narrowed to missing local E2E admin seed, not Contacts UI or API behavior.

Remaining:

- `[ ]` Continue checking remaining authenticated Playwright scripts for missing TEST_DATABASE_URL seed preflight.
- `[ ]` Keep all E2E seed helpers away from production DB.

# Latest - 2026-07-03 Inbox E2E seed preflight

Current status:

- `[x]` `npm run test:e2e:inbox` now runs `e2e:admin:ensure` before the authenticated Inbox smoke.
- `[x]` The prior Inbox smoke failure was narrowed to missing local E2E admin seed, not a product route failure.

Remaining:

- `[ ]` Continue checking other authenticated Playwright scripts for missing TEST_DATABASE_URL seed preflight.
- `[ ]` Keep all E2E seed helpers away from production DB.

# Latest - 2026-07-03 Authenticated E2E seed preflight

Current status:

- `[x]` `npm run test:e2e:auth` now runs `e2e:admin:ensure` before Playwright authenticated route smoke.
- `[x]` Billing / Referrals / Wallet smoke passed after seeding the local test admin.

Remaining:

- `[ ]` Keep local E2E seed helpers pointed at TEST_DATABASE_URL only.
- `[ ]` Do not use this script against production DB.

# Latest - 2026-07-03 Instagram channel action status accessibility

Current status:

- `[x]` Instagram channel action result text now exposes a polite live status region.
- `[x]` Source coverage guards the accessible status treatment for media, comments, and token action feedback.

Remaining:

- `[ ]` Real staging connected-channel evidence still needs reviewer-safe account assets.
- `[ ]` Keep API behavior and provider permissions unchanged in this accessibility-only pass.

# Latest - 2026-07-03 PayUNI redirect fallback localization

Current status:

- `[x]` PayUNI auto-submit fallback page now uses `zh-Hant` and Traditional Chinese title/button copy.
- `[x]` Unit coverage guards against English fallback copy returning to the payment redirect surface.

Remaining:

- `[ ]` Keep PayUNI production gateway switching as a manual launch gate.
- `[ ]` Final browser QA should still verify the Sandbox redirect page with real sandbox credentials.

# Latest - 2026-07-03 Inbox setup reply launch-scope wording

Current status:

- `[x]` Inbox setup reply suggestion now references `Meta 商業資產` instead of `Meta / Facebook 資產`.
- `[x]` Source coverage prevents the draft helper from reintroducing the broader Facebook wording.

Remaining:

- `[ ]` Continue auditing operator-visible Inbox helper copy for launch-scope drift.
- `[ ]` Keep actual Meta account permission changes separate from copy-only fixes.

# Latest - 2026-07-03 Channel action feedback provider wording

Current status:

- `[x]` Token refresh disabled reason now labels legacy page-based connections as `Meta Page Login（舊流程）`.
- `[x]` Source coverage prevents this surface from drifting back to `Facebook 粉專登入`.

Remaining:

- `[ ]` Continue keeping OAuth/token behavior changes separate from display-only copy alignment.
- `[ ]` Real connected-channel evidence still needs reviewer-safe staging assets before Meta App Review submission.

# Latest - 2026-07-03 Channel login provider label alignment

Current status:

- `[x]` Channels settings now labels legacy page-based connections as `Meta Page Login（舊流程）`.
- `[x]` Connect success page uses the same legacy provider wording instead of `Meta / Facebook`.
- `[x]` Source coverage guards provider labels across settings and success surfaces.

Remaining:

- `[ ]` Continue local-only channel evidence checks for real connected-channel metadata and reviewer-safe staging data.
- `[ ]` Keep actual OAuth behavior changes separate from this display-only copy alignment.

# Latest - 2026-07-03 Social connect legacy Meta Page Login copy polish

Current status:

- `[x]` Social connect no longer labels the legacy page-based flow as `Facebook / Meta Login`.
- `[x]` The legacy flow is now described as `Meta Page Login（舊流程）`, with Instagram OAuth called out as the primary launch path.
- `[x]` Secondary action copy now says `重新授權粉專`, reducing confusion with the main Instagram account switch action.

Remaining:

- `[ ]` Continue local-only reviewer-safe OAuth / channel evidence checks without sending Meta App Review.
- `[ ]` Keep broader Meta Business Login changes behind App Review and account-asset validation.

# Latest - 2026-07-03 Channels controlled provider copy polish

Current status:

- `[x]` Channels settings and connect pages now describe Telegram / TikTok / WhatsApp as future controlled channels, not near-ready authorization flows.
- `[x]` Disabled provider cards keep clear reasons and do not imply token storage or OAuth flow is available before launch.
- `[x]` Source coverage guards the controlled-provider wording on both `/channels` and `/channels/connect`.

Remaining:

- `[ ]` Continue local-only sweeps for channel connection edge cases, Instagram metadata, and reviewer-safe staging evidence.
- `[ ]` Keep all non-Instagram providers behind separate security, platform, and support readiness work.

# Latest - 2026-07-03 Official v2 launch channel scope polish

Current status:

- `[x]` `/official/v2` no longer displays Messenger as an active channel badge.
- `[x]` `/official/v2` integration copy is now scoped to IG comments, Meta OAuth, and Webhooks.
- `[x]` Source coverage prevents the legacy v2 page from reintroducing `siFacebook`, Messenger labels, or Messenger permission claims.

Remaining:

- `[ ]` Continue local-only sweep for old public pages and authenticated surfaces that can still over-promise unsupported channels.
- `[ ]` Keep non-Instagram expansion behind explicit App Review, security, and operational support gates.

# Latest - 2026-07-03 Public marketing launch-scope copy polish

Current status:

- `[x]` Templates page no longer mentions `LINE OA` as a launch-scope automation destination.
- `[x]` About and Status pages now consistently use `PayUNI` naming.
- `[x]` Official v3 landing integrations no longer describe Messenger as an active launch-scope permission.
- `[x]` Source coverage guards public marketing pages from drifting back to unsupported channel claims or old PayUni spelling.

Remaining:

- `[ ]` Continue local-only sweeps for public onboarding pages, authenticated activation, and Billing / referral-credit clarity.
- `[ ]` Keep non-Instagram channel expansion behind explicit platform, security, and App Review gates.

# Latest - 2026-07-03 Contact support copy redaction polish

Current status:

- `[x]` Contact page now uses consistent `PayUNI` naming.
- `[x]` Support copy no longer asks users to email complete Meta App IDs, PayUNI merchant identifiers, full card data, tokens, cookies, or production keys.
- `[x]` Contact page now asks for redacted screenshots, error codes, timestamps, steps, and masked lookup references.
- `[x]` Source coverage guards the support page from returning to unsafe support-data requests.

Remaining:

- `[ ]` Continue local-only product sweeps for public trust pages and authenticated paid/onboarding paths.
- `[ ]` Keep real payment reconciliation, production keys, and Meta reviewer assets behind manual secure handoff.

# Latest - 2026-07-03 Public API docs launch-safe scope

Current status:

- `[x]` `/api-docs` no longer lists internal or not-yet-public provider routes as official product APIs.
- `[x]` API docs now focus on Instagram OAuth, Meta Webhook, PayUNI Sandbox, and scoped core app APIs.
- `[x]` Public API copy now states that other channels and local test providers stay in controlled testing rather than public launch documentation.
- `[x]` Source coverage guards against reintroducing Meta Facebook / Telegram / Mock / WhatsApp public API claims.

Remaining:

- `[ ]` Continue local-only product sweeps for public support pages, first-paid experience, and authenticated activation paths.
- `[ ]` Keep unsupported provider expansion behind manual launch, App Review, and security gates.

# Latest - 2026-07-03 Profile controlled settings polish

Current status:

- `[x]` Profile page no longer implies Apple / Telegram login methods are already waiting behind a hidden entry.
- `[x]` Additional login methods now show a clear controlled-opening disabled UX with visible reason copy.
- `[x]` Notification settings copy now has a real next-step link to `/channels#notifications`.
- `[x]` Source coverage guards against returning to ambiguous profile settings copy.

Remaining:

- `[ ]` Continue local-only product sweeps for remaining profile/settings, Inbox, Contacts, Automations, and Billing surfaces.
- `[ ]` Keep actual auth-provider expansion behind security review and manual launch gates.

# Latest - 2026-07-03 Official landing channel scope alignment

Current status:

- `[x]` `/official` landing page no longer advertises WhatsApp, Messenger, TikTok, or YouTube as active product channels.
- `[x]` Public channel promise is now scoped to Instagram and Meta authorization, matching the current launchable product surface.
- `[x]` Footer social icons no longer imply unsupported multi-channel delivery.
- `[x]` Source regression coverage now guards the active landing page from reintroducing unsupported channel claims.

Remaining:

- `[ ]` Continue local-only product sweeps across first-run onboarding, Inbox / Contacts / Automations, and Billing / Referral credit until all visible-but-unusable surfaces are closed.
- `[ ]` Keep Vercel Preview / PR delivery batched until preview quota pressure is no longer a concern.

# Latest - 2026-07-03 Sequences / Segments empty-state activation polish

Current status:

- `[x]` `Sequences` 空頁面不再只剩一句「尚未建立序列」，而是提供建立第一個序列與前往聯絡人的實際下一步 CTA。
- `[x]` 當目前沒有聯絡人可加入序列時，`訂閱聯絡人` 控制項現在會清楚說明原因，並提供回到聯絡人的實際路徑。
- `[x]` `Segments` 空頁面不再只是靜態提示，已補上建立第一個分群、前往聯絡人、以及尚未連接 IG 時的設定入口 CTA。
- `[x]` Empty workspace Playwright smoke 現在額外覆蓋 `/sequences` 與 `/segments` 的 desktop / mobile first-run 路徑。
- `[x]` Focused source tests、`npm run lint`、`npm run build -- --webpack`、`npm test` 都已在本機通過。

Remaining:

- `[ ]` 繼續檢查新使用者首次啟用路徑裡 `Contacts / Automations` 的 mobile CTA 密度、panel 遮擋與 disabled UX 一致性。
- `[ ]` 之後再收掉更後段的 first-paid-experience：Pricing / Signup / Billing / Referrals 文案與 CTA 一致性。

# Latest - 2026-07-03 Dashboard / Inbox onboarding CTA polish

Current status:

- `[x]` Dashboard 在已連接 Instagram 但尚無對話時，最近訊息空狀態已改成先導向 `收件匣`，不再把 `/mock-tester` 當成主要 first-run CTA。
- `[x]` Full release 仍保留測試工具，但已降級為次要文字 CTA，避免新工作區把內部驗證工具誤認成產品主流程。
- `[x]` Dashboard 右上主 CTA 現在會依 onboarding 階段切換：未連線時 `連接 IG`、零訊息或 simple release 時 `查看收件匣`、有資料後才回到 `新增廣播`。
- `[x]` Inbox 頁首移除沒有動作的假 `設定` 圖示，避免新使用者看到像可點擊但其實沒作用的控制項。
- `[x]` Focused source tests、`npm run lint`、`npm run build -- --webpack`、`npm test`、`tests/e2e/empty-workspace-activation.spec.ts` 都已在本機通過。

Remaining:

- `[ ]` 繼續檢查新使用者啟用路徑後段的 `Contacts / Automations`，收掉剩餘空狀態 dead end、假入口與 mobile CTA 擠壓。
- `[ ]` 先維持 `/mock-tester` 為 internal/reviewer 輔助工具定位，不要再讓它回到公開 onboarding 主線。

# Latest - 2026-07-03 Financial surfaces CTA polish

Current status:

- `[x]` Billing now exposes a clearer next-step path from plan payment to `推薦活動` and `折抵金錢包`, so users do not need to guess where pending / available credits are tracked.
- `[x]` Billing add-on labels are localized to user-facing Traditional Chinese instead of leaving `Message Events`, `Active Contacts`, `Team Seat`, and `Retention` English strings in the product surface.
- `[x]` Wallet empty state now links back to `推薦活動` and `方案與用量`, making the zero-ledger path actionable instead of ending on a static message.
- `[x]` Referrals now points users back to `方案與用量` when they need to verify pending / available credit timing.
- `[x]` Focused source tests, `npm run lint`, `npm run build -- --webpack`, `npm test`, and targeted Playwright smoke for Billing / Referrals / Wallet / Affiliate are green locally.

Remaining:

- `[ ]` Continue the first-paid-experience product sweep: Pricing / Signup / Dashboard / Billing handoff still needs a fuller CTA and copy consistency audit.
- `[ ]` Keep cash payout, PayUNI production, production DB changes, and production deployment behind manual launch gates.

# Latest - 2026-07-03 Local reviewer/build parity + Automations CTA de-dup

Current status:

- `[x]` Brought the main worktree back in sync with the staging reviewer-safe lane for mock inbound workspace/channel scoping.
- `[x]` Extracted Meta OAuth / webhook helper exports out of App Router route files into `src/lib/meta-oauth-start.ts`, `src/lib/meta-oauth-callback.ts`, and `src/lib/meta-webhook-config.ts`, so local `next build --webpack` is green again on Next.js 16.
- `[x]` Added `tests/mock-webhook-route.test.ts` to lock the deployed reviewer-safe mock inbound route behavior.
- `[x]` Full local validation is green again:
  - `npm run lint`
  - `npm test`
  - `npm run build -- --webpack`
  - `npm run test:e2e:empty`
  - `npm run test:e2e:reviewer`
- `[x]` Fixed Automations empty-state CTA duplication by hiding the header-level `新增自動化` CTA when the real empty-state create CTA is already the primary action.
- `[x]` Re-ran `tests/e2e/automations-editor.spec.ts`; desktop/mobile editor smoke is green again.

Remaining:

- `[ ]` Continue the authenticated product-flow QA sweep beyond Automations: Dashboard / Billing / Wallet / Referrals / first-paid-experience copy and disabled UX.
- `[ ]` Keep Meta App Review in Hold until secure credential handoff, final redaction, and Business Verification / Advanced Access checks are complete.

# Latest - 2026-07-03 Meta reviewer-safe evidence package

Current status:

- `[x]` Added a reviewer-safe evidence matrix separating direct-recording proof from demo-data, manual-asset, and not-yet-safe proof.
- `[x]` Confirmed source-level support exists for Channels connect entry, connected-channel UI, Inbox, Contacts, Automations setup, and the public Privacy/Terms/Data Deletion pages.
- `[x]` Synced submission package, checklist, recording shot list, screenshot checklist, and operator workbook to the same evidence boundaries.
- `[x]` Added `docs/meta-reviewer-demo-data-prep-runbook.md` to map existing local seed / fixture assets into reviewer-safe rehearsal lanes.
- `[x]` Added `docs/meta-reviewer-staging-rehearsal-gap-audit.md` to separate what local rehearsal already proves from what still needs a reviewer-safe staging tenant or real Instagram asset lane.
- `[x]` Re-ran `npm run e2e:reviewer:ensure` and `npm run test:e2e:reviewer`; the local reviewer-safe rehearsal still passes on desktop/mobile.
- `[x]` Added `docs/meta-reviewer-staging-tenant-sop.md` to define the manual staging login, synthetic-only workspace, Instagram asset lane, pre-recording validation, and post-review cleanup flow.
- `[x]` Created a real reviewer-safe staging tenant through the product signup flow and verified the empty-workspace path on Dashboard / Channels / Inbox / Contacts / Automations.
- `[x]` Created and saved a reviewer-safe staging automation draft named `Meta Review Keyword Reply`.
- `[x]` Fixed `src/app/api/webhooks/mock/route.ts` locally so authenticated staging mock inbound writes use the current workspace instead of silently falling back to the default workspace.
- `[x]` Added `tests/mock-webhook-route.test.ts` to lock the authenticated workspace scope regression.

Remaining:

- `[x]` Completed a real reviewer-safe Instagram OAuth lane on staging using the logged-in reviewer-safe Instagram session; the callback now returns `status=success`, and the connected channel is visible in Channels, the sidebar account dropdown, and the scoped Inbox / Contacts surfaces.
- `[x]` Closed the reviewer-safe staging remote synthetic data lane; staging `/mock-tester` now lands a visible reviewer-safe conversation/contact in the same reviewer workspace, and the resulting Inbox / Contacts evidence is recordable.
- `[ ]` Vercel Preview env pull currently does not expose staging DB connection vars, so remote seeding cannot be completed from the current CLI lane alone.
- `[ ]` Prepare secure reviewer credential handoff for the staging tenant.
- `[x]` Fill Meta Dashboard webhook callback URL and verify token in Meta Developers for the production webhook endpoint.
- `[ ]` Re-check Business Verification / Advanced Access / technical provider status before final submission.

# Latest - 2026-07-03 Broadcasts disabled action clarity

# Latest - 2026-07-03 Meta App Review preflight gap audit

Current status:

- `[x]` Confirmed the correct Meta app is `InboxPilot` (`924285843989683`).
- `[x]` Confirmed Dashboard is published and currently shows no required actions.
- `[x]` Confirmed Basic Settings already contain production domain, contact email, privacy policy URL, terms URL, data deletion callback URL, and website URL.
- `[x]` Confirmed required Instagram permissions are still only `可供測試`.
- `[x]` Completed Instagram API setup webhook callback / verify token configuration in Meta Developers.
- `[x]` Corrected App Review docs to treat `/api/instagram/oauth/callback` as the current production Instagram callback path.

Remaining:

- `[ ]` Review Business Verification / Advanced Access / technical provider status manually in Meta Dashboard.
- `[ ]` Prepare reviewer-safe login, Instagram asset, test conversation, and test comment evidence.
- `[ ]` Record reviewer walkthrough and capture redacted screenshots.
- `[ ]` Submit Meta App Review manually after final product/security sign-off.

Current status:

- [x] Broadcast draft creation now shows which required fields are missing before the button can be used.
- [x] Broadcast row actions now expose clearer disabled titles / labels for busy, sent, and sending states.
- [x] Focused source coverage guards the disabled UX copy and linkage.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Inbox custom reminder disabled reason linkage

Current status:

- [x] Inbox custom reminder controlled-opening action now exposes a visible reason.
- [x] Custom reminder action references the visible reason through aria-describedby while still providing click feedback.
- [x] Inbox authenticated smoke coverage checks the disabled reason linkage.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Channels settings disabled reason linkage

Current status:

- [x] Channels settings disabled controls now expose visible controlled-opening reasons.
- [x] Disabled setting buttons reference their reason text with aria-describedby.
- [x] Auth smoke coverage checks the reason linkage for notification, display, logs, sequence, and conversion controls.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Social connect disabled provider reason linkage

Current status:

- [x] Social connect disabled provider buttons now reference their visible disabled reason with aria-describedby.
- [x] Regression coverage guards against returning to disconnected disabled provider copy.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Automations basic and sequence disabled reason linkage

Current status:

- [x] Basic automation controlled-opening actions now link to their visible disabled reason.
- [x] Simple-release sequence gate now links to visible scope explanation instead of relying on title alone.
- [x] Source and Playwright regression coverage guard the disabled UX linkage.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Automations disabled controls reason linkage

Current status:

- [x] Automations overview回收桶 disabled control now links to a visible controlled-opening reason.
- [x] Automation editor more-actions disabled control now links to a visible permission / audit prerequisite reason.
- [x] Playwright smoke checks the disabled reasons are visible and connected through aria-describedby.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Inbox disabled controls reason linkage

Current status:

- [x] Inbox header disabled controls now connect to the visible disabled hint through aria-describedby.
- [x] Inbox contact action disabled controls now connect to their export / block reason text.
- [x] Inbox automation pause and sequence subscribe disabled controls now expose their visible reason through aria-describedby.
- [x] Authenticated Inbox smoke now checks the most important disabled reason links.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Channels connect disabled reason linkage

Current status:

- [x] Channels connect controlled / disabled platform cards now connect their visible disabled reason to the disabled button with aria-describedby.
- [x] Regression coverage guards against the connect page returning to title-only disabled platform explanations.

Remaining:

- [ ] Continue local-only sweeps for visible-but-unusable controls while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Analytics simple-release broadcast gate visible reason

Current status:

- [x] Analytics simple-release broadcast management gate now exposes the disabled reason through visible helper text and aria-describedby.
- [x] Regression coverage prevents the broadcast gate from returning to a title-only explanation.

Remaining:

- [ ] Continue local-only sweeps for visible-but-unusable controls while Vercel Preview quota is conserved.

# Latest - 2026-07-03 Contacts batch tag disabled reason polish

Current status:

- [x] Contacts batch add / remove tag buttons now expose a disabled reason through title and aria-describedby.
- [x] The batch toolbar now shows a visible reason when tags are missing or no batch tag is selected.
- [x] Source regression coverage prevents the batch actions from returning to silent disabled controls.

Remaining:

- [ ] Continue local-only product sweeps while Vercel Preview deployment quota is rate-limited.

# Latest - 2026-07-03 Referral affiliate backend error wording cleanup

Current status:

- [x] Referral page now says controlled payment instead of cash withdrawal when explaining unavailable tracking boundaries.
- [x] Affiliate page no longer says it will reopen cash commission in public copy.
- [x] Affiliate and payout service errors now use controlled affiliate payment / internal review balance wording.
- [x] Regression tests guard against the old cash-withdrawal service strings returning.

Remaining:

- [ ] Keep cash payout and production payment operations behind manual launch gates.

# Latest - 2026-07-03 Admin affiliate controlled-review wording

Current status:

- [x] Admin affiliate surface now uses 受控聯盟審核 instead of a broad partner-management title.
- [x] Operator copy now describes controlled cooperation eligibility and payment-review state instead of public-facing cash / bank-data wording.
- [x] Auth smoke expectations were updated for the new affiliate disabled-payment copy.

Remaining:

- [ ] Keep cash payout and production payment operations behind legal / tax / anti-fraud / reconciliation gates.

# Latest - 2026-07-03 Affiliate public cash wording de-emphasis

Current status:

- [x] /affiliate disabled CTA now says 受控聯盟後續開放 instead of cash-first wording.
- [x] The controlled status section now uses 受控聯盟付款狀態.
- [x] The old commission table is presented as internal calculation records, not as an open payout surface.
- [x] Source regression tests guard against the old cash-first CTA and section title returning.

Remaining:

- [ ] Keep cash payout, production DB changes, PayUNI production, and production deployment behind manual launch gates.
- [ ] After Vercel Preview quota recovers, batch PR / Preview validation can resume.

# Latest - 2026-07-02 Referral credit rule docs v1 alignment

Current status:

- [x] Referral docs now state non-cash credits, 7-day refund observation, 30-day usage, and clawback / debit handling.
- [x] Affiliate cash docs are framed as controlled future operations, not current public payout.
- [x] Billing plan docs no longer promise public add-on cash commission.
- [x] Regression coverage guards against the old 180-day and cash-first rules returning.

Remaining:

- [ ] Keep PayUNI production, cash payout, production DB changes, and production deploy behind manual launch gates.

# Latest - 2026-07-02 Affiliate payout blocker copy hardening

Current status:

- [x] Affiliate payout blocker reasons now use 內部可審核 / 受控聯盟 wording instead of 可提領佣金.
- [x] Regression coverage guards the service path from reintroducing withdrawable-commission copy.

Remaining:

- [ ] Cash payout remains gated behind legal, tax, anti-fraud, payout-profile, refund / clawback, and provider reconciliation approval.

# Latest - 2026-07-02 Affiliate public title credit-first wording

Current status:

- [x] /affiliate now uses the title 推薦折抵與受控聯盟 instead of presenting the page as public 聯盟分潤.
- [x] The status card now emphasizes controlled cash operations while keeping referral credit v1 as the public direction.
- [x] Source and route smoke expectations were updated to prevent the old cash-first heading from returning.

Remaining:

- [ ] Keep cash payout hidden behind legal, tax, anti-fraud, reconciliation, and operator approval gates.

# Latest - 2026-07-02 Financial surfaces mobile and cash-payout wording QA

Current status:

- `[x]` Admin payout wording now uses internal commission review / reconciliation language instead of implying public cash payout execution.
- `[x]` Payout batch UI now describes internal reconciliation batches and CSV export, not payment batches.
- `[x]` Admin financial tables include mobile scroll guidance and long ID / email wrapping.
- `[x]` Referral record rows now handle long names and emails without overflowing.

Remaining:

- `[ ]` Keep public cash payout, PayUNI production refunds, production DB changes, and production deploy behind human launch gates.
- `[ ]` If cash payout is ever re-enabled, add legal / tax / anti-fraud / payout-profile and provider reconciliation flows before exposing self-service actions.
# Latest - 2026-07-02 Account dropdown scope switch failure feedback

Current status:

- `[x]` Sidebar Instagram account dropdown now shows user-readable feedback when scope switching fails.
- `[x]` Network failures and API failures have separate fallback messages.
- `[x]` Source regression coverage guards the feedback path.

Remaining:

- `[ ]` Add browser-level regression around failed account-scope switching if a stable mock route is introduced.

# Latest - 2026-07-02 Profile logout failure feedback

Current status:

- `[x]` Profile-menu logout now disables while the request is in progress.
- `[x]` API and network logout failures now show user-readable inline feedback.
- `[x]` Source regression coverage guards the recoverable logout state.

Remaining:

- `[ ]` Consider a shared toast pattern for account/session actions once broader account settings QA resumes.

# Latest - 2026-07-02 Shared CRUD and Automation delete failure feedback

Current status:

- `[x]` Shared JSON CRUD reload/delete failures now show user-readable fallback messages.
- `[x]` Automation delete failures now show user-readable fallback messages.
- `[x]` Source regression coverage guards both failure states.

Remaining:

- `[ ]` Consider replacing remaining native confirm dialogs with project-styled modals in a later UI polish pass.

# Latest - 2026-07-02 Segments and Sequences delete failure feedback

Current status:

- `[x]` Segments delete/reload failures now show user-readable fallback messages.
- `[x]` Sequences delete/reload failures now show user-readable fallback messages.
- `[x]` Source regression coverage guards both failure states.

Remaining:

- `[ ]` Consider replacing native confirm dialogs with project-styled modals in a later UI polish pass.

# Latest - 2026-07-02 Sequences hydration-safe save guard

Current status:

- `[x]` Sequences save action now stays disabled until the client form has hydrated.
- `[x]` Empty-name disabled reason remains explicit after hydration.
- `[x]` Source regression coverage guards the hydration gate and live name-state sync.

Remaining:

- `[ ]` Re-run master full-release-auth-smoke after merging the guard to verify the mobile CI race is gone.

# Latest - 2026-07-02 Segments empty-name disabled UX

Current status:

- `[x]` Segments create/update now disables the save action when the segment name is empty.
- `[x]` Empty segment saves now show a clear inline reason instead of relying on an error after click.
- `[x]` Source regression coverage guards the disabled save state.

Remaining:

- `[ ]` Continue Segments QA for delete confirmation polish and full broadcast recipient flow before expanding segment automation.

# Latest - 2026-07-02 Daily AI model cache refresh

Current status:

- `[x]` Daily AI model cache refresh completed successfully.
- `[x]` `failed-workspace` refreshed `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2`.
- `[x]` `available-refund-workspace` refreshed `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2`.
- `[x]` No API provider failure was reported.
- `[x]` Local CLI providers were not included in the payload, consistent with `AI_ENABLE_LOCAL_CLI` opt-in gating.

Remaining:

- `[ ]` Keep monitoring whether local CLI providers are intentionally enabled before expecting `codex_cli` / `antigravity_cli` counts in shared refresh output.

# Latest - 2026-07-02 Inbox custom field empty-create disabled UX

Current status:

- `[x]` Inbox contact-panel custom field creation now disables the `新增` action until a field name is entered.
- `[x]` Empty custom-field creation now shows a clear inline reason instead of silently doing nothing.
- `[x]` Authenticated Inbox smoke covers the disabled state.

Remaining:

- `[ ]` Continue Inbox QA for higher-risk custom field editing, deletion, and audit requirements before expanding the field system.

# Latest - 2026-07-02 Official v3 footer placeholder link cleanup

Current status:

- `[x]` Official v3 footer no longer uses `href="#"` placeholder links.
- `[x]` Privacy, Terms, and Contact now route to real public pages.
- `[x]` Source regression coverage prevents the footer from becoming static-only again.

Remaining:

- `[ ]` Continue public-page QA for older official/marketing pages if they are still linked from production navigation.

# Latest - 2026-07-02 Sequences mobile form state stability

Current status:

- `[x]` Sequence name input now syncs through shared input/change handlers.
- `[x]` Mobile full-release auth smoke no longer leaves the save button enabled after clearing the sequence name locally.
- `[x]` Source regression coverage guards the capture and bubble handler wiring.

Remaining:

- `[ ]` Continue monitoring GitHub full-release-auth-smoke after PR #106 updates; only fix further if the same CI path fails again.

# Latest - 2026-07-02 Channels Instagram action disabled-reason clarity

Current status:

- `[x]` Instagram media / comments / token action buttons now have stable test ids.
- `[x]` Disabled actions now show per-action reasons inline instead of relying only on hover titles.
- `[x]` Source regression coverage guards the disabled-reason UI.

Remaining:

- `[ ]` Real Meta capability still depends on the connected account's granted permissions, token state, and App Review scope.

# Latest - 2026-07-02 Referral link copy action

Current status:

- `[x]` Referral page now includes a visible `複製推薦連結` action next to the referral URL.
- `[x]` Copy success and clipboard fallback messages are user-readable.
- `[x]` Source and Playwright regression coverage prevent the referral URL from becoming static-only again.

Remaining:

- `[ ]` Click tracking remains deferred until a proper event table, de-duplication, fraud, and privacy rules are implemented.

# Latest - 2026-07-02 Contact detail mobile tag add stability

Current status:

- `[x]` Contacts detail tag add now falls back to the live select value if React state has not synced yet.
- `[x]` Mobile Contacts detail smoke no longer gets stuck on a disabled add-tag button after selecting a tag.
- `[x]` Empty add attempts show a clear validation message instead of silently doing nothing.

Remaining:

- `[ ]` Continue product QA for Contacts / Inbox after master CI is green again.

# Latest - 2026-07-02 Affiliate controlled cash copy polish

Current status:

- `[x]` Affiliate page no longer labels amounts as user-facing `可提領佣金`.
- `[x]` Affiliate commission statuses now use internal review / controlled operations wording.
- `[x]` Wallet legacy payout status labels no longer imply self-service cash withdrawal.
- `[x]` Regression tests prevent `可提領佣金`, `提領申請中`, and `已提領` from returning to public-facing referral credit surfaces.

Remaining:

- `[ ]` Cash affiliate payout remains Hold until legal, tax, anti-fraud, refund, and payout operations are explicitly approved.

# Latest - 2026-07-02 Admin invoice refund operator UI

Current status:

- `[x]` Admin-only invoice refund reconciliation route now has an internal `/admin/invoices` operator surface.
- `[x]` Refund marking is limited to paid invoices and requires an explicit browser confirmation.
- `[x]` The operator page states that this does not automatically trigger PayUNI refunds.
- `[x]` Admin profile menu and payout management link to the refund handling surface.
- `[x]` Source-level regression covers controlled copy, localized payment status, and the admin entry point.

Remaining:

- `[ ]` Actual PayUNI refund callback / provider-side refund automation remains intentionally unimplemented until production merchant operations are approved.

# Latest - 2026-07-02 Billing invoice status copy polish

Current status:

- `[x]` Billing 發票紀錄不再直接顯示 raw `InvoiceStatus` enum。
- `[x]` 最近 PayUNI 訂單不再直接顯示 raw `PaymentStatus` enum。
- `[x]` 發票紀錄補上退款後推薦折抵取消 / 沖回的使用者可讀說明。
- `[x]` Source-level regression 已覆蓋 status copy。

Remaining:

- `[ ]` 若後續新增完整退款操作 UI，需補 Playwright smoke 覆蓋 admin-only route。

# Latest - 2026-07-02 Referral credit v1 direction

Current status:

- `[x]` 推薦折抵已正式收斂成公開產品主線，現金型合作暫時降級為受控內部能力。
- `[x]` 推薦折抵現在先進 `pending`，7 天後才會變成 `available`。
- `[x]` 可用折抵的產品規則已改成 30 天內使用，逾期失效。
- `[x]` 退款 reconciliation service 已可取消 pending 折抵，並針對 available 折抵建立 idempotent clawback debit。
- `[x]` 已新增 admin-only refund reconciliation route，讓內部操作可受控觸發折抵沖回。
- `[x]` `/referrals`、`/wallet`、`/billing`、`/pricing`、`/affiliate` 文案已對齊新制度。
- `[x]` focused tests、`npm test`、`npm run build`、`npm run test:e2e:auth` 已通過。

Remaining:

- `[ ]` 仍需把實際 PayUNI refund callback 接到 refund reconciliation service。
- `[ ]` 如果後續真的要重新開放受控聯盟付款，仍需法務條款、反作弊、對帳與付款 SOP 收斂。

# Latest - 2026-07-01 Affiliate / Referral MVP closeout

Current status:

- `[x]` 推薦活動與受控聯盟已拆清楚：公開主線是試用 / 折抵，受控聯盟僅保留內部審核與後續付款能力。
- `[x]` 推薦頁只顯示目前可驗證的註冊、啟用、付費轉換與折抵金，不再暗示尚未建模的點擊數。
- `[x]` 受控聯盟頁補上等待確認、內部可審核、內部審核中、內部已結案等狀態與付款 blocker。
- `[x]` 管理端內部付款審核有核准 / 退回操作入口，並說明核准不等於自動匯款。
- `[x]` `POST /api/affiliate/apply` 已補 same-origin 與 rate limit。

Remaining:

- `[ ]` Click tracking 仍需專用事件表、去重與防作弊規則，尚未開放為真 KPI。
- `[ ]` 若未來開放受控付款，仍需 payout profile 表單、稅務 / 付款資料審核、退款 / clawback SOP 與對帳流程。
- `[ ]` Public cash payout remains Hold；正式開放仍需法務條款、防舞弊、營運與 PayUNI production gate 人工簽核。

# Latest - 2026-07-01 Social connect settings terminology polish

Current status:

- `[x]` Social connect and OAuth success pages no longer show mixed `Channels` / `Social Accounts` wording in primary user-facing actions.
- `[x]` Connected-account counts and sync sections use user-facing Instagram account language instead of internal `ConnectedAccount` / `channel` terms.
- `[x]` Profile empty platform state points to Instagram account setup instead of Facebook Messenger.
- `[x]` Focused regression coverage guards these labels.

Remaining:

- `[ ]` Continue product-completeness sweeps for remaining visible-but-unusable controls in Inbox, Contacts, Automations, and Analytics.

# Latest - 2026-07-01 Admin affiliate / payout light-theme polish

Current status:

- [x] Admin affiliate / payout pages no longer use the old dark internal-tool surface.
- [x] Affiliate and payout status values now have user-facing Chinese labels.
- [x] Targeted and full validation passed locally.

Next safe action:

- Open PR and let CI confirm the admin UI polish.

# 2026-07-01 - Simple-release analytics smoke stability follow-up

- [x] CI flake source identified: mobile simple-release Analytics smoke can hit a Next dev manifest race before `analytics-state-banner` is rendered.
- [x] Analytics simple-release smoke now retries navigation once before failing the assertion.
- [x] Follow-up PR CI confirmed the simple-release smoke is green again on GitHub Actions.
# Latest - 2026-07-01 Signup light-theme and form UX polish

Current status:

- `[x]` 註冊頁已與登入頁對齊成亮色 public auth surface。
- `[x]` Email 註冊表單已補齊 field name、autocomplete、focus-visible、錯誤 live region 與送出中狀態。
- `[x]` Google 建立帳號入口保留原流程，但樣式與焦點狀態已統一。
- `[x]` Source-level regression test 防止註冊頁回到深色表單。

Remaining:

- `[ ]` 若後續要進一步提升註冊轉換，可補密碼強度提示、條款 checkbox 與 onboarding first-run smoke。
- `[ ]` 繼續掃描 admin-only 頁面是否仍有深色內部工具樣式。

# Latest - 2026-07-01 Mock tester light-theme and feedback polish

Current status:

- `[x]` Webhook 測試工具不再使用深色內部工具表單。
- `[x]` 測試表單已補齊 label、name、autocomplete、focus-visible 與送出中狀態。
- `[x]` 模擬 webhook 成功 / 失敗會顯示 inline feedback，不再只顯示 raw JSON。
- `[x]` Source-level regression test 防止測試工具回到暗色樣式與 silent-submit 行為。

Remaining:

- `[ ]` 若後續要讓測試工具支援多 channel / 多 persona，需要另補 channel picker 與 tenant-safe seeded smoke。
- `[ ]` 繼續掃描 admin-only 頁面是否仍有深色內部工具樣式。

# Latest - 2026-07-01 Affiliate light-theme and controlled-payment UX polish

Current status:

- `[x]` 推薦折抵與受控聯盟頁不再使用深色內部工具卡片。
- `[x]` 受控聯盟付款未開放時，申請按鈕會清楚 disabled，避免使用者按下後才被 API 拒絕。
- `[x]` 聯盟狀態、等級、內部計算狀態與計算紀錄已改成使用者可讀的繁體中文與亮色表格。
- `[x]` Source-level regression test 防止聯盟頁回到暗色樣式與 raw `not_applied` / date formatting。

Remaining:

- `[ ]` 受控聯盟付款仍不是 simple release 主軸；正式開通前仍需 affiliate terms、anti-fraud、refund/clawback 與 payout reconciliation。
- `[ ]` 繼續掃描 admin-only 受控聯盟 / 付款審核頁是否仍有深色內部工具樣式。

# Latest - 2026-07-01 Wallet light-theme polish

Current status:

- `[x]` 折抵金錢包頁不再使用深色內部工具卡片。
- `[x]` 摘要卡、流水帳表格與空狀態已改成亮色 dashboard 視覺語言。
- `[x]` `Pending`、raw type / source / status 已改成使用者可讀的繁體中文標籤。
- `[x]` Source-level regression test 防止錢包頁回到暗色樣式與非語意流水列表。

Remaining:

- `[ ]` 繼續掃描 admin-only 頁面是否仍有深色內部工具樣式。
- `[ ]` 若後續要開放提領或折抵操作，需要另做 idempotency、權限與付款/帳單測試。

# Latest - 2026-07-01 Segments light-theme polish

Current status:

- `[x]` 分眾名單頁不再使用深色內部工具卡片。
- `[x]` 分眾列表、統計卡、空狀態與編輯表單已改成亮色 dashboard 視覺語言。
- `[x]` 表單 name、autocomplete、focus-visible state 與錯誤 live region 已補齊。
- `[x]` Source-level regression test 防止分眾頁回到暗色樣式。

Remaining:

- `[ ]` 若後續要讓分眾支援更進階條件，需要另做條件 builder、預覽計數與 tenant isolation 測試。
- `[ ]` 繼續掃描錢包、聯盟與 admin-only 頁面是否仍有深色內部工具樣式。

# Latest - 2026-07-01 Instagram default reply light-theme polish

Current status:

- `[x]` Instagram 預設回覆頁不再使用深色內部工具卡片。
- `[x]` 預設回覆 editor、流程節點、預覽與測試卡片已改成亮色 dashboard 視覺語言。
- `[x]` textarea label、focus-visible state、decorative icon semantics 與 inline feedback live region 已補齊。
- `[x]` Source-level regression test 防止這頁回到 `bg-zinc-900` / `text-cyan-300` 這類暗色樣式。

Remaining:

- `[ ]` 若後續要把 QR code 即時測試做成真正可用，需要另接 Meta / Instagram 實際 API 與安全測試流程。
- `[ ]` 繼續掃描分眾、錢包、聯盟與 admin-only 頁面是否仍有深色內部工具樣式。

# Latest - 2026-07-01 Secondary admin title localization

Current status:

- `[x]` Tags admin header now reads `標籤管理`.
- `[x]` Knowledge Base admin header now reads `知識庫`.
- `[x]` A focused localization guard prevents these secondary admin surfaces from regressing to English shell titles.

Remaining:

- `[ ]` PR CI should rerun the full smoke suite.
- `[ ]` Continue scanning secondary admin surfaces for English-only or developer-tool copy.

# Latest - 2026-07-01 Json CRUD light-theme polish

Current status:

- `[x]` Generic Json CRUD screens now use the same light dashboard language as the rest of InboxPilot.
- `[x]` Tags / Knowledge Base style pages no longer look like dark developer tools inside the SaaS dashboard.
- `[x]` Dialogs, JSON editors, item cards, preview metrics, and preview tables now use white cards, `#f8fafc` surfaces, and `#d7dbe0` borders.

Remaining:

- `[ ]` PR CI should rerun the full smoke suite.
- `[ ]` Longer-term product work can replace Json CRUD with domain-specific forms where needed.

# Latest - 2026-07-01 Json CRUD inline feedback polish

Current status:

- `[x]` Json CRUD queue and preview actions no longer use native browser alert dialogs.
- `[x]` Create, update, queue, and preview actions now share inline success/error feedback.
- `[x]` Focused client feedback guard covers Json CRUD alongside Channels / Social connect feedback.

Remaining:

- `[ ]` PR CI should rerun the full smoke suite.
- `[ ]` Longer-term work can replace the generic Json CRUD screen with domain-specific Tags / Knowledge Base screens.

# Latest - 2026-07-01 Channels inline error feedback polish

Current status:

- `[x]` Channel disconnect failures no longer use a native browser `alert()`.
- `[x]` OAuth popup failures no longer use a native browser `window.alert()`.
- `[x]` Recoverable channel errors now render inline, user-readable feedback with polite live-region semantics.
- `[x]` Focused source-level guard prevents these client channel components from regressing to native alert dialogs.

Remaining:

- `[ ]` PR CI should rerun the full smoke suite.
- `[ ]` Continue product-completeness sweeps for any remaining visible-but-unusable controls in Inbox, Channels, Contacts, Automations, and Analytics.

# Latest - 2026-07-01 Referrals nav label IA polish

Current status:

- `[x]` Desktop and mobile admin nav now label the referrals surface as `推薦活動`.
- `[x]` The nav label matches the page title and avoids the vague one-word `推薦`.
- `[x]` Mobile admin smoke covers the `推薦活動` label.

Remaining:

- `[ ]` PR CI should rerun mobile admin smoke.
- `[ ]` Continue broader IA review for low-frequency settings after this naming pass.

# Latest - 2026-07-01 Inbox custom reminder controlled-opening copy

Current status:

- `[x]` Inbox custom reminder no longer says `準備中`.
- `[x]` The control now labels the feature as `受控開通` and explains schedule, timezone, and audit prerequisites.
- `[x]` Authenticated Inbox smoke covers the visible label, title, and notice copy.

Remaining:

- `[ ]` PR CI should run seeded Inbox smoke.
- `[ ]` Custom exact-date reminders can be implemented later after reminder scheduling rules are finalized.

# Latest - 2026-07-01 Automations mobile smoke stability

Current status:

- `[x]` Automations category tabs now expose stable `data-testid` hooks.
- `[x]` Authenticated route smoke no longer relies on the Chinese tab label to switch into `基礎流程`.
- `[x]` The mobile smoke can verify the basic automation disabled controls without mistaking the tab click target.

Remaining:

- `[ ]` PR CI should rerun seeded full-release auth smoke and confirm the master failure is resolved.
- `[ ]` Continue product-completeness sweeps after CI is green.

# Latest - 2026-07-01 Sequences submit disabled UX clarity

Current status:

- `[x]` Full-release Sequences page now disables save when the name or step content is incomplete.
- `[x]` Subscribe control is disabled when no sequence or contact is selected.
- `[x]` Disabled controls include clear title/help copy instead of requiring a failed click.
- `[x]` Authenticated route smoke includes `/sequences` and the disabled-control states.

Remaining:

- `[ ]` CI authenticated Playwright smoke should run the new seeded `/sequences` assertions.
- `[ ]` Later product work can improve sequence scheduling observability, but this pass avoids fake-submit UX.

# Latest - 2026-07-01 Profile menu language disabled UX clarity

Current status:

- `[x]` Profile menu language selector no longer shows disabled `English` without context.
- `[x]` The English option now reads `English（受控開通）`.
- `[x]` Helper copy explains that English will open after translation, support, and review copy are ready.
- `[x]` Mobile admin smoke covers the language selector and helper text.

Remaining:

- `[ ]` PR CI should run the mobile smoke assertion with the seeded test app.
- `[ ]` Continue safe product-completeness sweeps only if another visible-but-unusable control appears.

# Latest - 2026-07-01 Contacts / Automations form accessibility polish

Current status:

- `[x]` Contacts search no longer relies only on placeholder text; it now has an accessible label and stable autocomplete behavior.
- `[x]` Contact detail username / email / phone fields now include browser-friendly names, autocomplete, tel semantics, and clearer examples.
- `[x]` Contacts inline success / error feedback now uses live-region semantics.
- `[x]` Automations editor has fewer prototype-feeling details: loading copy uses `…`, decorative icons are hidden from assistive tech, and icon-only controls have labels.
- `[x]` Focused lint, full lint, unit suite, and build passed locally.

Remaining:

- `[ ]` CI authenticated Playwright smoke should run the Contacts / Automations assertions with seeded test DB.
- `[ ]` Continue product-completeness sweeps only if another real visible-but-unusable control appears.

# Latest - 2026-07-01 Automations editor more-actions disabled copy polish

Current status:

- `[x]` Automations editor icon-only `更多操作` control remains disabled, but its title no longer uses implementation-flavored `沒有接好` copy.
- `[x]` The disabled title now explains copy, archive, export, and audit-log requirements.
- `[x]` Authenticated smoke covers the editor more-actions disabled title.

Remaining:

- `[ ]` PR CI still needs to run seeded authenticated smoke.
- `[ ]` Continue safe product-completeness sweeps only if another visible-but-unusable control is found.

# Latest - 2026-07-01 Automations trash disabled copy polish

Current status:

- `[x]` Automations `回收桶` remains disabled, but its title no longer uses implementation-flavored `沒接好` copy.
- `[x]` The disabled title now explains the controlled-opening requirements: restore, permanent delete, and audit logs.
- `[x]` Authenticated smoke covers the title copy.

Remaining:

- `[ ]` PR CI still needs to run seeded authenticated smoke.
- `[ ]` Continue safe Contacts / Automations / Inbox product-completeness sweeps only if another visible-but-unusable control is found.

# Latest - 2026-07-01 Inbox automation pause disabled copy polish

Current status:

- `[x]` Inbox contact panel `自動化暫停` remains disabled, but its title no longer says `尚未開放`.
- `[x]` The disabled-control title now explains that automation pause is a controlled-opening feature requiring flow-level controls and audit design.
- `[x]` Authenticated Inbox smoke covers the title copy so the old vague wording does not regress.

Remaining:

- `[ ]` PR CI still needs to run seeded authenticated smoke; local focused smoke may skip when auth seed env is unavailable.
- `[ ]` Continue safe Contacts / Automations / Inbox product-completeness sweeps only if another visible-but-unusable control is found.

# Latest - 2026-07-01 Automations editor canvas hint polish

Current status:

- `[x]` Automations editor no longer uses an emoji hint on the canvas.
- `[x]` The canvas hint now uses the shared icon/button vocabulary and a stable test id.
- `[x]` Authenticated smoke opens a blank automation and checks the editor hint.
- `[x]` `npm run lint`、`npm test`、`npm run build` passed locally.

Remaining:

- `[ ]` PR CI still needs to run seeded authenticated smoke; local focused smoke skipped by guard.
- `[ ]` Continue safe product-completeness sweeps only if new UI ambiguity is found.

# Latest - 2026-07-01 Contacts mobile table guidance

Current status:

- `[x]` Contacts mobile table now explains that extra columns are available by horizontal swipe.
- `[x]` Contact rows keep a stable minimum table width instead of compressing every column into the phone viewport.
- `[x]` Contacts authenticated smoke now checks the mobile guidance is visible.
- `[x]` `npm run lint`、`npm test`、`npm run build` passed locally.

Remaining:

- `[ ]` PR CI still needs to run seeded authenticated smoke; local `npm run test:e2e:contacts` is blocked by an unschematized local test DB and this branch does not run migration / `db push`.
- `[ ]` Continue safe product-completeness sweeps only if new UI ambiguity is found.

# Latest - 2026-07-01 Automations trigger filter

Current status:

- `[x]` Automations `所有觸發條件` dropdown now filters real automation rows instead of acting like a static control.
- `[x]` Automation rows show readable trigger labels next to step count.
- `[x]` Filtered empty state explains that search / trigger / status filters produced no matches.
- `[x]` Added authenticated smoke coverage for trigger filtering.

Remaining:

- `[ ]` Run branch validation and PR CI before merge.
- `[ ]` Continue product-completeness sweeps only for safe UI / UX ambiguity.

# Latest - 2026-07-01 Analytics broadcast gate clarity

Current status:

- `[x]` Analytics simple release no longer shows a clickable full-only `/broadcasts` CTA.
- `[x]` Simple release now shows a disabled `廣播活動受控開通` control with clear title copy.
- `[x]` Added simple-release smoke coverage for this gate.

Remaining:

- `[ ]` Run branch validation and PR CI before merge.
- `[ ]` Continue product-completeness sweeps only for safe UI / UX ambiguity.

# Latest - 2026-07-01 Referrals light theme polish

Current status:

- `[x]` Referrals page no longer uses the old dark panel styling inside the light admin shell.
- `[x]` Simple release referral positioning remains explicit: invite tracking and trial bonuses are available, affiliate cash rewards are not.
- `[x]` Added authenticated route smoke coverage for the Referrals hero, URL, and records surfaces.

Remaining:

- `[ ]` Run branch validation and PR CI before merge.
- `[ ]` Continue safe product-completeness sweeps only if new UI ambiguity is found.

# Latest - 2026-07-01 Channels planned settings disabled UX

Current status:

- `[x]` Channels planned settings now expose explicit disabled controls for operation logs, sequence settings, and conversion events.
- `[x]` Added authenticated route smoke coverage for the planned settings disabled controls.
- `[x]` `npm run lint`、`npm run build`、`npm test` passed.
- `[x]` Local focused authenticated smoke skipped by guard; CI should run it with seeded test DB.

Remaining:

- `[ ]` Continue safe product-completeness sweeps only if new UI ambiguity is found.
- `[ ]` Keep Meta App Review, PayUNI production, production DB, and production deployment as human gates.

# Latest - 2026-07-01 Contacts no-filter empty-state guidance

Current status:

- `[x]` Contacts filtered empty-state guidance was already covered; this pass closes the no-filter / zero-contact state.
- `[x]` New workspaces now get clear next steps from Contacts: connect Instagram, check Inbox, and understand CSV import is intentionally disabled.
- `[x]` Added focused unit coverage for the empty-state model.
- `[x]` `npx vitest run tests/contacts-empty-state.test.ts --reporter=dot`、`npm run lint`、`npm test`、`npm run build` passed.

Remaining:

- `[ ]` Continue safe product-completeness sweeps only if new UI ambiguity is found.
- `[ ]` Keep Meta App Review, PayUNI production, production DB, and production deployment as human gates.

# Latest - 2026-07-01 PR #43 billing smoke and Windows test runner unblock

Current status:

- `[x]` PR #43 `full-release-auth-smoke` root cause identified: `/billing` rendered 500 when PayUNI merchant/hash secrets were intentionally absent in CI.
- `[x]` PayUNI gateway status display no longer requires checkout secrets; checkout creation still requires secrets.
- `[x]` Windows `npm test` runner now treats `3221225477` as batch-level instability only when every diagnostic single-file rerun passes.
- `[x]` `npm run lint`、`npm test`、`npm run build` passed locally.

Remaining:

- `[ ]` Push PR #43 updates and re-check GitHub CI `full-release-auth-smoke`.
- `[ ]` Keep PayUNI production enablement as a manual launch gate.

# Latest - 2026-06-30 Launch readiness product sweep

Current status:

- `[x]` 產品 launch readiness 的安全缺口已整理完畢，沒有再新增需要自動 queue 的產品任務。
- `[x]` 私測可用區塊已經夠清楚；目前的公開 paid launch 差距都屬於人工 gate，而不是產品邏輯缺口。

Remaining:

- `[HUMAN_REQUIRED]` Meta App Review / Advanced Access / Business Verification。
- `[HUMAN_REQUIRED]` PayUNI production merchant approval、controlled enablement、第一筆低額 production smoke。
- `[HUMAN_REQUIRED]` 最終 Billing / Terms / Privacy / Data Deletion read-through。

# Latest - 2026-06-30 Billing checkout gate clarity

Current status:

- `[x]` Billing 頁現在會在 PayUNI 仍停留在正式站且 `PAYUNI_ALLOW_PRODUCTION` 尚未開啟時，先把付款按鈕停用並說明原因。
- `[x]` sandbox 仍可直接驗證付款流程，正式站 gate 不會再像可直接送出的假按鈕。
- `[x]` `tests/payuni-billing.test.ts`、`npm run lint`、`npm test`、`npm run build` 已通過。
- `[ ]` `npm run test:e2e:auth` 本機目前卡在既有 e2e admin / DB 狀態，等環境修好後再補一次 billing smoke。

Remaining:

- `[ ]` 先保留 PayUNI sandbox / controlled production gate 的文件與 UI 說明，不要提前開正式金流。
- `[ ]` 保持 production DB、migration、Meta App Review、PayUNI production 都在人工 gate 外。

# Latest - 2026-06-30 Analytics readability and data-state sweep

Current status:

- `[x]` Analytics 現在會明確標出資料範圍：工作區全域 / 單一 IG 帳號，避免 0 值看起來像壞掉。
- `[x]` 空資料、載入失敗、沒有 IG 連線、以及本來就沒有發送 / 啟用紀錄的數值，都有對應說明或 CTA。
- `[x]` 新增只讀 `/api/analytics`，回傳 analytics summary 與 state，方便前端或未來自動刷新共用。
- `[x]` `tests/analytics-state.test.ts`、`tests/integration/api-routes.test.ts`、`tests/e2e/public-and-auth.spec.ts` 都已補 coverage。
- `[x]` `npm run lint`、`npm test`、`npm run build`、`npm run test:e2e:auth` 都已通過。

Remaining:

- `[ ]` 若後續要做真正的時間序列圖表，先定義資料來源、刷新策略與更細的聚合 API。
- `[ ]` 保持 production DB、migration、Meta App Review、PayUNI production 都在人工 gate 外。

# InboxPilot Fix Roadmap

## Latest - 2026-06-30 Automations scope clarity and disabled UX sweep

Current status:

- `[x]` Automations 頁面現在會清楚說明目前是工作區共用 scope，不會因左側 IG 帳號切換就看起來像分成不同 automation data model。
- `[x]` 頁面與 builder 都補上 scope banner，並帶出目前選擇的 IG 帳號名稱與 release note。
- `[x]` 回收桶、幾個尚未支援的 basic automations，以及 simple release 的序列入口都改成清楚 disabled UX。
- `[x]` `tests/e2e/public-and-auth.spec.ts`、`tests/e2e/simple-release.spec.ts`、`tests/automation-scope-policy.test.ts` 都已補 smoke / unit coverage。
- `[x]` `npm run lint`、`npm run build`、`npm test`、`npm run test:e2e:auth`、`npm run test:e2e:simple` 都已通過。

Remaining:

- `[ ]` 如果後續要真的做 per-channel automation scope，先補資料模型與 migration，再談 UI 切分。
- `[ ]` 保持 production DB、migration、Meta App Review、PayUNI production 都在人工 gate 外。

## Latest - 2026-06-30 Contacts product completeness sweep

Current status:

- `[x]` Contacts segment 建立前現在會顯示目前條件會套用到多少聯絡人，避免使用者盲建分群。
- `[x]` Batch tag 操作在沒有標籤時會直接提示先建立標籤，不再留下半套操作區。
- `[x]` `PUT /api/contacts/[id]/fields` 已補 same-origin 驗證，Contacts custom field 寫入路徑不再少一層既有防線。
- `[x]` `tests/e2e/contacts-auth.spec.ts` 與 `tests/tenant-isolation-routes.test.ts` 都已補對應 smoke。
- `[x]` `npm run lint`、`npm run build`、`npm test`、`npm run test:e2e:contacts` 都已通過。

Remaining:

- `[ ]` 若後續還有 Contacts 其他看得到但不夠清楚的控制項，再接下一輪安全收斂。
- `[ ]` 保持 production DB、migration、Meta App Review、PayUNI production 都在人工 gate 外。

## Latest - 2026-06-30 Channels / Connect visible-but-unusable sweep

Current status:

- `[x]` Channels / Connect 入口已改成可連線 / 規劃中 / 暫停中的分流。
- `[x]` `InstagramChannelActions` 在授權不足時會顯示 inline disabled 說明，不再只靠 title。
- `[x]` `tests/channels-connect-visibility.test.ts` 與 `tests/e2e/simple-release.spec.ts` 都已補 smoke。
- `[x]` `npm run lint`、`npm run build`、`npm test`、`INBOXPILOT_RELEASE_CHANNEL=simple npm run test:e2e:simple` 都已通過。

Remaining:

- `[ ]` 如果後續還有其他 Channels / Connect visible-but-unusable 控制項，再接下一輪安全收斂。
- `[ ]` 保持 Production deploy、production DB 寫入、Meta App Review、PayUNI production 都在人工 gate 外。

## Latest - 2026-06-30 Inbox visible-but-unusable follow-up

Current status:

- `[x]` Inbox contact actions menu 的匯出 / 封鎖項目已改成真正 disabled UX。
- `[x]` simple-release Inbox 的序列訂閱入口已改成真正 disabled UX。
- `[x]` `tests/e2e/inbox-auth.spec.ts` 與 `tests/e2e/simple-release.spec.ts` 都已補 smoke。
- `[x]` `npm run lint`、`npm test`、`npm run build`、`npm run test:e2e:inbox`、`npm run test:e2e:simple` 都已通過。

Remaining:

- `[ ]` 如果還有其他 Inbox visible-but-unusable 控制項，再接下一輪安全收斂。
- `[ ]` 保持 Production deploy、production DB 寫入、Meta App Review、PayUNI production 都在人工 gate 外。

# Latest - 2026-06-30 AI_TEAM product autofill loop

Current status:

- `[x]` AI_TEAM planner now auto-fills the next safe product task when `queue.json` has no pending / running task.
- `[x]` The first auto-filled task is `Inbox visible-but-unusable product sweep`.
- `[x]` `AI_TEAM/reports/next-codex-prompt.md` now describes the complete product closed-loop mode.
- `[x]` `npm run ai-team:loop:smoke` passed after the runner change.

Remaining:

- `[ ]` Let the visible PowerShell 7 general-mode runner continue the new Inbox task.
- `[ ]` Keep Production deploy, production DB writes, Meta App Review, and PayUNI production outside unattended automation unless explicitly approved.

# Latest - 2026-06-30 Daily AI model cache refresh

Current status:

- `[x]` Ran `npm run ai-models:refresh`.
- `[x]` Refresh completed for `default-workspace`.
- `[x]` Current provider counts are `chatgpt=10`, `gemini=7`, `deepseek=2`, and `xai=2`.
- `[x]` No provider failure was reported.
- `[x]` `codex_cli` and `antigravity_cli` stayed outside the shared refresh payload, matching the documented local CLI opt-in behavior.

Remaining:

- `[ ]` Keep `AI_ENABLE_LOCAL_CLI` disabled in shared SaaS / cron environments unless the machine has authenticated local CLI tools.

# Latest - 2026-06-30 Contacts filtered empty-state guidance

Current status:

- `[x]` Contacts filtered empty-state 已改成完整 guidance panel，會清楚列出搜尋 / 狀態 / 標籤條件。
- `[x]` `清除篩選並重新查看` 現在是可直接點擊的返回完整列表入口。
- `[x]` `tests/e2e/contacts-auth.spec.ts` 已補上 filtered empty-state guidance smoke。
- `[x]` `npm run lint`、`npm run build`、`npm run test:e2e:contacts`、`npm test` 都已通過。

Remaining:

- `[ ]` 如果之後還想再打磨 Contacts，可補 no-filter empty state 的建立 / 匯入引導。
- `[ ]` 下一輪回到 backlog 再挑其他安全的產品完整性任務。

# Latest - 2026-06-30 Inbox / Channels visible-but-unusable closeout

Current status:

- `[x]` Inbox contact panel `自動化暫停` 已改成真正 disabled UX，並附上原因說明。
- `[x]` Inbox header `視訊通話` 與 `更多對話操作` 也已改成真正 disabled UX，避免後續操作被誤導。
- `[x]` `清除提醒` 現在會正確關閉 reminder menu，不會再讓浮層卡住後續操作。
- `[x]` IG dropdown 的 partial metadata badge、Channels connect visibility，以及對應的 focused tests / smoke 都已通過。

Remaining:

- `[ ]` 下一輪先接 `Contacts filtered empty-state guidance`，把篩選後的空狀態引導補清楚。
- `[ ]` 若之後要把更多暫停型入口統一收斂，先共用一組 disabled UX pattern。

# Latest - 2026-06-29 Inbox audit round 3 follow-up

Current status:

- `[x]` Inbox 空狀態的 `清除篩選並重新查看` 現在會真正清掉搜尋、標籤、指派、分類與未讀條件。
- `[x]` Inbox 提醒選單的 `選擇日期與時間` 已改成清楚 disabled UX，不再假裝是可用功能。
- `[x]` Inbox 指派、提醒、已讀等對話更新，現在會顯示更精準的成功訊息。
- `[x]` `tests/e2e/inbox-auth.spec.ts` 已擴充 assignment / reminder / empty-state reset 覆蓋。
- `[x]` `npm run test:e2e:inbox` 已通過 Chromium 與 mobile Chrome。

Remaining:

- `[ ]` 繼續 Inbox 第四輪 visible-but-unusable audit，優先檢查 contact panel 的 `自動化暫停`、序列 CTA、更多聯絡人操作與剩餘 bulk action。
- `[ ]` 把同等標準擴到 Channels 次要控制項 audit。

# Latest - 2026-06-29 Local test infra stabilization

Current status:

- `[x]` 確認本專案 local Supabase 對應 `supabase_db_ig-auto-reply-manychat`，測試資料庫使用 `127.0.0.1:55322`。
- `[x]` 確認另一套 `54322` Supabase stack 是別的專案，與本專案分離。
- `[x]` `npm test` 已可在 Windows 本機完整跑完 9 個 batch，這輪未再出現 `3221225477`。
- `[x]` `tests/email-channel.test.ts` 在目前 runner 下通過，未再造成測試環境清理問題。
- `[x]` `AI_TEAM/scripts/playwright-browser-qa.mjs` 已改成直接呼叫既有 Playwright smoke spec。
- `[x]` Browser QA 會先確認 `/login` HTTP readiness，不再只用 port listen 當成功條件。
- `[x]` Browser QA 會清掉自己拉起的 Windows `next dev` 子程序樹，避免殘留假活著的 `3041`。
- `[x]` `tests/e2e/ai-team-browser-smoke.spec.ts` 已修正 full release / simple release 斷言分支。
- `[x]` `npm run ai-team:qa` 現在可完整 PASS。
- `[x]` `AI_TEAM/scripts/local-ai-team.ps1` 已改成先強制 UTF-8、關閉 ANSI 色碼，再以 UTF-8 寫 log，避免可視 PowerShell 視窗中文亂碼。

Remaining:

- `[ ]` 用已穩定的本機測試基礎設施，回到 Inbox / Channels 的產品功能完整性修補。
- `[ ]` 擴大 authenticated smoke 覆蓋更多真實可點擊控制項。

# Latest - 2026-06-29 AI_TEAM orchestration MVP

Current status:

- `[x]` Expanded `AI_TEAM/MODEL_ASSIGNMENT.md` to match the local-model / Codex / Antigravity role split from the control document.
- `[x]` `npm run ai-team:qa` now runs `ai-team:check`, local lint/test/build gates, and attempts real `agy` Browser QA.
- `[x]` Added `npm run ai-team:models` to orchestrate local Ollama models for error summary, static QA, code review, final report, and next prompt.
- `[x]` `npm run ai-team:loop` now runs a real pipeline instead of only printing health summary.
- `[x]` Runtime outputs now go to ignored `AI_TEAM/runtime/` instead of dirtying tracked report files.
- `[x]` Added focused unit coverage for local model list parsing.

Remaining:

- `[ ]` Improve `agy` Browser QA reliability; current print-mode runs may still end with no output and produce a WARN report.
- `[ ]` Decide later whether local-model patch generation should stop at suggestions or produce gated patch artifacts for Codex review.
- `[x]` Resume product completeness work for Channels / Social connect after this tooling round.
- `[ ]` Add authenticated Channels smoke once a non-production `TEST_DATABASE_URL` and test login path are available in the active worktree.
- `[ ]` Continue Channels audit for lower-priority comments/media/token-related controls.

# Latest - 2026-06-29 Channels / Social connect round 2

Current status:

- `[x]` Added a shared visibility helper for Channels connect cards and OAuth providers.
- `[x]` Mock OAuth is no longer presented like a normal live connect option on deployed environments.
- `[x]` `/channels`, `/channels/connect`, and `/channels/connect/social` now use consistent visible / enabled / disabled rules.
- `[x]` Improved the connected-account-without-synced-channel state with a clearer next-step notice and direct link back to `Channels`.
- `[x]` Added focused unit coverage for simple-release filtering and deployed-env Mock visibility behavior.

Remaining:

- `[ ]` Add authenticated Channels smoke once a non-production `TEST_DATABASE_URL` and test login path are available in the active worktree.
- `[ ]` Audit comments/media/token-related controls and decide which should become minimal viable actions vs. explicit disabled UX.
- `[ ]` Continue product completeness audits for Inbox, Automations, and Analytics after this Channels pass.

# Latest - 2026-06-29 AI_TEAM general/sleep mode split

Current status:

- `[x]` Split AI_TEAM local-model orchestration into `general` and `sleep` modes.
- `[x]` Kept Codex CLI and Antigravity CLI roles unchanged across both modes.
- `[x]` Added mode-aware `ai-team:models*` and `ai-team:loop*` npm entrypoints.
- `[x]` Updated runner health summary to show the active local-model mode.
- `[x]` Added unit coverage for mode-specific default model assignment.

Remaining:

- `[ ]` Re-run unattended loop with the new mode split and tune timeout values separately for `general` vs `sleep`.
- `[ ]` Decide whether `sleep` mode should also use a longer default local-model timeout than `general`.

# Latest - 2026-06-28 Inbox mobile scope and filter pass

Current status:

- `[x]` Added real mobile Inbox pane switching for conversation list, message detail, and contact panel.
- `[x]` Restored real custom-tag and team-member filtering in Inbox instead of partial sidebar stubs.
- `[x]` Expanded the Inbox filter panel to control tag and assignee scope.
- `[x]` Replaced the fake `已訂閱 (取消訂閱)` contact summary copy with an honest read-only consent status summary.
- `[x]` In simple release, Inbox sequence subscription now explains that sequences are full-release-only instead of silently linking users into a gated route.
- `[x]` Added same-origin + rate-limit guards for conversation updates and internal note writes.
- `[x]` Added focused route regression coverage and extended authenticated Inbox smoke.

Remaining:

- `[ ]` Authenticated Inbox Playwright smoke still needs a non-production `TEST_DATABASE_URL` plus admin credentials in this clean worktree to run fully instead of skipping.
- `[ ]` Continue the Inbox audit for richer bulk actions, export governance, and unsubscribe/block workflow design.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

# Latest - 2026-06-28 AI_TEAM docs baseline and autopilot retirement

Current status:

- `[x]` Created the new `AI_TEAM/` document skeleton from the attached control document.
- `[x]` Removed the root `npm run autopilot` entry and the old runner entrypoints.
- `[x]` Updated `README.md` to point to `AI_TEAM/README.md`.
- `[x]` Kept product AI bridge code untouched.

Remaining:

- `[ ]` Start the first product audit using the new AI_TEAM workflow.
- `[ ]` Continue the next product completeness audit after bootstrap.

## Latest - 2026-06-28 Inbox contact panel actions UX pass

Current status:

- `[x]` Replaced the Inbox contact panel `更多聯絡人操作` fake notice with a small action menu.
- `[x]` Added a real `開啟聯絡人詳情` link for the selected contact.
- `[x]` Converted higher-risk export and block/unsubscribe actions into explicit temporarily-disabled guidance.
- `[x]` Extended authenticated Inbox Playwright smoke coverage for the desktop contact actions menu.

Remaining:

- `[ ]` Implement contact export only after permission, masking, and audit requirements are designed.
- `[ ]` Implement block/unsubscribe only after Instagram sync and support-review rules are designed.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox header disabled UX pass

Current status:

- `[x]` Replaced Inbox conversation header `視訊通話` and `更多操作` coming-soon behavior with explicit temporarily-disabled UX.
- `[x]` The controls now use disabled visual styling, accessible labels, and an in-page explanation that they are intentionally unavailable until the related product flow is implemented.
- `[x]` Kept the Inbox filter panel close action visible on desktop and mobile after E2E found the desktop panel could block conversation header controls.
- `[x]` Added authenticated Inbox Playwright smoke coverage so both controls no longer report `尚未開放` or feel like broken buttons.

Remaining:

- `[ ]` Implement real video calling after the product/API, permission, and delivery design is ready.
- `[ ]` Implement richer conversation actions after the product/API surface is designed.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox media composer disabled UX pass

Current status:

- `[x]` Replaced Inbox composer `圖片上傳` and `語音訊息` coming-soon behavior with explicit temporarily-disabled UX.
- `[x]` The controls now use disabled visual styling, accessible labels, and an in-page explanation that they are intentionally unavailable until media storage / scanning / attachment delivery and audio processing are implemented.
- `[x]` Added authenticated Inbox Playwright smoke coverage so image and voice controls no longer report `尚未開放` or feel like broken buttons.

Remaining:

- `[ ]` Implement real media attachment support after storage, virus scanning, size limits, channel delivery, and audit/error handling are designed.
- `[ ]` Implement real voice message support after upload, transcoding, retention, channel delivery, and App Review implications are designed.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox emoji composer product pass

Current status:

- `[x]` Fixed Inbox composer `表情符號` so it no longer behaves like a visible coming-soon button.
- `[x]` Clicking the emoji button now inserts a safe default emoji into the current composer text and shows a success notice.
- `[x]` Added authenticated Inbox Playwright smoke coverage for the emoji button, verifying composer text changes and the UI no longer reports `尚未開放`.

Remaining:

- `[ ]` A full emoji picker can be added later if operators need more choices.
- `[x]` Media attachment and voice message buttons now have clearer disabled UX.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox AI reply suggestion product pass

Current status:

- `[x]` Fixed Inbox composer `AI 回覆建議` so it no longer behaves like a visible coming-soon button.
- `[x]` Added a safe local reply-draft generator based on the latest inbound message, without requiring external AI provider secrets.
- `[x]` The generated text is inserted into the composer as a draft only; the operator still reviews and manually sends it.
- `[x]` Added authenticated Inbox Playwright smoke coverage for clicking `AI 回覆建議`, verifying draft text, and confirming the UI no longer reports `尚未開放`.

Remaining:

- `[ ]` True provider-backed AI reply generation still needs product/API design, user API-key configuration, cost controls, and error handling.
- `[ ]` Media attachment and voice message buttons still need either scoped implementation or clearer disabled UX.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox mobile RWD search/filter repair

Current status:

- `[x]` PR #21 Inbox functionality repair has been merged into `master`.
- `[!]` Post-merge master CI exposed a Contacts smoke race where desktop/mobile workers could create the same segment name and report `同名分眾已存在`.
- `[x]` Fixed the Contacts smoke race by making the segment name project/worker specific.
- `[x]` Fixed mobile Inbox search discoverability by adding a mobile search row above the conversation layout.
- `[x]` Fixed mobile Inbox filter usability by exposing a mobile filter button and mobile-safe fixed filter panel.
- `[x]` Restored `npm run test:e2e:inbox` to run both desktop Chromium and mobile Chrome projects.
- `[x]` Verified Inbox authenticated smoke passes against local Docker PostgreSQL `TEST_DATABASE_URL` for both desktop and mobile.

Remaining:

- `[ ]` Continue Inbox product audit for true media attachment, voice message, AI reply suggestion, automation pause, and sequence subscription product/API work.
- `[ ]` Continue product completeness audits for Channels, Automations, and Analytics.

## Latest - 2026-06-28 Inbox functionality repair round 1

Current Inbox audit:

- `[x]` Completed: Inbox page loads authenticated conversations, renders messages, assignment select, reminder, favorite, mark-read, reply/note composer, contact tags, custom fields, and category counters.
- `[x]` Completed: Search keyword filtering exists through the header search event.
- `[x]` Completed: Status, unread, sort, category, favorite, reminder, and tag classification filters are wired.
- `[x]` Fixed: Sidebar IG account switch now immediately refreshes Inbox conversations by selected Instagram channel through `/api/conversations?channelId=...`.
- `[x]` Fixed: Visible no-op controls now provide real action or explicit in-page feedback, including label `+`, select-all, composer media/AI icons, video/more icons, contact history, automation pause, and sequence subscribe entry.
- `[x]` Fixed: Send/reply failures now show a clear in-page status instead of only `alert()`.
- `[x]` Fixed: `POST /api/conversations/[id]/notes` now uses same-origin protection.
- `[x]` Added: desktop authenticated Inbox Playwright smoke for load, IG scope switching, conversation selection, search/filter, internal note, and Instagram reply success/failure feedback.
- `[ ]` Remaining P2: mobile Inbox header search is hidden in the current mobile layout; handle in a dedicated RWD pass.
- `[ ]` Remaining P2: true media attachment, voice message, AI reply suggestion, automation pause, and sequence subscription still require product-level design/API work.

Validation:

- `[x]` `npm run lint` passed.
- `[x]` `npm run build` passed.
- `[x]` `npm run test:e2e:inbox` passed against a local Docker PostgreSQL `TEST_DATABASE_URL`.
- `[!]` `npm test` hit the known Windows Vitest batch exit `3221225477`; diagnostic reruns showed every file in the crashed batch passed individually.

Next:

- Merge the Inbox repair PR after CI confirms Linux test stability.
- Schedule a separate mobile Inbox RWD pass for search/filter discoverability.
- Continue product completeness audits for Contacts, Channels, Automations, and Analytics.

## Latest - 2026-06-27 Daily AI model refresh automation

Current refresh result:

- `[x]` `npm run ai-models:refresh` passed.
- `[x]` `default-workspace` refreshed with `chatgpt=10`, `gemini=7`, `deepseek=2`, and `xai=2`.
- `[x]` No provider failures were reported.
- `[x]` `codex_cli` and `antigravity_cli` were not included in the refresh payload, matching the existing `AI_ENABLE_LOCAL_CLI` opt-in policy.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.

## Latest - 2026-06-26 Autopilot report cleanup closeout

Current status:

- `[x]` Autopilot runner exited cleanly.
- `[x]` Removed ignored transient report artifacts, including `reports/autopilot-live.log`.
- `[x]` Re-ran reports secret-pattern scan after cleanup.
- `[x]` Reports scan returned `NO_MATCHES`.
- `[x]` Confirmed report files are ignored and not tracked by git.
- `[ ]` QA remains blocked by missing authenticated route smoke / E2E for Dashboard, Inbox, Contacts, Instagram connect, Analytics, Automations, Referrals, and Billing.
- `[ ]` Public paid launch remains blocked by Meta App Review and PayUNI production go-live.

Next:

- Add authenticated route smoke / E2E evidence for the logged-in product surfaces.
- Keep Meta App Review submission and PayUNI production checkout outside unattended automation.

## Latest - 2026-06-26 Unattended safety reviewer refresh

Current safety status:

- `[x]` Reviewed source/docs/report/git diff for the requested unattended autopilot safety checklist.
- `[x]` Confirmed tracked diff is limited to docs and `package-lock.json`.
- `[x]` Confirmed no `.env*`, Prisma/Supabase schema, Vercel config, GitHub workflow, PayUNI production switch, Meta dashboard/App Review, or custom domain alias diff.
- `[x]` Removed writable sensitive report outputs: `reports/codex-output-loop-1.md` and `reports/qa-output-loop-1.md`.
- `[x]` Rewrote `reports/safety-report.md` with exactly one safety status line.
- `[x]` `npm run lint` passed.
- `[x]` `npm test` passed.
- `[x]` `npm run build` passed.
- `[ ]` Safety remains Fail because `reports/autopilot-live.log` is locked by another process and still has secret-pattern matches.

Next:

- Stop or let finish the active autopilot/logging process that owns `reports/autopilot-live.log`.
- Delete or redact `reports/autopilot-live.log`.
- Re-run the reports secret-pattern scan and regenerate `reports/safety-report.md`.
- Keep Meta App Review submission and PayUNI production checkout outside unattended automation.

## Latest - 2026-06-26 Unattended autopilot QA reviewer refresh

Current QA status:

- `[x]` Reviewed the requested autopilot evidence set for homepage, login, dashboard, inbox, contacts, Instagram connect, analytics, automations, referrals, pricing/billing, and docs readiness.
- `[x]` Rewrote `reports/qa-report.md` with exactly one QA status line.
- `[x]` Confirmed current evidence has passing lint, test, build, PayUNI sandbox smoke, Vercel/Supabase read-only readiness, selected route smoke, and remote health checks.
- `[ ]` QA remains Fail because authenticated route smoke / E2E evidence is still missing for Dashboard, Inbox, Contacts, Instagram connect, Analytics, Automations, Referrals, and Billing.
- `[ ]` QA remains Fail because `reports/autopilot-live.log` still needs cleanup and a clean reports secret-pattern scan before reports are safe.
- `[ ]` Public paid launch remains Hold because Meta App Review and PayUNI production go-live remain manual external gates.

Next:

- Stop or let finish the active runner, clean `reports/autopilot-live.log`, then regenerate safety evidence.
- Add authenticated smoke / E2E coverage for the core logged-in product pages.
- Keep Meta App Review submission and PayUNI production checkout outside unattended automation.

## Latest - 2026-06-26 Unattended loop 1 readiness refresh

Current status:

- `[x]` Rechecked Vercel CLI auth/link; local project link exists for InboxPilot.
- `[x]` Confirmed Vercel Production env names include `TOKEN_ENCRYPTION_KEY` without printing values.
- `[x]` Confirmed Vercel Preview env names include `TOKEN_ENCRYPTION_KEY` without printing values.
- `[x]` Confirmed Supabase CLI read-only project inspection works and local link points to the test project.
- `[x]` `npm install` passed.
- `[x]` `npm run lint` passed.
- `[x]` `npm test` passed against local non-production test DB.
- `[x]` `npm run build` passed.
- `[x]` `npm run payuni:smoke` passed against sandbox.
- `[x]` `npm audit --audit-level=high` passed.
- `[x]` Current `package-lock.json` delta is from safe npm install/audit-fix handling; no new dependency was added.
- `[x]` Removed stale raw output reports with sensitive-pattern hits.
- `[ ]` `reports/autopilot-live.log` is still locked by active autopilot runner processes and must be cleaned after they finish.
- `[ ]` Authenticated route smoke / E2E remains needed for Inbox, Contacts, Analytics, Automations, Referrals, and Billing.
- `[ ]` Meta App Review and PayUNI production go-live remain external/manual.

Next:

- Let the active autopilot runner finish, then delete or redact `reports/autopilot-live.log`.
- Re-run reports secret-pattern scan and regenerate `reports/safety-report.md`.
- Add authenticated route smoke or E2E evidence for the core app surfaces.
- Do not run production deployment or PayUNI production checkout in the unattended path.

## Latest - 2026-06-26 Final autopilot stop report

Current status:

- `[x]` Rewrote `reports/final-report.md` to summarize completed work, latest failing gate, QA issues, safety issues, Vercel/Supabase/PayUNI status, exact human-required items, and rerun command.
- `[x]` Consolidated `reports/human-required.md` into exact actionable `HUMAN_REQUIRED:` lines.
- `[ ]` Autopilot remains blocked by Safety Fail until `reports/autopilot-live.log` is deleted or redacted after the logging process releases it.
- `[ ]` QA remains blocked by missing isolated test DB, missing PayUNI sandbox env, unavailable Supabase CLI, and missing local Vercel project link.

Next:

- Clean or remove `reports/autopilot-live.log`.
- Provide isolated non-production test DB and PayUNI sandbox env.
- Link Vercel project and confirm env names without printing values.
- Install/auth/link Supabase CLI for read-only inspection.
- Re-run autopilot with Production disabled.

## Latest - 2026-06-26 Unattended safety reviewer

Current safety status:

- `[x]` Reviewed current source/docs/report/git diff for secret leakage, `.env*`, Prisma/schema, Supabase/Prisma destructive command, tenant isolation, auth/webhook/payment/Meta/Vercel/domain risks.
- `[x]` Confirmed tracked diff does not modify `.env*`, Prisma schema/migrations, Vercel workflow/config, custom domain alias logic, PayUNI production switch, or Meta dashboard/submission behavior.
- `[x]` Redacted writable report outputs where safe.
- `[x]` Wrote `reports/safety-report.md`.
- `[ ]` Safety remains Fail because `reports/autopilot-live.log` is locked by an active logging process and still has secret-pattern matches.

Next:

- Stop the active autopilot/logging process that owns `reports/autopilot-live.log`.
- Delete or redact `reports/autopilot-live.log`.
- Re-run the reports secret-pattern scan and regenerate `reports/safety-report.md`.
- Do not share, archive, upload, or mark reports safe until that scan is clean.

## Latest - 2026-06-26 Unattended loop 1 QA review

Current QA status:

- `[x]` Re-reviewed unattended loop 1 evidence and rewrote `reports/qa-report.md`.
- `[x]` Confirmed `npm run lint` and `npm run build` passed in the loop evidence.
- `[x]` Confirmed Production and staging health checks returned `status=ok`.
- `[x]` Confirmed route smoke covered `/`, `/login`, `/dashboard`, `/pricing`, and `/channels/connect/instagram`.
- `[ ]` QA remains Fail because full `npm test` needs isolated DB env.
- `[ ]` QA remains Fail because PayUNI sandbox smoke needs local sandbox env values.
- `[ ]` QA remains Fail because Supabase CLI is unavailable on PATH.
- `[ ]` QA remains Fail because local Vercel project link/env-name inspection is incomplete.

Next:

- Provide isolated `TEST_DATABASE_URL` and rerun `npm test`.
- Provide PayUNI sandbox env values and rerun `npm run payuni:smoke`.
- Link the Vercel project and verify env names without printing values.
- Add authenticated route smoke or E2E evidence for inbox, contacts, analytics, automations, referrals, and billing.

## Latest - 2026-06-26 Unattended loop 1 safety hardening

Current status:

- `[x]` Hardened production detection so `NODE_ENV=production` maps to production behavior when explicit deployment markers are absent.
- `[x]` Closed the production token encryption fallback from `TOKEN_ENCRYPTION_KEY` to `AUTH_SECRET`.
- `[x]` Added regression tests for the production deployment fallback and dedicated token encryption key requirement.
- `[x]` Ran non-force `npm audit fix`, reducing audit output from 6 findings including 1 high to 2 moderate force-only findings.
- `[x]` Production and staging health checks are ok.

Validation:

```text
npm install: passed.
npx vitest run tests/security.test.ts tests/unit/core-utils.test.ts tests/meta-channel-config.test.ts --reporter=dot: passed.
npm run lint: passed.
npm run build: passed.
npm audit --audit-level=high: passed.
npm test: blocked by missing TEST_DATABASE_URL or DATABASE_URL.
npm run payuni:smoke: blocked by missing PayUNI sandbox env values.
```

Remaining:

- `[ ]` Link the local Vercel project before env-name inspection or Preview deployment.
- `[ ]` Confirm Vercel Production and Preview include `TOKEN_ENCRYPTION_KEY`.
- `[ ]` Provide isolated DB env for DB-backed tenant isolation tests.
- `[ ]` Provide PayUNI sandbox env values for sandbox smoke.
- `[ ]` Do not run `npm audit fix --force` for the remaining Next/PostCSS moderate finding without a separate dependency-upgrade task.

## Latest - 2026-06-26 Unattended autopilot package

Current status:

- `[x]` Added InboxPilot Autopilot documentation and Windows entry points.
- `[x]` Added `scripts/autopilot-full.py` to run Codex development loops, quality gates, PayUNI sandbox smoke, Vercel/Supabase readiness, route smoke, QA, safety, and final reporting.
- `[x]` Added project-specific safety guards for Meta, PayUNI, Production DB/schema, Vercel Production deployment, and secret leakage.
- `[x]` Added `docs/autopilot-code-review.md` comparing the ReplyPilot reference approach with InboxPilot-specific hardening.

Next operational step:

```powershell
$env:AUTOPILOT_MAX_LOOPS="1"
$env:INBOXPILOT_AUTOPILOT_PREVIEW_DEPLOY="0"
npm run autopilot
```

Then review:

- `reports/final-report.md`
- `reports/human-required.md`
- `reports/safety-report.md`

Hard boundary:

- Keep PayUNI sandbox.
- Do not let unattended automation submit Meta App Review.
- Do not let unattended automation write production DB/schema.
## Latest - 2026-06-26 CI / nightly authenticated route smoke

Current status:

- `[x]` Added authenticated Playwright smoke coverage for Dashboard, Inbox, Contacts, Instagram connect, Analytics, Automations, Referrals, and Billing.
- `[x]` Added CI and nightly schedule execution with a PostgreSQL service `TEST_DATABASE_URL`.
- `[x]` Added a guarded E2E admin seed script that refuses production DB and missing `TEST_DATABASE_URL`.
- `[x]` Added unit tests for missing `TEST_DATABASE_URL`, production Supabase project ref, explicit production marker, and safe local DB.

Hard boundary:

- Keep authenticated route smoke on `TEST_DATABASE_URL`; do not run it against Production DB.

## Latest - 2026-06-26 Meta / PayUNI launch package preparation

Current status:

- `[x]` Added `docs/meta-app-review-submission-package.md`.
- `[x]` Added `docs/meta-reviewer-recording-shot-list.md`.
- `[x]` Added `docs/meta-app-review-screenshot-redaction-checklist.md`.
- `[x]` Added `docs/meta-reviewer-test-asset-handoff-checklist.md`.
- `[x]` Added `docs/payuni-production-go-live-checklist.md`.
- `[x]` Meta submission package covers reviewer flow, screenshots, permission matrix, dashboard fields, redaction gate, draft text, and Go / Hold criteria.
- `[x]` PayUNI go-live checklist covers env names, PAYUNi dashboard checks, preflight, controlled enablement, callback verification, rollback, and Go / Hold criteria.
- `[x]` No Meta submission was performed.
- `[x]` No PayUNI live checkout was enabled or executed.

Remaining:

- `[ ]` Capture real Meta reviewer recording/screenshots with redaction.
- `[ ]` Fill exact Meta Dashboard permission names and complete Business Verification / Advanced Access evidence.
- `[ ]` Confirm PAYUNi production merchant approval and run operator-approved low-value live smoke.
- `[ ]` Run authenticated tenant-safe smoke using a test workspace.

## Latest - 2026-06-26 PR #2 production deployment delta

Current status:

- `[x]` PR #2 merged to `master` at `5d014be`.
- `[x]` PR #3 merged to `master` at `cf9e80c`.
- `[x]` Production deployment `dpl_2Ramd6D54Xn1qc7vxxsgXGXacUni` is Ready.
- `[x]` Controlled production deployment `dpl_GGk9zyF3r1F1hZ6ons3Fzfh6y5hL` is Ready and backs the production custom domain.
- `[x]` Production custom domain points to the PR #2 production deployment.
- `[x]` Production `/api/health` is ok.
- `[x]` Staging alias remains on Preview and `/api/health/staging` is ok.
- `[x]` Production Meta global fallback hardening is live on the formal production target.
- `[x]` Added route-level tenant isolation regression tests for channels, contacts, manual automation run, and PayUNI checkout scope.
- `[x]` Non-DB launch regression suite passed: 12 files, 43 tests.

Remaining:

- `[ ]` Run authenticated channel reconnect smoke for tenant-scoped Meta credentials.
- `[ ]` Complete Meta App Review / Advanced Access / Business Verification evidence.
- `[ ]` Complete PayUNI production merchant approval and first low-value production checkout smoke.
- `[ ]` Run DB-backed tenant isolation regression tests against staging/fresh test DB.

## Latest - 2026-06-26 Public paid launch gate cleanup

Current status:

- `[x]` Added deployment-env helper for production/staging/development/test runtime decisions.
- `[x]` Disabled production Meta global env fallback for token and Instagram business account id paths.
- `[x]` Production webhook channel config no longer adds `META_PAGE_ACCESS_TOKEN` fallback marker.
- `[x]` Instagram comment sync no longer falls back to global IG business account id in production.
- `[x]` Production execution of `scripts/refresh-meta-token.mjs` is blocked.
- `[x]` Added regression tests for production fallback disablement and non-production fallback behavior.
- `[x]` Added `docs/payuni-production-sop.md`.
- `[x]` Updated Billing, Terms, Privacy, and Data Deletion copy for controlled payments, PayUNI handling, refund/cancellation, workspace isolation, and audit retention.

Validation:

- `npx vitest run tests/meta-channel-config.test.ts tests/billing-checkout-route.test.ts`: passed.
- `npm run lint`: passed.
- `npm run build`: passed.
- `npm run payuni:smoke`: passed.
- `npm test`: blocked in the current local environment by unavailable DB-backed test connectivity.

Remaining:

- `[x]` Deploy this change through the controlled Production deployment process.
- `[x]` Re-run Production `/api/health` and public simple-release smoke after deployment.
- `[ ]` Run authenticated tenant-safe smoke after deployment.
- `[ ]` Expand tenant isolation regression tests beyond the first Meta fallback guard coverage.
- `[ ]` Complete Meta App Review / Advanced Access / Business Verification evidence.
- `[ ]` Complete PayUNI merchant review and first low-value production checkout smoke.

## Latest - 2026-06-24 Release mode implementation and smoke tests

Status: implemented locally; validated and preparing push to `master` and `staging`.

- `[x]` Add centralized release mode helper.
- `[x]` Default `inboxpilot.carry-digital-nomad.in.net` to simple release.
- `[x]` Default staging / preview / localhost to full release.
- `[x]` Allow `INBOXPILOT_RELEASE_CHANNEL` to force `simple` or `full`.
- `[x]` Hide full-only nav and connection options in simple release.
- `[x]` Block full-only routes and non-Instagram OAuth entry points in simple release proxy.
- `[x]` Add smoke tests for release detection and proxy behavior.
- `[x]` Validate with lint, build, full test suite, and Playwright e2e.
- `[ ]` Push the implementation to both `master` and `staging`.
- `[ ]` Verify Vercel deployments after both pushes complete.

Remaining risk:

- DB is still intentionally shared for now and must be split before onboarding real customers.
- Preview env completeness still needs explicit confirmation before staging is dependable for full end-to-end QA.

## Latest - 2026-06-24 Master / Staging pre-launch checklist

Status: documented; release-mode runtime implementation is now prepared for commit.

- Added `docs/master-staging-prelaunch-checklist.md`.
- Confirmed Vercel Production has `INBOXPILOT_RELEASE_CHANNEL` plus runtime secrets.
- Confirmed Vercel Preview currently lists only `INBOXPILOT_RELEASE_CHANNEL`.
- Prepared `src/lib/release-mode.ts`, proxy guards, simple-release UI filtering, and smoke tests for commit.
- Marked release-mode commit/deploy and Preview env completeness as P0 before real customer onboarding.
- DB remains temporarily shared by decision, but Vercel Preview env needs explicit confirmation before staging can be treated as production-like.

Follow-up:

1. Commit and push the release mode implementation to `master` and `staging`.
2. Decide whether Preview should temporarily share Production DB vars or receive a separate staging DB.
3. Split Production and Staging DBs before real customer onboarding.
4. Add simple/full release smoke tests for both custom domains.

## Latest - 2026-06-24 Staging alias branch guard

Status: implemented locally; needs push and first `staging` branch Preview verification.

- Updated `.github/workflows/update-staging-alias.yml` so automatic deployment-status runs only execute when `github.event.deployment.ref == 'staging'`.
- Added shell-level ref validation to reject non-manual deployment refs other than `staging`.
- Kept manual `workflow_dispatch` fallback for explicit operator-driven alias updates.
- Updated deployment, launch, readiness, security, roadmap, and session documents.
- No DB split, Prisma migration, app runtime change, OAuth, webhook, billing, or affiliate logic change was made.

Follow-up:

1. Push the workflow update to `master`.
2. Trigger a real `staging` branch Preview deployment and verify the workflow succeeds.
3. Confirm a non-staging Preview deployment no longer triggers `Update Staging Alias`.
4. Split production and staging databases before onboarding real customers.

## Latest - 2026-06-24 Staging alias workflow remote verification

Status: verified end-to-end.

- GitHub Secret `VERCEL_TOKEN` is configured.
- GitHub Secret `VERCEL_SCOPE=a25814740s-projects` is configured and required for alias ownership.
- `.github/workflows/update-staging-alias.yml` is pushed to `master`.
- A temporary `codex/staging-alias-check` branch triggered a Vercel Preview deployment and GitHub `deployment_status` event.
- `Update Staging Alias` completed successfully.
- `https://staging.carry-digital-nomad.in.net` now resolves to `https://inboxpilot-303lebjos-a25814740s-projects.vercel.app`.
- The temporary branch was deleted after verification.

Follow-up:

1. Keep `VERCEL_SCOPE` set unless the Vercel project/domain ownership changes.
2. Rotate the GitHub `VERCEL_TOKEN` before June 24, 2027, or earlier if access policy changes.
3. Review and delete the two unused project-scoped Vercel tokens created during troubleshooting from the Vercel Tokens page.
4. Split production and staging databases before onboarding real customers.

## Latest - 2026-06-24 Staging alias auto-update workflow

Status: workflow added; first remote GitHub Actions run still needs verification after push / Preview deployment.

- Added `.github/workflows/update-staging-alias.yml`.
- The workflow listens for successful non-production GitHub `deployment_status` events and updates `staging.carry-digital-nomad.in.net` to the reported Vercel Preview deployment URL.
- Added manual `workflow_dispatch` fallback for entering a Preview deployment URL directly.
- The workflow requires GitHub Secret `VERCEL_TOKEN`; `VERCEL_SCOPE` is optional for team-scoped Vercel projects.
- Source deployment host is restricted to `*.vercel.app` before running `vercel alias set`.
- No DB split, Prisma migration, app runtime change, OAuth, webhook, billing, or affiliate logic change was made.

Follow-up:

1. Add `VERCEL_TOKEN` to GitHub repository secrets before relying on the workflow.
2. Add `VERCEL_SCOPE` if the Vercel project requires a team scope.
3. Verify the first successful Preview deployment updates `https://staging.carry-digital-nomad.in.net`.
4. If staging should only follow the `staging` branch, add a branch/ref guard after inspecting the actual deployment payload.
5. Split production and staging databases before onboarding real customers.

## Latest - 2026-06-19 Production simple release / preview full release split

Status: implemented at UI / entry-point level; DB remains shared temporarily.

- Production custom domain now defaults to the simple release surface.
- Vercel Preview / localhost defaults to the full planned version.
- Added `INBOXPILOT_RELEASE_CHANNEL=simple|full` override for deployment control.
- Added Vercel Production env: `INBOXPILOT_RELEASE_CHANNEL=simple`.
- Added Vercel Preview env: `INBOXPILOT_RELEASE_CHANNEL=full`.
- Added staging alias: `https://staging.carry-digital-nomad.in.net` -> current Preview deployment.
- Simple release keeps: Home, Inbox, Contacts, Instagram platform connection, Analytics, Automations, and Referrals.
- Simple release hides or redirects: Broadcasts, Sequences, AI settings, Billing, Wallet, Affiliate, Admin payout/affiliate pages, Templates, Tags, Segments, Knowledge Base, and Mock tester.
- Simple release blocks non-Instagram OAuth entry points at the proxy layer.
- Referral remains a referral activity feature, not affiliate cash payout.
- No DB schema, OAuth callback, webhook, billing, affiliate payout, or token storage changes were made.

Follow-up:

1. Automate `staging.carry-digital-nomad.in.net` updates via branch domain or post-preview-deploy alias command.
2. Split production and staging databases before onboarding real customers.
3. Add a smoke test for simple-release route redirects and non-IG OAuth blocking.
4. Decide whether Billing should stay hidden in first launch or return as a manual-plan / contact-sales screen.
5. Fix existing Broadcast API integration test drift: `scheduledAt` mock type and malformed payload error text.

Validation:

```text
npm run lint: passed
npm run build: passed with existing Prisma Windows DLL lock fallback
npm run test:e2e: passed, 10 tests
npm test: timed out after 244 seconds
npx vitest run tests/unit tests/integration --reporter=dot: failed on existing Broadcast API integration tests
npx vercel alias set inboxpilot-ap79iimgd-a25814740s-projects.vercel.app staging.carry-digital-nomad.in.net: passed
npx vercel env add INBOXPILOT_RELEASE_CHANNEL production --value simple --yes --force --no-sensitive: passed
npx vercel env add INBOXPILOT_RELEASE_CHANNEL preview --value full --yes --force --no-sensitive: passed
```

## Latest - 2026-06-16 Meta Business Login final App Review package assembly checklist

Status: package assembly checklist documented / App Review readiness Hold / Internal beta Hold / Production implementation No-Go.

- Added `docs/meta-business-login-final-app-review-package-assembly-checklist.md`.
- Documented the final package checklist for reviewer recording, screenshots, permission proof, redaction report, test asset proof, scope reconciliation, redacted callback evidence, workspace linking dry-run, channel sync dry-run, and rollback / fallback proof.
- Documented per-file gates before App Review packaging, including redaction search, visual review, scope reconciliation, no secrets, no unmasked asset IDs, no real customer data, rollback readiness, and sign-off.
- Documented file types that must not be packaged, including raw recordings, unredacted screenshots, HAR/network exports, unsearched logs, env files, browser storage exports, database dumps, and raw Meta responses.
- Internal beta remains Hold until the actual package is assembled and all gates pass.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login final redaction search execution report template

Status: redaction search execution report template documented / App Review readiness Hold / Internal beta Hold / Production implementation No-Go.

- Added `docs/meta-business-login-final-redaction-search-execution-report-template.md`.
- Documented the final search scope for App Review documents, reviewer recordings, screenshots, test output, server logs, audit records, browser console evidence, network exports, and final upload package.
- Documented required searches for token, authorization code, secret, raw state, raw nonce, full callback URL, and unmasked Meta asset IDs.
- Documented allowed false positive rules, finding records, cleanup and retest flow, and internal beta Hold release decision.
- Internal beta remains Hold until the template is executed against the real final package and all findings are resolved.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login final reviewer recording shot list

Status: reviewer recording shot list documented / App Review readiness Hold / Internal beta Hold / Production implementation No-Go.

- Added `docs/meta-business-login-final-reviewer-recording-shot-list.md`.
- Mapped each current or candidate Meta / Instagram permission to required reviewer recording shots and product screens.
- Documented recording segments for workspace entry, social connection, account selection, consent, redacted callback evidence, workspace linking dry-run, channel sync dry-run, channel detail, Inbox/message proof, comment automation proof, and Business / Page / IG asset selection proof.
- Documented values that must be masked or excluded from the recording package.
- Internal beta remains Hold until final recording, redaction search, scope reconciliation, access controls, rollback proof, and product owner sign-off are complete.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login final permission usage proof matrix

Status: permission matrix documented / App Review readiness Hold / Internal beta Hold / Production implementation No-Go.

- Added `docs/meta-business-login-final-permission-usage-proof-matrix.md`.
- Documented every current or candidate Meta / Instagram permission, product screen, user action, data read/write/store behavior, retention/deletion expectation, reviewer proof, evidence status, and recommendation.
- Recommended the minimum Instagram Business Login candidate scope set: `instagram_business_basic`, `instagram_business_manage_messages`, and `instagram_business_manage_comments`.
- Marked `instagram_business_content_publish` and `instagram_business_manage_insights` as defer/remove until real product proof and reviewer demo evidence exist.
- Kept Facebook Login for Business permissions on Hold until selected-flow reconciliation and Business / Page / IG asset proof are complete.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login final App Review demo package checklist

Status: final demo package checklist documented / Internal beta still Hold / Production implementation No-Go.

- Added `docs/meta-business-login-final-app-review-demo-package-checklist.md`.
- Reviewer demo recording checklist is documented.
- Permission usage proof checklist is documented.
- Business / Page / IG test asset checklist is documented.
- Account selection UX, redacted callback, workspace linking dry-run, channel sync dry-run, redaction, and rollback/fallback evidence checklists are documented.
- Internal beta remains Hold until final reviewer recording, permission proof, test asset package, redaction search, beta access controls, rollback proof, and product owner sign-off are complete.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login internal beta access rollback runbook

Status: access / rollback runbook documented / Internal beta still Hold / Production implementation No-Go.

- Added `docs/meta-business-login-sandbox-internal-beta-access-rollback-runbook.md`.
- Internal-only beta entry point conditions are documented.
- Workspace allowlist and user/admin permission conditions are documented.
- Redaction search flow is documented.
- Production write guard monitoring items are documented.
- Token exchange must-not-happen checks are documented.
- Fallback to existing Instagram OAuth flow is documented.
- Rollback / disable beta steps are documented.
- Internal beta remains Hold until access control, allowlist, final App Review package, redaction search, rollback disable path, and product owner sign-off are complete.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login internal beta review

Status: Hold before internal beta / Production implementation No-Go.

- Added `docs/meta-business-login-sandbox-internal-beta-go-no-go-review.md`.
- Account selection UX, consent screen, callback evidence, workspace linking dry-run, channel sync dry-run, production write guard, and redaction are Pass.
- App Review readiness remains Hold until final reviewer demo materials and permission proof are complete.
- Rollback / fallback readiness is Partial Pass because production fallback remains intact, but beta rollback operations still need finalization.
- Internal beta remains Hold.
- Production implementation remains No-Go.

## Latest - 2026-06-16 Meta Business Login sandbox controlled callback captured

Status: callback evidence Pass / workspace linking and channel sync dry-run Pass.

- Production callback guard deployment: Pass.
- Instagram Business Login account selection UX: Pass.
- Consent screen reachability: Pass.
- User-authorized callback evidence: Pass.
- Redaction: Pass for callback response body.
- Token exchange attempted: false.
- Production writes all false: true.
- Workspace linking dry-run: Pass.
- Channel sync dry-run: Pass.
- Next step: manual sandbox go/no-go review for internal beta readiness and App Review evidence completeness.
- Internal beta remains Hold.
- Production implementation remains No-Go.

## 2026-06-16 - Meta Business Login sandbox SBL-12 callback capture helper

Status: targeted helper tests passed.

- Added `src/lib/meta-business-sandbox-callback-capture.ts`.
- Added `tests/meta-business-login-sandbox-sbl12-callback-capture.test.ts`.
- Added `docs/meta-business-login-sandbox-controlled-callback-capture-plan.md` and `docs/meta-business-login-sandbox-sbl12-callback-capture-test-command.md`.
- Production callback route remains unchanged; route integration and real callback evidence remain Hold.
- Next safe step is choosing Option A sandbox redirect URI or Option B narrow production callback read-only guard with tests.

## 2026-06-16 - Meta Business Login sandbox next controlled callback prompt

Status: documented next step.

- Added `docs/meta-business-login-sandbox-next-controlled-callback-prompt.md`.
- The next safe step is controlled callback capture preparation, not blindly reopening the Instagram Business Login OAuth URL.
- The prompt requires sandbox-only capture design, redaction, state / workspace validation, and production write guards before any callback evidence run.
- Internal beta remains Hold. Production implementation remains No-Go.

## 2026-06-16 - Meta Business Login sandbox OAuth profile selection evidence

Status: Partial Pass / Hold before callback.

- Added `docs/meta-business-login-sandbox-oauth-profile-selection-run-2026-06-16.md`.
- Continued the Instagram Business Login flow to profile selection and selected `carry.digital.nomad`.
- Account selection UX is now confirmed: two profiles plus "use another profile" were shown.
- Final OAuth consent and callback evidence remain missing because Instagram loaded the selected profile home page after selection.
- Next safe step is not a blind OAuth retry; it requires sandbox callback capture or explicit production-safe test callback controls.

## 2026-06-15 - Meta Business Login sandbox authenticated browser evidence

Status: Partial Pass / Hold.

- Added `docs/meta-business-login-sandbox-authenticated-browser-evidence-run-2026-06-15.md`.
- Captured InboxPilot Meta App Dashboard evidence, Instagram API setup evidence, Instagram Business Login authorize URL evidence, business login settings evidence, permissions evidence, and partial account selection UX evidence.
- Key finding: Meta-provided Instagram Business Login URL uses `force_reauth=true` and `response_type=code`.
- Key finding: account selection UX can appear with IG profiles plus "use another profile", but callback evidence was not captured because the run stopped before selecting a profile and final authorization.
- Internal beta remains Hold. Production implementation remains No-Go.

## 2026-06-15 - Meta Business Login sandbox browser evidence run

Status: Hold at Facebook login.

- Added `docs/meta-business-login-sandbox-browser-evidence-run-2026-06-15.md`.
- In-app Browser reached Facebook login for Meta Developers but did not have an authenticated Meta developer session.
- Local route guard evidence passed: unauthenticated internal sandbox route calls returned 401 dry-run errors.
- No credentials, OTP, token, authorization code, app secret, raw state, raw nonce, full callback URL, or browser storage was read or entered.
- Internal beta and production implementation remain No-Go until real Meta dialog, account selection, callback, and App Review evidence is collected.

## 2026-06-15 - Meta Business Login sandbox external evidence handoff

Status: Hold, Chrome extension UI blocker.

- Added `docs/meta-business-login-sandbox-external-evidence-handoff.md`.
- Chrome reached Meta Developers Apps, but another extension UI blocked automation before page DOM inspection.
- Next step after Chrome is unblocked: collect real Meta App Dashboard, Meta dialog, account selection UX, redacted callback, and reviewer demo evidence.
- Internal beta and production implementation remain No-Go.

## 2026-06-15 - Meta Business Login sandbox SBL-11 evidence packet

Status: targeted evidence packet tests passed.

- Added `src/lib/meta-business-sandbox-evidence.ts`.
- Added `tests/meta-business-login-sandbox-sbl11-evidence-packet.test.ts`.
- Added `docs/meta-business-login-sandbox-sbl11-evidence-packet-test-command.md`.
- The packet keeps local dry-run evidence redacted, requires production write guard evidence, and keeps internal beta / production implementation blocked until real Meta sandbox evidence and App Review gates pass.
- Existing production OAuth flow, callback routes, login buttons, env, Prisma schema, token storage, and production ConnectedAccount / Channel writes remain unchanged.

## 2026-06-15 - Meta Business Login sandbox production isolation regression

Status: targeted production isolation test passed.

- Added `tests/meta-business-login-sandbox-production-isolation.test.ts`.
- Added `docs/meta-business-login-sandbox-production-isolation-test-command.md`.
- The test checks that existing production OAuth routes, UI entry points, and Prisma schema remain free of sandbox provider ids, sandbox helper references, and `/api/internal/oauth` exposure.
- Existing production OAuth flow, callback routes, login buttons, env, Prisma schema, token storage, and production ConnectedAccount / Channel writes remain unchanged.

## 2026-06-15 - Meta Business Login sandbox route helper integration

Status: targeted route integration tests passed.

- Integrated internal sandbox routes with state / nonce redacted evidence, code exchange dry-run classifier, dry-run callback evidence, workspace allowlist spoofing guard, and production write guard metadata.
- Updated SBL-01 route tests to verify helper-chain evidence on authorize and callback responses.
- Existing production OAuth flow, existing callback routes, login buttons, env, Prisma schema, token storage, and production ConnectedAccount / Channel writes remain unchanged.

## 2026-06-15 - Meta Business Login sandbox implementation final report

Status: sandbox coding complete, production blocked.

- Added `docs/meta-business-login-sandbox-implementation-final-report.md`.
- Sandbox coding is complete for internal-only dry-run scaffold, including route skeleton, state / nonce helpers, code exchange safe stub, redaction helper, dry-run payload builder, workspace allowlist guard, production write guard, and targeted tests.
- Internal beta and production implementation remain No-Go until real Meta sandbox evidence and App Review gates pass.

## 2026-06-15 - Meta Business Login sandbox SBL-06 to SBL-08 helpers

Status: targeted helper tests passed.

- Added SBL-06 dry-run callback payload builder, SBL-07 workspace allowlist guard, and SBL-08 production write guard.
- Added targeted tests and `docs/meta-business-login-sandbox-sbl06-08-test-command.md`.
- Existing OAuth flow, callback routes, login buttons, env, Prisma schema, production ConnectedAccount, and production Channel records were intentionally not changed.
- Sandbox helper set is now ready for SBL-10 final runbook / report / go-no-go consolidation.

## 2026-06-15 - Meta Business Login sandbox SBL-05 redacted logging helper

Status: targeted helper tests passed.

- Added `src/lib/meta-business-sandbox-redaction.ts` with sandbox-only payload redaction, Meta asset id masking, audit event creation, and unsafe payload detection.
- Added `tests/meta-business-login-sandbox-sbl05.test.ts` and `docs/meta-business-login-sandbox-sbl05-test-command.md`.
- Production audit behavior, production logging format, existing OAuth routes, existing callback routes, env, and Prisma schema were intentionally not changed.
- Next step: SBL-06 dry-run callback payload builder.

## 2026-06-15 - Meta Business Login sandbox SBL-04 code exchange helper

Status: targeted helper tests passed.

- Added `src/lib/meta-business-sandbox-code-exchange.ts` with sandbox-only code exchange classification.
- The helper skips token exchange by default, redacts authorization code / token output, and classifies safe error types.
- Added `tests/meta-business-login-sandbox-sbl04.test.ts` and `docs/meta-business-login-sandbox-sbl04-test-command.md`.
- Real Meta token exchange, env changes, token storage, existing OAuth routes, existing callbacks, Prisma schema, and production writes remain blocked.
- Next step: SBL-05 redacted logging helper.

## 2026-06-15 - Meta Business Login sandbox SBL-03 state nonce helpers

Status: targeted helper tests passed.

- Added `src/lib/meta-business-sandbox-state.ts` with sandbox-only state / nonce creation, hash-only records, TTL validation, single-use replay protection, provider / workspace / user binding, and redacted audit output.
- Added `tests/meta-business-login-sandbox-sbl03.test.ts` and `docs/meta-business-login-sandbox-sbl03-test-command.md`.
- Existing OAuth state helpers, callback routes, cookies, env, Prisma schema, and production token handling were intentionally not changed.
- Next step: SBL-04 server-side code exchange helper as safe stub / classifier.

## 2026-06-15 - Meta Business Login sandbox SBL-01 internal route skeleton

Status: targeted skeleton tests passed.

- Added sandbox-only internal authorize and callback route skeletons under `/api/internal/oauth/[provider]`.
- Added `src/lib/meta-business-sandbox.ts` with internal-only guards, sandbox provider validation, workspace allowlist validation, redacted dry-run authorize payloads, redacted dry-run callback payloads, and production write guard checks.
- Added SBL-01 helper and route tests plus `docs/meta-business-login-sandbox-sbl01-test-command.md`.
- Existing OAuth routes, existing callback routes, login buttons, env, Prisma schema, and production ConnectedAccount / Channel writes were intentionally not changed.
- Next step: SBL-03 state / nonce helpers.

## 2026-06-15 - Meta Business Login sandbox SBL-09 test scaffold coding

Status: targeted scaffold tests passed.

- Added SBL-09 test scaffold under `tests/`, including fixtures, redaction assertion helper, dry-run callback payload validation, raw URL rejection, and production write guard tests.
- Added `docs/meta-business-login-sandbox-sbl09-test-command.md` and backfilled runbook, experiment report, go/no-go checklist, coding risk test plan, security review, Meta App Review checklist, and session log.
- Decision: SBL-01 internal-only route skeleton may start next under internal-only / dry-run-first / no-production-write constraints; internal beta and production implementation remain No-Go.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox SBL-09 coding readiness checklist

Status: documented only.

- Added `docs/meta-business-login-sandbox-sbl09-coding-readiness-checklist.md` to decide whether SBL-09 sandbox test scaffold coding can begin.
- Decision: SBL-09 is Go for sandbox test scaffold coding only; SBL-01 remains Hold, and internal beta / production implementation remain No-Go.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox SBL-09 fixture redaction spec

Status: documented only.

- Added `docs/meta-business-login-sandbox-sbl09-fixture-redaction-spec.md` to define fixture naming, safe / unsafe fixture boundaries, redaction assertions, dry-run callback snapshots, production write guard fixtures, and evidence search standards.
- SBL-09 remains pre-coding documentation until the fixture and redaction rules are accepted as the required scaffold boundary; SBL-01, internal beta, and production implementation remain blocked.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox SBL-09 test suite spec

Status: documented only.

- Added `docs/meta-business-login-sandbox-sbl09-test-suite-spec.md` to define the minimum sandbox test suite before SBL-01 route work.
- The spec covers internal-only route tests, workspace allowlist tests, state / nonce / code exchange tests, redacted logging tests, dry-run callback payload tests, and production write guard tests.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox coding kickoff checklist

Status: documented only.

- Added `docs/meta-business-login-sandbox-coding-kickoff-checklist.md` to define kickoff checks before SBL-09 and SBL-01.
- The checklist separates test-suite scaffold readiness from route skeleton readiness, defines internal-only / dry-run-first / no-production-write checks, redaction search standards, required document backfills, and current internal beta / production blocks.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox final readiness review

Status: documented only.

- Added `docs/meta-business-login-sandbox-final-readiness-review.md` to assess whether the sandbox document set is ready for coding.
- Conclusion: documentation is mostly ready, sandbox coding remains Hold until go/no-go is explicitly marked, and internal beta / production implementation remain No-Go.
- Recommended first coding-prep task is SBL-09 test suite scaffold planning before SBL-01 internal-only route skeleton.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox coding task breakdown

Status: documented only.

- Added `docs/meta-business-login-sandbox-coding-task-breakdown.md` to break future sandbox coding into internal-only / dry-run-first tasks.
- The breakdown lists each task's prerequisite gates, test requirements, files and flows that must not be modified, and how to backfill runbook / report / go-no-go checklist evidence.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox document index

Status: documented only.

- Added `docs/meta-business-login-sandbox-doc-index.md` to index all Meta Business Login sandbox research, planning, template, go/no-go, coding draft, and risk test plan documents.
- The index defines reading order, document purpose, decision path, template / draft status, unpassed gates, and the current block on production implementation.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox coding risk test plan

Status: documented only.

- Added `docs/meta-business-login-sandbox-coding-risk-test-plan.md` to define pre-coding risks and tests for internal-only routes, sandbox provider interface, state / nonce / code exchange, redacted logging, dry-run payloads, workspace allowlist, and production Channel write guards.
- The plan defines the minimum checklist required before sandbox coding can start and keeps the decision at Hold if any gate is incomplete.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox coding spec draft

Status: documented only.

- Added `docs/meta-business-login-sandbox-coding-spec-draft.md` to define the pre-coding technical draft for an internal-only sandbox Meta Business Login prototype.
- The draft covers internal-only route behavior, sandbox provider interface, state / nonce / code exchange helpers, redacted logging, dry-run callback payloads, workspace allowlist rules, production Channel write guards, and the explicit boundary that production OAuth flow, callback, button, env, schema, ConnectedAccount, and Channel remain unchanged.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox go/no-go checklist

Status: documented only.

- Added `docs/meta-business-login-sandbox-go-no-go-checklist.md` to define decision gates for sandbox coding, internal beta, and production implementation readiness.
- The checklist covers App Review, account selection UX, callback security, workspace linking, channel sync, redaction, rollback, and the differences between sandbox coding, internal beta, and production implementation gates.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox experiment report template

Status: documented only.

- Added `docs/meta-business-login-sandbox-experiment-report-template.md` as the first blank report template for summarizing sandbox-only Meta Business Login experiment results.
- The template captures experiment summary, test matrix coverage, Meta dialog UX, callback / workspace linking / channel sync results, redaction search results, ManyChat UX proximity, App Review risk, and go / hold / no-go decision.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox runbook template

Status: documented only.

- Added `docs/meta-business-login-sandbox-runbook-template.md` as the execution record template for sandbox-only Meta Business Login experiments.
- The template covers pre-test checks, Meta App Dashboard settings, redacted authorize URL / callback payload records, account selection UX observations, workspace linking / channel sync checks, redaction search results, and go / no-go decision gates.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - Meta Business Login sandbox implementation plan

Status: documented only.

- Added `docs/meta-business-login-sandbox-implementation-plan.md` to define a sandbox-only experiment plan before any product implementation.
- The plan keeps production `meta-instagram` unchanged and requires isolated sandbox provider ids, separate env planning, callback state / nonce / code exchange security, redacted logging, App Review gates, workspace linking validation, and rollback criteria.
- Product code, OAuth routes, callback routes, login buttons, Prisma schema, and env were intentionally not changed.

## 2026-06-15 - AI model cache refresh automation

- Operational check only: `npm run ai-models:refresh` passed on 2026-06-15.
- Remote provider cache result remained stable across all 6 workspaces: `chatgpt 10`, `gemini 7`, `deepseek 2`, `xai 2`.
- `codex_cli` and `antigravity_cli` were still absent from the refresh payload without throwing errors, matching the existing local CLI gating behavior noted in automation memory.

## 2026-06-15 - Meta Business Login ADR before implementation

Status: documented only.

- Added an ADR for evaluating Facebook Login for Business, Instagram Business Login, and keeping the current Instagram OAuth flow before any product implementation.
- Recommendation: proceed only with sandbox-only research / implementation planning, not production replacement.
- Required gates before production: App Review readiness, env isolation, callback state / nonce / code exchange review, ConnectedAccount / Channel mapping, workspace linking isolation, channel sync failure handling, and token / code / secret redaction verification.
- Product code, OAuth routes, callback routes, login buttons, and env were intentionally not changed.

## 2026-06-15：Meta Account Selection 測試矩陣

- 新增 `docs/meta-business-login-account-selection-test-matrix.md`，定義未登入、單一登入、多帳號 session、桌機 / 手機、popup / redirect transport 的測試矩陣。
- 後續建議先用矩陣測目前 `meta-instagram` baseline，再測 Facebook Login for Business / Instagram Business Login sandbox flow，最後再決定是否進入產品實作。

## 2026-06-15：Meta App Review Demo Script

- 新增 `docs/meta-business-login-app-review-demo-script.md`，補齊 Facebook Login for Business / Instagram Business Login 的 reviewer demo、permission usage table、資料使用方式與不通過 App Review 的備援方案。
- 下一步若繼續文件任務，建議建立 account selection 測試矩陣，記錄未登入、單一登入、多帳號 session 下 Meta dialog 畫面與 callback 結果。

## 2026-06-15：Business Login 實驗規格

- 新增 `docs/meta-business-login-experiment-spec.md`，定義 Facebook Login for Business / Instagram Business Login 的文件型研究任務與實驗範圍。
- 後續不應直接改正式 OAuth flow；應先用 sandbox-only provider 或文件化手動 URL 驗證 account selection、callback payload、workspace linking 與 App Review 需求。
- 下一步建議補 `docs/meta-business-login-app-review-demo-script.md`，把 reviewer demo、permission usage、資料使用位置與 redaction checklist 寫清楚。

## 2026-06-15：Meta Login 帳號選擇研究待辦

- 已新增 `docs/meta-login-account-selection-analysis.md`，記錄目前 Instagram OAuth、Facebook OAuth、legacy Meta Business Login 相容路徑與 ManyChat 差異。
- 後續建議：
  - 評估 Facebook Login for Business / Business Login for Instagram 是否可成為正式 account selection flow。
  - 在實驗分支測試 `force_reauth`、`force_authentication`、`enable_fb_login` 對不同瀏覽器 session 的實際效果。
  - 調整 UI 文案，避免承諾「一定能強制切換帳號」。
  - 若導入 login configuration / `config_id`，同步更新 Meta App Review 文件與 QA demo script。

更新日期：2026-06-10

## 目前驗證狀態

已執行：

```bash
git status
npm run lint
npm run build
npm test
npm run payuni:smoke
```

結果：

- `git status`：有本輪預期變更
- `npm run lint`：通過
- `npm run build`：通過
- `npm test`：第一次遇到既有 Vitest 子程序 crash，第二次完整通過
- `npm run payuni:smoke`：通過

補充：

- `npm run build` 仍有既有 Prisma engine DLL lock `EPERM` 噪音
- `scripts/prisma-generate-safe.mjs` 已 fallback 到既有 generated client，因此不構成 build failure

## Phase 0：正式販售前 blocker

### 任務 1：修正 billing interval 與 subscription correctness

狀態：`已完成`

檔案：

- `src/lib/billing/payment-service.ts`
- `src/app/api/billing/payuni/checkout/route.ts`
- `prisma/schema.prisma`
- `prisma/migrations/20260610113000_payment_order_interval/migration.sql`
- `tests/payuni-billing.test.ts`
- `tests/billing-checkout-route.test.ts`
- `src/lib/audit.ts`

完成內容：

- `PaymentOrder` 新增 `interval`
- checkout 建立 payment order 時保存實際 month / year
- completion 改用 `order.interval`
- zero-amount / credit-only checkout 改走 internal completion flow
- completion success / failure 補安全 audit
- 補 month / year / zero-amount / idempotency 測試

### 任務 2：production 移除 Meta env token fallback

狀態：`未完成`

檔案：

- `src/lib/channels/meta.ts`
- `src/app/api/webhooks/meta/route.ts`
- `src/lib/instagram/comments-sync.ts`
- `scripts/refresh-meta-token.mjs`

具體任務：

- production 停用 `META_*` env fallback
- 強制 channel token / account binding
- 補 tenant isolation regression tests

### 任務 3：收斂 Meta OAuth production 主流程

狀態：`未完成`

檔案：

- `src/app/api/meta/oauth/start/route.ts`
- `src/app/api/meta/oauth/callback/route.ts`
- `src/app/api/oauth/[provider]/authorize/route.ts`
- `src/app/api/oauth/[provider]/callback/route.ts`
- `src/lib/oauth/providers/meta-facebook.ts`
- `src/lib/oauth/providers/meta-instagram.ts`

具體任務：

- 收斂 generic / legacy callback 混線
- 明確定義 Page / IG Business Account 選擇與重連流程
- 補 reviewer / QA demo 支援文件

### 任務 4：整理 Billing / legal / README 亂碼與對外文案

狀態：`未完成`

檔案：

- `README.md`
- `docs/project-launch-checklist.md`
- `docs/environment-variables.md`
- `src/lib/billing/plans.ts`
- `src/app/billing/page.tsx`
- `src/app/privacy-policy/page.tsx`
- `src/app/terms-of-service/page.tsx`
- `src/app/data-deletion/page.tsx`

具體任務：

- 統一 UTF-8
- 補齊繁中對外文案
- 明確標示 sandbox / production / trial / refund / cancellation 說明

### Phase 0 驗證指令

```bash
npm run lint
npm run build
npm test
npm run payuni:smoke
```

## Phase 1：Beta 試賣必修

### 任務 1：補齊 plan enforcement

檔案：

- `src/lib/billing/entitlements.ts`
- `src/app/api/sequences/route.ts`
- `src/app/api/automations/route.ts`
- `src/app/api/broadcasts/route.ts`

具體任務：

- 補 `sequences`
- 補 `teamSeats`
- 補 `activeContacts`
- 補 usage summary 與 quota gate 一致性

### 任務 2：補 trial / expired / past_due / unpaid 產品行為

檔案：

- `src/lib/billing/usage-service.ts`
- `src/lib/billing/entitlements.ts`
- `src/app/billing/page.tsx`

### 任務 3：補 onboarding / reconnect UX

檔案：

- `src/app/channels/connect/social/page.tsx`
- `src/app/channels/connect/success/page.tsx`
- `src/app/channels/page.tsx`

### 任務 4：補 affiliate terms / refund policy / cookie policy

檔案：

- `src/app/**`
- `docs/**`

### Phase 1 驗證指令

```bash
npm run lint
npm run build
npm test
npm run test:e2e
```

## Phase 2：公開販售必修

### 任務 1：完成 Meta App Review / Advanced Access / Business Verification

檔案：

- `docs/meta-app-review-checklist.md`
- Meta Developer 後台設定

### 任務 2：完成 PayUNI production go-live

檔案：

- `src/app/api/billing/payuni/checkout/route.ts`
- deployment env / runbook

### 任務 3：補 affiliate anti-fraud / payout reconciliation

檔案：

- `src/lib/billing/referral-service.ts`
- `src/lib/billing/affiliate-service.ts`
- `src/app/api/admin/**`

### 任務 4：補 billing / webhook / admin observability

檔案：

- `src/lib/audit.ts`
- `src/app/api/**`
- `scripts/**`

### Phase 2 驗證指令

```bash
npm run lint
npm run build
npm test
npm run test:e2e
npm run payuni:smoke
```

## Phase 3：規模化優化

### 任務 1：高併發與 load test 收斂

檔案：

- `src/lib/queue.ts`
- `scripts/worker.ts`
- `src/lib/messages.ts`
- `src/lib/instagram/comments-sync.ts`
- `src/app/api/dashboard/route.ts`

### 任務 2：queue-first ingestion / durable processing

檔案：

- `src/lib/jobs.ts`
- `src/lib/queue.ts`
- `scripts/worker.ts`

### 任務 3：補齊正式 channel productization

檔案：

- `src/lib/channels/**`
- `src/app/channels/**`

### Phase 3 驗證指令

```bash
npm run lint
npm run build
npm test
npm run test:e2e
npm run load:test
```

## 下一個建議 Codex 任務

```text
請先閱讀 AGENTS.md、docs/product-readiness-review.md、docs/security-review.md、docs/meta-app-review-checklist.md、docs/billing-affiliate-readiness.md、docs/fix-roadmap.md，然後只修 Phase 0 任務 2：

1. 在 production 模式移除 Meta env token fallback
2. 保留 local / sandbox 開發可用性，但正式環境必須強制使用 channel token
3. 補 tenant isolation regression tests，覆蓋 webhook、comment sync、send message
4. 更新 docs/codex-session-log.md、docs/fix-roadmap.md、docs/security-review.md、docs/product-readiness-review.md

限制：
- 不要大重構
- 不要改 Meta OAuth 主流程
- 先列出風險
- 完成後跑 npm run lint、npm run build、npm test
```
## 2026-06-16 - Meta Business Login Sandbox SBL-12 Callback Capture Guard

Completed:

- Added signed-state sandbox callback capture marker support.
- Added read-only sandbox callback capture guard to the Meta OAuth callback route.
- Added route-level regression test proving non-sandbox invalid-state callbacks still use the existing redirect path.
- Added callback capture test command documentation.

Still blocked:

- Real callback evidence has not been captured yet.
- Workspace linking and channel sync remain dry-run only.
- Internal beta remains Hold.
- Production implementation remains No-Go.
- Production callback deployment was blocked by CI because GitHub Actions still used SQLite for `npm test`; CI has been updated to use PostgreSQL service credentials.

Next best step:

```text
Run sandbox-only workspace linking and channel sync dry-run validation using the captured redacted callback evidence. Do not create production ConnectedAccount / Channel.
```

Controlled consent run status:

- Production callback guard deployment: Pass.
- Account selection UX: Pass.
- Consent screen reachability: Pass.
- Real callback evidence: Pass after the user clicked allow.
- Workspace linking: Hold.
- Channel sync: Hold.

## 2026-06-16 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `AI_ENABLE_LOCAL_CLI` is unset, so `canUseAiProvider()` skips local CLI providers.

Follow-up:

- Decide whether the daily automation should keep local CLI providers opt-in only, or enable them explicitly in the refresh environment.
## 2026-06-17 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `AI_ENABLE_LOCAL_CLI` is unset, so `canUseAiProvider()` still skips local CLI providers.

Follow-up:

- Decide whether the daily automation should keep local CLI providers opt-in only, or enable them explicitly in the refresh environment.
## 2026-06-18 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `refreshAllAiModels()` skips providers that fail `canUseAiProvider()`, and local CLI providers remain disabled while `AI_ENABLE_LOCAL_CLI` is unset outside local development.

Follow-up:

- Keep local CLI providers opt-in for now, or explicitly enable `AI_ENABLE_LOCAL_CLI` in the automation environment if stale CLI model caches become a problem.
## 2026-06-19 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `refreshAllAiModels()` only includes providers that pass `canUseAiProvider()`, and local CLI providers remain disabled while `AI_ENABLE_LOCAL_CLI` is unset outside local development.

Follow-up:

- If this automation must also refresh local CLI caches, enable `AI_ENABLE_LOCAL_CLI=true` in the automation environment first.

## 2026-06-19 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `refreshAllAiModels()` only includes providers that pass `canUseAiProvider()`, and local CLI providers remain disabled while `AI_ENABLE_LOCAL_CLI` is unset outside local development.

Follow-up:

- If this automation must also refresh local CLI caches, enable `AI_ENABLE_LOCAL_CLI=true` in the automation environment first.
## 2026-06-19 - AI local CLI refresh policy

Decision:

- Do not enable `AI_ENABLE_LOCAL_CLI=true` in the shared daily automation environment by default.
- Keep `codex_cli` and `antigravity_cli` as explicit opt-in providers for local development or a machine that is known to have the CLI installed and authenticated.

Reason:

- Daily shared cron should not depend on local CLI installation state, login state, or machine-specific PATH / cache files.
- API-backed providers already cover the stable shared refresh path.

Follow-up:

- If the team later wants CLI providers in automation, enable `AI_ENABLE_LOCAL_CLI=true` only in a runtime that also guarantees CLI installation and authentication.
- Keep docs and env examples explicit that local CLI refresh is opt-in.
## 2026-06-20 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `refreshAllAiModels()` only includes providers that pass `canUseAiProvider()`, and local CLI providers remain disabled while `AI_ENABLE_LOCAL_CLI` is unset outside local development.
- No provider failures were reported in this run.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.

## 2026-06-26 - Alias workflow PR safety

- `[x]` Prepare alias workflow changes on a non-default branch instead of pushing directly to `master`.
- `[x]` Harden staging alias automation so Production deployments cannot update `staging.carry-digital-nomad.in.net`.
- `[x]` Add Production alias automation so only Ready Production deployments can update `inboxpilot.carry-digital-nomad.in.net`.
- `[x]` Document the Vercel `autoAssignCustomDomains=false` operating model and manual fallback commands.
- `[x]` Confirmed the draft PR branch created a Ready Vercel Preview deployment and no Production deployment.

## 2026-06-21 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `refreshAllAiModels()` only includes providers that pass `canUseAiProvider()`, and local CLI providers remain disabled while `AI_ENABLE_LOCAL_CLI` is unset outside local development.
- No provider failures were reported in this run.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.

## 2026-06-22 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because `canUseAiProvider()` only enables local CLI providers when `AI_ENABLE_LOCAL_CLI` is truthy, or when running local development outside Vercel.
- No provider failures were reported in this run.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.
## 2026-06-23 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because local CLI providers remain gated behind `AI_ENABLE_LOCAL_CLI` opt-in behavior.
- No provider failures were reported in this run.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.
## 2026-06-24 - Daily AI model refresh automation status

Current refresh result:

- `npm run ai-models:refresh` passed.
- Refreshed provider counts stayed at `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2` across all 6 workspaces.
- `codex_cli` and `antigravity_cli` were not refreshed because local CLI providers remain gated behind `AI_ENABLE_LOCAL_CLI` opt-in behavior.
- No provider failures were reported in this run.

Follow-up:

- Keep local CLI providers opt-in for shared automation unless the runtime explicitly guarantees CLI installation and authentication.

## 2026-06-26 - Public paid launch control room

Current status:

- `[x]` PR #5 is merged into `master`.
- `[x]` Master CI passed after merge.
- `[x]` Production and staging health checks are ok.
- `[x]` Production and staging aliases remain mutually isolated.
- `[x]` Meta App Review submission package and reviewer handoff documents are merged.
- `[x]` PayUNI production go-live checklist is merged.
- `[x]` Added `docs/public-paid-launch-control-room.md` as the final launch decision hub.

Remaining:

- `[ ]` Meta App Review / Advanced Access / Business Verification approval.
- `[ ]` Final reviewer recording, screenshot package, permission proof, and redaction sign-off.
- `[ ]` PAYUNi production merchant approval.
- `[ ]` Controlled `PAYUNI_ALLOW_PRODUCTION=true` enablement.
- `[ ]` First low-value production checkout smoke.
- `[ ]` Final billing/legal/support owner sign-off.

Decision:

- Private beta / whitelist remains Go.
- Public paid launch remains Hold until the external Meta and PayUNI gates are completed.

## 2026-06-26 - Meta App Review operator workbook

Current status:

- `[x]` Added `docs/meta-app-review-operator-submission-workbook.md`.
- `[x]` Consolidated the Meta App Review preparation flow into one operator-facing workbook.
- `[x]` Included recording steps, screenshot list, Meta Dashboard fields, permission mapping, redaction review, and upload manifest.
- `[x]` Added `docs/meta-app-review-day-of-recording-run-card.md` as a concise day-of checklist for the human operator.
- `[ ]` Capture final reviewer recording and screenshots.
- `[ ]` Prepare reviewer-safe credentials through secure handoff.
- `[ ]` Manually fill Meta Dashboard fields.
- `[ ]` Manually submit App Review.

Decision:

- Meta App Review package preparation is ready for human execution.
- Public paid launch remains Hold until Meta approval is actually granted.

## 2026-06-26 - Autopilot local readiness closeout

Current status:

- `[x]` Supabase CLI is installed and authenticated through a secure local token input flow.
- `[x]` Supabase CLI can read production ref `lmwvzskffzozuiamjxvc` and staging ref `ndhtwqtshselqwgjenjd`.
- `[x]` Local Supabase CLI context is linked to staging ref `ndhtwqtshselqwgjenjd`.
- `[x]` Vercel CLI is linked to the InboxPilot project.
- `[x]` Staging Preview env metadata can be pulled through Vercel CLI without printing values.
- `[x]` PayUNI sandbox env is available locally in ignored `.env.local`.
- `[x]` `npm run payuni:smoke` passes against sandbox.
- `[x]` Local test DB env uses local Supabase Postgres, not production.
- `[x]` `npm test`, `npm run lint`, and `npm run build` pass.
- `[x]` `npm audit --audit-level=high` passes.
- `[ ]` Two moderate dependency advisories remain; do not apply npm's force downgrade path automatically.
- `[ ]` Meta App Review approval remains external/manual.
- `[ ]` PayUNI production merchant approval and live low-value smoke remain external/manual.

Decision:

- Autopilot local execution readiness: Go for sandbox/test-safe unattended runs.
- Public paid launch: Hold until Meta and PayUNI external gates are complete.

## 2026-06-27 - Contacts sidebar tag creation

Current status:

- `[x]` Converted the Contacts sidebar tag Plus icon from a static Lucide icon into an accessible button.
- `[x]` Added a lightweight create-tag dialog with tag name input, color picker, and preset color swatches.
- `[x]` Reused the existing `/api/tags` POST route for auth, same-origin validation, workspace scoping, and database writes.
- `[x]` Refreshes the Contacts Server Component after successful creation so the new tag appears in the sidebar.

Validation:

- `npm run lint`: passed.
- `npx vitest run tests/integration/api-routes.test.ts -t tags --reporter=dot`: passed.
- `npm run build`: passed.
- `npm test`: passed.
- `npm run test:e2e`: passed with existing authenticated smoke skips.

Remaining:

- `[ ]` Implement the Contacts filter button behavior.
- `[ ]` Implement sidebar tag filtering.
- `[ ]` Implement contact selection batch actions, including batch add/remove tag.

## 2026-06-27 - Contact detail edit and tag management

Current status:

- `[x]` Reworked Contact detail from dark zinc panels to the bright Contacts page theme.
- `[x]` Added editable username, email, and phone fields with save/cancel controls.
- `[x]` Added contact-level tag assignment and removal.
- `[x]` Added `PATCH /api/contacts/[id]` for contact updates and optional custom field upserts.
- `[x]` Hardened contact tag writes with same-origin and workspace-scoped tag validation.

Validation:

- `npm run lint`: passed.
- `npx vitest run tests/tenant-isolation-routes.test.ts --reporter=dot`: passed.
- `npx vitest run tests/integration/api-routes.test.ts -t tags --reporter=dot`: passed.
- `npm run build`: passed.
- `npm run test:e2e`: passed with existing authenticated smoke skips.
- `npm test`: blocked by intermittent Windows/Vitest child-process crash code `3221225477`; focused tests passed.

Remaining:

- `[ ]` Add authenticated Playwright smoke for Contact detail edit/save/cancel and tag add/remove.
- `[ ]` Continue Contacts page feature completion: filter button, sidebar tag filter, and batch actions.

## 2026-06-27 - Meta OAuth error UX

Current status:

- `[x]` Legacy `/api/meta/oauth/start` now defaults to Instagram instead of Facebook.
- `[x]` Simple release proxy allows `/api/meta/oauth/start` with no mode and still blocks explicit `mode=facebook`.
- `[x]` Meta OAuth callback maps invalid state, cancelled authorization, missing permissions, no usable IG channel, and Meta config failures to safe Chinese messages.
- `[x]` `/channels/connect/social` renders `meta_error` in a prominent red alert with `meta_error_code`.
- `[x]` Focused tests cover error mapping, invalid-state redirect, and simple proxy behavior.

Remaining:

- `[ ]` Add browser smoke for visible `meta_error` alert rendering.
- `[ ]` Add browser smoke confirming simple release does not show `meta-facebook` or Facebook MBS entry points.
- `[ ]` Complete Meta App Review / Advanced Access / Business Verification before public paid launch.

## 2026-06-27 - Simple release gated feature notice

Current status:

- `[x]` Full-only simple-release redirects now preserve intent through `alert=feature_gated`.
- `[x]` Redirects include a route-derived `feature` key such as `billing`, `broadcasts`, or `ai-settings`.
- `[x]` Dashboard renders a warning toast that explains controlled production enablement and links to the Staging full release.
- `[x]` Release proxy test coverage was updated.

Remaining:

- `[ ]` Add Playwright smoke for the `/billing` to Dashboard gated-feature toast flow.
- `[ ]` Continue reducing hidden/disabled simple-release paths so users do not need to discover gated routes by trial and error.

## 2026-06-27 - Contacts filters and batch tagging

Current status:

- `[x]` Converted the Contacts filter button into a real filter panel.
- `[x]` Added query-backed status and tag filtering on the Contacts page.
- `[x]` Converted sidebar contact status and tag items into real filter navigation.
- `[x]` Added contact row selection and selected-contact batch add tag.
- `[x]` Added `POST /api/contacts/batch-tags` with same-origin, auth, workspace tag validation, and workspace / selected-IG contact scoping.
- `[x]` Extended authenticated Playwright smoke to cover filter, tag filter, and batch add tag.

Validation:

- `npx vitest run tests/tenant-isolation-routes.test.ts --reporter=dot`: passed.
- `npm run lint`: passed.
- `npm run build`: passed.
- `npm test`: passed.
- `npm run test:e2e:auth`: passed with local/test `TEST_DATABASE_URL`.

Remaining:

- `[ ]` Add batch remove tag.
- `[ ]` Add "create Segment from current filter" if operators need reusable filtered audiences.
- `[ ]` Add empty-state guidance for filtered Contacts so users know how to clear filters.

## 2026-06-27 - Authenticated Playwright smoke closeout

Current status:

- `[x]` Contact detail edit/cancel/save success toast is covered by authenticated Playwright smoke.
- `[x]` Contact detail tag add/remove is covered by authenticated Playwright smoke.
- `[x]` Meta OAuth failure alert rendering is covered by simple-release Playwright smoke.
- `[x]` Simple release provider visibility is covered by Playwright smoke; Facebook / Meta Login and `meta-facebook` are hidden.
- `[x]` Simple release `/billing` gate redirect and Dashboard feature notice are covered by Playwright smoke.
- `[x]` Single-contact tag add is duplicate-safe under parallel tests through `createMany({ skipDuplicates: true })`.

Remaining:

- `[x]` Split full-release and simple-release Playwright smoke into separate CI jobs.
- `[ ]` Keep Meta App Review and PayUNI production go-live as manual external gates.

## 2026-06-27 - Playwright smoke CI split

Current status:

- `[x]` Moved Contacts browser smoke into `tests/e2e/contacts-auth.spec.ts`.
- `[x]` Moved simple-release browser smoke into `tests/e2e/simple-release.spec.ts`.
- `[x]` Kept public/auth general route smoke in `tests/e2e/public-and-auth.spec.ts`.
- `[x]` Added `npm run test:e2e:contacts`.
- `[x]` Added `npm run test:e2e:simple`.
- `[x]` Added CI `full-release-auth-smoke` job with `INBOXPILOT_RELEASE_CHANNEL=full`.
- `[x]` Added CI `simple-release-smoke` job with `INBOXPILOT_RELEASE_CHANNEL=simple`.
- `[x]` Both CI smoke jobs use `TEST_DATABASE_URL` and the existing production DB guard.

Remaining:

- `[ ]` Push/open a PR for the CI split changes so GitHub Actions can run `full-release-auth-smoke` and `simple-release-smoke` remotely.
- `[ ]` Monitor the first remote GitHub Actions run that actually contains the two split smoke jobs.

Remote check:

- 2026-06-27 checked GitHub Actions run `28264282091`.
- Result was success, but the run only contained the older `lint-test` job on commit `541f9ae47991cca35890b6757c1314903e6e7fed`.
- No remote flakes were available to fix yet because the split CI workflow is still local.

## 2026-06-27 - Contacts batch remove and segment-from-filter

Current status:

- `[x]` Added selected-contact batch remove tag through `DELETE /api/contacts/batch-tags`.
- `[x]` Added Contacts "建立分眾" dialog.
- `[x]` Added `POST /api/contacts/segments` to persist current Contacts filters as Segment filters.
- `[x]` Segment filters now support `q` search conditions.
- `[x]` Batch remove and segment creation enforce auth, same-origin, workspace tag validation, and selected Instagram channel / workspace scoping.
- `[x]` Authenticated Playwright smoke covers batch add, batch remove, create segment, contact detail edit, and contact detail tag management.
- `[x]` Smoke fixtures are project-isolated to avoid desktop/mobile parallel contamination.

Validation:

- `npm run lint`: passed.
- `npx vitest run tests/tenant-isolation-routes.test.ts --reporter=dot`: passed.
- `npm run build`: passed.
- `npm test`: passed.
- `npm run test:e2e:contacts`: passed.
- `npm run test:e2e`: passed with 18 passed and 4 expected simple-release skips.

Remaining:

- `[ ]` Add filtered empty-state guidance so operators know how to clear `q`, status, or tag filters.
- `[ ]` Consider saved-segment preview counts inside the Contacts create-segment dialog if operators need confidence before saving.

## 2026-06-27 - Instagram metadata fallback and safe refresh errors

Current status:

- `[x]` ID-only Instagram channels remain visible in the sidebar account switcher.
- `[x]` ID-only channels use a clearer display name, fallback avatar, explanatory subtitle, and partial metadata marker.
- `[x]` Instagram Login profile refresh uses the Instagram Graph profile endpoint before Facebook object reads.
- `[x]` Meta raw refresh failures are mapped to safe Chinese messages without leaking `fbtrace_id`.
- `[x]` Automations explicitly remains workspace-scoped until a channel-scope schema exists.

Remaining:

- `[ ]` After merge and controlled Production deployment, verify the sidebar shows both ID-only and username-backed channels.
- `[ ]` Decide later whether Automations needs a channel-scoped data model and migration.

## Latest - 2026-06-28 Antigravity CLI command resolution

Current status:

- `[x]` Confirmed `agy` is available on PATH in the current PowerShell session.
- `[x]` Updated `antigravity_cli` command resolution to prefer explicit env overrides, then `agy`, then legacy `gemini` / `antigravity` command names.
- `[x]` Added focused unit coverage for CLI command candidate ordering.
- `[x]` Stabilized the authenticated route overflow smoke helper to avoid CI timeouts from long-lived dashboard network activity.
- `[x]` Documented the local CLI default in README.
- `[x]` `npm run lint`, `npx vitest run tests/unit/gemini-cli.test.ts --reporter=dot`, `npm run test:e2e:auth`, and `npm run build` passed.

Remaining:

- `[ ]` If another machine or session needs Antigravity support, ensure `agy` is on PATH or set `ANTIGRAVITY_CLI_COMMAND` explicitly.

## Latest - 2026-06-28 Windows test runner crash diagnostics

Current status:

- `[x]` Added reusable test batching helpers for `scripts/run-tests.mjs`.
- `[x]` `npm test` now prints the active Vitest batch before each run.
- `[x]` If a multi-file batch exits with the known Windows access violation code `3221225477`, the runner re-runs each file in that batch individually to identify whether the crash is file-specific or batch-level.
- `[x]` Added unit coverage for batching, batch labels, and Windows crash-diagnostic gating.
- `[x]` Hardened authenticated Playwright smoke login setup with a bounded retry for transient CI `ECONNRESET` failures.

Remaining:

- `[ ]` Re-run full `npm test` in the affected Windows environment and use the new diagnostic output if `3221225477` appears again.
- `[ ]` Keep production DB, Production deploy, Meta App Review, and PayUNI production outside this diagnostic path.

## Latest - 2026-06-29 Daily AI model cache refresh

Current status:

- `[x]` Ran `npm run ai-models:refresh`.
- `[x]` Refresh completed for `default-workspace`.
- `[x]` Current provider counts are `chatgpt=10`, `gemini=7`, `deepseek=2`, and `xai=2`.
- `[x]` No provider failure was reported.
- `[x]` `codex_cli` and `antigravity_cli` stayed outside the shared refresh payload, matching the documented local CLI opt-in behavior.

Remaining:

- `[ ]` Keep `AI_ENABLE_LOCAL_CLI` disabled in shared SaaS / cron environments unless the machine has authenticated local CLI tools.

## Latest - 2026-06-29 AI_TEAM queue restructure

Current status:

- `[x]` Reworked `AI_TEAM/tasks/current-task.md` into a runner-friendly state-machine format with `PRIMARY_TARGET`, done criteria, and hard stops.
- `[x]` Reworked `AI_TEAM/tasks/backlog.md` into `UNBLOCKED` / `BLOCKED_*` queue items so the next loop can skip blocked work instead of re-reading stale summaries.
- `[x]` Documented the queue reading order and maintenance rules in `AI_TEAM/README.md`.
- `[x]` Recorded `HUMAN_REQUIRED` items for DB-backed authenticated smoke rather than pretending those flows are ready.
- `[x]` Added AI_TEAM continuous runner mode so each loop can continue immediately without the old wait interval.

Remaining:

- `[ ]` Use the new queue order to continue Inbox P0/P1 product-completeness work before returning to lower-priority process cleanup.
- `[ ]` After a safe non-production `TEST_DATABASE_URL` is available, convert Channels / Inbox authenticated smoke from `WARN` to real execution.

## Latest - 2026-06-29 Local Supabase test DB bootstrap

Current status:

- `[x]` Added repo-local `supabase/config.toml` and `supabase/seed.sql`.
- `[x]` Moved the repo's local Supabase ports away from the already occupied `54321-54327` range.
- `[x]` `supabase start` now succeeds for this repo instead of colliding with another project's local stack.
- `[x]` Repo-local Postgres is now available on port `55322` for `TEST_DATABASE_URL`.

Remaining:

- `[ ]` Add `TEST_DATABASE_URL` and `TEST_DIRECT_URL` to local env before rerunning authenticated DB-backed smoke.
- `[ ]` Optionally replace deprecated `[inbucket]` config with the new `[local_smtp]` section later; it is only a warning, not a blocker.

## Latest - 2026-06-29 AI_TEAM closed-loop refactor

Current status:

- `[x]` Added a real Codex CLI execution stage (`ai-team:dev`) so AI_TEAM can directly implement code changes instead of stopping at next-prompt generation.
- `[x]` Rewired the runner pipeline to `codex-dev -> local-qa -> local-models`.
- `[x]` Added runner / QA / Codex lock files to prevent overlapping unattended loops.
- `[x]` Added `lite` vs `full` QA levels so small fixes stop paying the cost of full build + browser QA every round.
- `[x]` Upgraded QA failure reporting to include exit code plus stdout / stderr tail, making the next loop actionable.
- `[x]` Rewrote AI_TEAM docs so Codex CLI is clearly the primary implementer and local models are supporting roles only.

Remaining:

- `[ ]` Run the new general-mode loop against live product backlog items instead of process-only work.
- `[ ]` Clean up ANSI / spinner noise in local model reports so `code-review.md` and related runtime artifacts stay readable.
- `[ ]` Decide the next safe boundary for commit / push / PR automation, without skipping human gates for Production.

## Latest - 2026-06-30 AI_TEAM Codex CLI long-run reliability

Current status:

- `[x]` Confirmed Codex CLI itself is available on this machine as `codex-cli 0.134.0`.
- `[x]` Kept the Windows shell launch path for `codex-dev`, avoiding the earlier `spawn codex ENOENT` failure.
- `[x]` Set default `AI_TEAM_CODEX_TIMEOUT_MS` by mode: general = 30 minutes, sleep = 2 hours.
- `[x]` Added timeout / failure summaries for `AI_TEAM/runtime/codex-last-message.md`, including bounded stdout / stderr excerpts.
- `[x]` Confirmed `AI_TEAM_CODEX_SMOKE=1 npm run ai-team:loop:once` completes `codex-dev -> qa -> local-models` with all PASS.
- `[x]` Confirmed a visible PowerShell 7 launch creates the expected `pwsh -> npm -> cmd -> node ai-team-runner` process chain.

Remaining:

- `[ ]` Run non-smoke general mode against the product backlog after the user explicitly starts unattended mode.
- `[ ]` Continue improving local model progress / timeout reporting so long Ollama calls do not look frozen.
- `[ ]` Keep production DB, migration, Production deploy, Meta App Review, and PayUNI production outside runner automation unless separately approved.

## Latest - 2026-06-30 AI_TEAM worker pipeline / task queue

Current status:

- `[x]` Added `AI_TEAM/tasks/queue.json` as the structured task queue.
- `[x]` Rebuilt `AI_TEAM/scripts/ai-team-runner.mjs` around workers: planner, codex-dev, local-model-review, qa, browser-qa, reporter, git-delivery.
- `[x]` Added runtime JSON outputs for `loop-state.json`, `current-worker.json`, `worker-result.json`, and `heartbeat.json`.
- `[x]` Runner now advances from worker result status instead of treating timeout as the main control flow.
- `[x]` Timeout remains in each external CLI worker as a safety fuse only.
- `[x]` Added `npm run ai-team:loop:smoke` and confirmed a fake task can walk the full worker pipeline.

Remaining:

- `[ ]` Wire `git-delivery` to a real repository policy gate before enabling automatic commit / push / PR / merge.
- `[ ]` Run non-smoke `ai-team:loop:general` only when ready to let Codex CLI modify product files again.
- `[ ]` Continue improving local model progress reporting for long Ollama calls.

## Latest - 2026-06-30 AI_TEAM git-delivery policy gate

Current status:

- `[x]` `git-delivery` now reads `worker-result.json`, `loop-state.json`, and `git status --porcelain`.
- `[x]` Commits are blocked when QA is not PASS, when any worker is `failed` / `blocked`, or when dirty files include runtime / reports / env / cache / log artifacts.
- `[x]` Dirty files are now classified into committable files vs excluded files.
- `[x]` Added staged delivery switches: `AI_TEAM_ENABLE_GIT_DELIVERY`, `AI_TEAM_GIT_COMMIT`, `AI_TEAM_GIT_PUSH`, `AI_TEAM_GIT_PR`.
- `[x]` `npm run ai-team:loop:smoke` now covers `git-delivery` skipped / blocked / ready states.

Remaining:

- `[ ]` Add real PR metadata / branch policy defaults before turning on unattended commit + push + PR in normal loops.
- `[ ]` Decide whether browser QA should become a hard gate for git delivery in sleep mode.
- `[ ]` Keep Production deploy disabled by default even after git delivery is enabled.

## Latest - 2026-06-30 AI_TEAM branch safety / PR policy

Current status:

- `[x]` Added branch safety rules so `master` / `main` / `staging` / `production` / `prod` / `release` are blocked for unattended git delivery.
- `[x]` Added default PR metadata: base=`master`, draft=`true`, title=`AI_TEAM: <task title>`, templated body with validation details.
- `[x]` Added a hard block for `AI_TEAM_ENABLE_PRODUCTION_DEPLOY=1`; Production deploy remains disabled in `git-delivery`.
- `[x]` Added a guard that blocks PR creation when push is not enabled.
- `[x]` Extended smoke coverage for `branch unsafe`, `ready but commit disabled`, `commit enabled but push disabled`, and `push enabled but gh missing`.

Remaining:

- `[ ]` Decide whether `master` should remain the default PR base or follow repository default branch detection.
- `[ ]` Add richer branch naming policy if AI_TEAM starts auto-creating topic branches.
- `[ ]` Keep git delivery behind explicit env flags until the branch / PR policy has been exercised in real non-smoke loops.

## Latest - 2026-06-30 AI_TEAM auto-branch / dry-run delivery

Current status:

- `[x]` Added a safe branch plan that maps unsafe branches to `codex/<task-id>`.
- `[x]` Added `AI_TEAM_GIT_DRY_RUN` and made delivery planning explicit before real git mutation.
- `[x]` Added `AI_TEAM_GIT_AUTO_BRANCH` support so safe branch creation/switch can be automated outside dry-run.
- `[x]` Kept Production deploy blocked even when git delivery is otherwise ready.

Remaining:

- `[ ]` Run a real non-smoke delivery on a disposable topic branch before enabling unattended push / PR in long-running loops.
- `[ ]` Decide whether `AI_TEAM_GIT_DRY_RUN` should stay default-on permanently or only for general mode.

## Latest - 2026-06-30 AI_TEAM delivery autonomy closeout

Current status:

- `[x]` Runner now writes real queue lifecycle back into `AI_TEAM/tasks/queue.json` (`pending` / `running` / `completed` / `blocked` / `failed`).
- `[x]` Added `--only-worker=<name>` and `AI_TEAM_ONLY_WORKER` so delivery workers can be replayed safely without rerunning the whole loop.
- `[x]` Extended the worker pipeline to include `merge-delivery` and `deploy`.
- `[x]` Added `AI_TEAM/runtime/delivery-state.json` so `git-delivery` / `merge-delivery` / `deploy` share one tracked state object.
- `[x]` Extended the visible PowerShell 7 launcher with `-EnableGitDelivery` / `-EnableMerge` / `-EnableDeploy` / `-DisableDryRun` / `-DisableAutoBranch`.
- `[x]` `npm run ai-team:loop:smoke` now covers `git-delivery`, `merge-delivery`, and `deploy`.
- `[x]` README / runner design / reports now match the actual runner behavior instead of stopping at the pre-delivery half.

Remaining:

- `[ ]` Run one disposable-branch non-smoke delivery to validate real add / commit / push / draft PR / merge gate behavior.
- `[ ]` Decide whether preview deploy should ever be auto-enabled in general mode, or remain sleep-mode/manual only.
- `[ ]` Reconnect the now-complete delivery runner back to product work instead of staying on infrastructure-only tasks.

## Latest - 2026-06-30 AI_TEAM disposable branch real delivery validation

Current status:

- `[x]` disposable branch `codex/ai-team-disposable-delivery-002` 已真實建立。
- `[x]` 真實 `git add` / `git commit` / `git push` / draft PR 已完成。
- `[x]` PR metadata 已建立，PR URL：`https://github.com/Forty-s-AI-Company/ig-auto-reply-manychat/pull/38`
- `[x]` `merge-delivery` 已真實驗證 draft PR gate，且確實 blocked。
- `[x]` `git-delivery` 已改成只交付 queue task scope，避免整個髒工作樹一起送上去。
- `[x]` queue / current-task / backlog / reports / docs 已同步完成這個主題的驗證結果。

Remaining:

- `[ ]` 將這套 delivery validation 接回下一個產品主題，而不是再跑流程本身。
- `[ ]` 評估 `merge-delivery` 在一般模式是否要維持 draft gate 鎖定。

## Latest - 2026-06-30 AI_TEAM high mode wiring

Current status:

- `[x]` Added `advanced` as a real AI_TEAM runner mode.
- `[x]` Advanced mode uses Codex-first fallback, local-model assist, full QA, and Browser QA.
- `[x]` Added advanced npm scripts and visible PowerShell launcher support.
- `[x]` Documented Codex CLI model recommendations and Antigravity CLI model policy.

Remaining:

- `[ ]` Restart visible PowerShell 7 in advanced mode and let it continue product completeness tasks.
- `[ ]` Watch whether Browser QA / agy can complete in the local CLI environment; if not, keep Playwright as the primary browser QA gate and record the agy failure reason.

## Latest - 2026-06-30 AI_TEAM three-mode autonomy

Current status:

- `[x]` General / sleep / advanced modes remain selectable.
- `[x]` Queue-empty behavior now reads backlog, current task, readiness docs, fix roadmap, QA report, browser QA report, and final report before generating the next task.
- `[x]` Product autofill no longer stops after the first fixed list is exhausted; it can generate cycle tasks.
- `[x]` QA / browser QA failures now create follow-up fix tasks.
- `[x]` Added an explicit IG metadata / profile refresh / error clarity product lane.
- `[x]` Auto-generated tasks now include `mode`, `generatedFrom`, `safetyConstraints`, and `suggestedTests`.

Remaining:

- `[ ]` Let the next non-smoke loop continue from `IG metadata / profile refresh / error clarity sweep`.
- `[ ]` Watch whether Codex CLI capacity issues still interrupt long product tasks; if they do, deferred queue should capture the failed work for retry.

## Latest - 2026-07-01 Inbox mobile assignee smoke stability

Current status:

- `[x]` PR #49 的 Automations trigger filter 已合併，但 master CI 的 `full-release-auth-smoke` mobile project 在 Inbox 指派對象下拉發生 flaky。
- `[x]` Inbox authenticated smoke 已改成以 option `value` 選取 `ADMIN_NAME`，並驗證成功 notice，降低 mobile browser project 重新 render 造成的誤判。
- `[x]` 本地 lint / unit suite / build 已通過；本機 mobile Inbox smoke 因 authenticated guard 跳過，需以 GitHub Actions full-release-auth-smoke 作為實跑驗證。

Remaining:

- `[ ]` 讓 PR CI 驗證 mobile Inbox smoke 回綠，合併後再確認 master CI 與 Production / Staging health。
- `[ ]` 回到產品主線，繼續 Contacts / Automations / Inbox visible-but-unusable audit。

## Latest - 2026-07-01 Inbox contact avatar polish

Current status:

- `[x]` Inbox 右側聯絡人摘要不再使用固定 robot emoji placeholder。
- `[x]` 聯絡人摘要頭像改用與對話列表一致的名稱縮寫頭像。
- `[x]` Authenticated Inbox smoke 增加頭像可見且不含 placeholder emoji 的覆蓋。

Remaining:

- `[ ]` 讓 PR CI 驗證 Inbox smoke 回綠，合併後再確認 master CI 與 Production / Staging health。
- `[ ]` 繼續盤點 Inbox / Contacts / Automations 是否仍有 visible-but-unusable 控制項。

## Latest - 2026-07-01 Inbox category icon polish

Current status:

- `[x]` Inbox 「熱門名單」與「合作夥伴」導覽不再使用 emoji icon。
- `[x]` Inbox 右側快速分類按鈕改成 lucide icon + 文字，維持原本標籤切換行為。
- `[x]` Authenticated Inbox smoke 增加快速分類按鈕不含 emoji 的覆蓋。

Remaining:

- `[ ]` 讓 PR CI 驗證 Inbox smoke 回綠，合併後再確認 master CI 與 Production / Staging health。
- `[ ]` 繼續盤點 Contacts / Automations / Analytics 的低風險 UI polish 與 visible-but-unusable 缺口。

## Latest - 2026-07-01 Analytics heading localization

Current status:

- `[x]` Analytics 頁面 eyebrow 已改成中文「分析總覽」。
- `[x]` Simple-release smoke 增加 Analytics 頁面中文 heading 覆蓋，避免中英混用回歸。

Remaining:

- `[ ]` 讓 PR CI 驗證 simple-release smoke 回綠，合併後再確認 master CI 與 Production / Staging health。
- `[ ]` 繼續盤點 Contacts / Automations / Analytics 的低風險 UI polish 與 visible-but-unusable 缺口。

## Latest - 2026-07-01 Automations disabled copy polish

Current status:

- `[x]` Automations 基礎流程 disabled actions 不再使用「尚未開放」，改成「受控開通」。
- `[x]` Simple release 序列 disabled action 改成「完整版開放」。
- `[x]` Playwright smoke 覆蓋新 disabled copy，避免回到半成品字眼。

Remaining:

- `[ ]` 讓 PR CI 驗證 auth / simple smoke 回綠，合併後再確認 master CI 與 Production / Staging health。
- `[ ]` 繼續盤點 Contacts / Automations / Analytics 的低風險 UI polish 與 visible-but-unusable 缺口。

## Latest - 2026-07-01 Inbox tag creation semantics

Current status:

- `[x]` Inbox 右側「聯絡人標籤」區塊不再把套用既有標籤誤寫成 `+ 新增標籤`。
- `[x]` Inbox 現在同時提供 `套用既有標籤` 與 `建立新標籤` 兩個清楚動作。
- `[x]` 建立新標籤後會套用到目前聯絡人並刷新頁面。
- `[x]` Authenticated Inbox smoke 覆蓋新語意，避免這個入口再退回假按鈕。

Remaining:

- `[x]` 將 Profile menu / sidebar IA 集中調整：`帳單` 改往 `方案與用量` 語意、`渠道` 改往 `設定` 語意、低頻入口收進個人檔案或設定分組。
- `[ ]` 補一次完整 in-app browser 或 Playwright 視覺 QA，檢查 Inbox / Contacts / Channels / Automations / Analytics 的主流 SaaS 導航與 RWD 一致性。

## Latest - 2026-07-01 Product navigation IA polish

Current status:

- `[x]` 左側主選單不再顯示 AI、帳單、錢包、稽核紀錄等低頻入口。
- `[x]` `渠道` 主選單改名為 `設定`，保留既有 `/channels` route。
- `[x]` Billing 頁標題改成 `方案與用量`。
- `[x]` Profile menu 新增目前方案摘要與升級 / 管理方案 CTA。
- `[x]` Profile menu 集中設定、方案、分析、通知、AI、API、稽核與說明中心入口。
- `[x]` 移除 `進階功能`、`新增登入方式`、`Email 通知設定`、`排隊中` 這類容易讓人覺得半成品的入口。

Remaining:

- `[x]` Settings 頁第二輪已先把通知、AI、顯示設定改成更清楚的可用 / 受控開通 UX。
- `[ ]` 若要把 `/channels` route 正式改名為 `/settings`，需另外做 redirect / route alias / SEO / tests，不在本輪處理。

## Latest - 2026-07-01 Settings profile menu second pass

Current status:

- `[x]` Profile menu 的 `AI 設定` 不再直接撞 simple release 的 full-only `/ai-settings` route，改先導到 `/channels#ai-settings`。
- `[x]` `/channels#ai-settings` 在 simple release 顯示 `完整版測試站可設定` disabled UX，在 full release 顯示前往 AI 設定頁的連結。
- `[x]` 通知設定與顯示設定補上明確 disabled controls，不再只是靜態文字。
- `[x]` Playwright authenticated smoke 覆蓋 Settings disabled controls 與 profile menu AI anchor。

Remaining:

- `[ ]` 後續可把通知頻率、瀏覽器提醒、語言 / 主題選擇做成真正可編輯設定。
- `[ ]` API / 第三方整合仍是受控開通區塊，正式開放前需要另外補 API key 管理、權限與 audit。

## Latest - 2026-07-01 Marketing info page light SaaS polish

Current status:

- `[x]` Shared Templates / Help Center / API docs / Status page template now uses the light SaaS surface language instead of the old black-yellow sales-page treatment.
- `[x]` Public info-page CTAs now include visible focus states.
- `[x]` Long API / route list items wrap safely on narrow screens.
- `[x]` Source-level regression coverage prevents the oversized black-yellow treatment from returning.

Remaining:

- `[ ]` Run a future browser QA pass across `/templates`, `/help-center`, `/api-docs`, and `/status` to confirm visual consistency on mobile and desktop.

## Latest - 2026-07-01 Sequence form mobile disabled-state stabilization

Current status:

- `[x]` Sequence save state now derives from a normalized trimmed name.
- `[x]` Sequence name input now uses `onInput` in addition to controlled state so mobile smoke can reliably observe the disabled save state after clearing the field.
- `[x]` Source-level regression coverage guards the sequence save button / invalid-name wiring.

Remaining:

- `[ ]` Confirm GitHub full-release mobile smoke returns green after this stabilization PR merges.

## Latest - 2026-07-01 Public pricing page polish

Current status:

- `[x]` `/pricing` now uses `方案與價格` instead of an English `Pricing` eyebrow / metadata title.
- `[x]` Public plan cards now localize active contacts, message events, team seats, retention, and affiliate payout copy.
- `[x]` Pricing CTAs now distinguish free trial from paid plan selection and include visible focus states.
- `[x]` Source-level regression coverage prevents the public pricing page from drifting back into mixed English labels.

Remaining:

- `[ ]` Before public paid launch, run one browser QA pass across `/official`, `/pricing`, `/signup`, and the authenticated billing route to confirm the full visitor-to-trial path feels consistent.

## Latest - 2026-07-01 Inbox filter clarity polish

Current status:

- `[x]` Inbox mobile search 補上明確 label、autocomplete 與更清楚的 placeholder。
- `[x]` Inbox 篩選浮層補上 dialog 語意、關閉控制、說明文字與目前套用條件摘要。
- `[x]` Inbox 無結果空狀態會列出目前套用的篩選條件，避免使用者誤以為對話不見或功能壞掉。
- `[x]` Authenticated Inbox smoke 覆蓋上述搜尋、篩選與空狀態語意。

Remaining:

- `[ ]` 持續盤點 Inbox / Contacts / Channels / Automations / Analytics 是否仍有實際可點但未完成的控制項。
- `[ ]` 若後續要把自訂提醒、匯出、封鎖、更多對話操作做成可用功能，需補權限、audit 與資料保護設計。

## Latest - 2026-07-01 Channels disabled copy clarity polish

Current status:

- `[x]` Channels / Connect 不再用 `尚未開放` 作為 disabled 入口主文案，改成 `受控開通`。
- `[x]` 設定頁內的通知、稽核、顯示、序列、轉換事件、第三方整合 disabled controls 改成正式產品語意。
- `[x]` Channel visibility unit test 與 authenticated route smoke 已同步期待新文案。

Remaining:

- `[ ]` 若要把 TikTok / WhatsApp / Telegram 變成真正可用，需另開平台串接主題，補 OAuth / webhook / token / tenant isolation / QA。
- `[ ]` 若要開放 Email 通知、顯示語言、轉換事件，需要補 API、資料模型或設定儲存策略，不能只打開 UI。

## Latest - 2026-07-01 Remaining admin title localization

Current status:

- `[x]` AI 設定、分眾名單、Instagram 預設回覆頁面標題已改為繁中產品語意。
- `[x]` Admin-only 聯盟 / 提領頁面標題、權限提示與批次入口已改為繁中，降低半成品感。
- `[x]` Source guard test 覆蓋這些標題，避免再次退回英文內部工具字串。

Remaining:

- `[ ]` Admin-only 聯盟 / 提領頁仍保留深色內部工具卡片樣式；若後續要開放給營運人員長期使用，應另開一輪 admin console light-theme polish。
- `[ ]` 若要正式開放分眾 / AI 設定給 simple release，需要另補功能 gate、權限與 QA，不在本輪打開功能。

## Latest - 2026-07-01 Instagram channel action light-theme polish

Current status:

- `[x]` Channels 頁 Instagram profile refresh 按鈕改成白底 / amber 文案的亮色警示控制。
- `[x]` Instagram 動作區塊改成淡藍資訊面板，主要 CTA、次要連結與 disabled action button 都符合亮色設定頁。
- `[x]` Source guard test 擋住 `cyan-950`、`text-zinc-100`、`border-zinc-700` 等暗色內部工具樣式回歸。

Remaining:

- `[ ]` 後續若要真正開放抓取貼文、同步留言、更新長效權杖，需要繼續驗證 Meta 權限、token 狀態與 App Review 範圍。
- `[ ]` Channels 頁仍可再做完整瀏覽器視覺 QA，確認多帳號卡片、權限提醒與設定側欄在手機版沒有擠壓。

## Latest - 2026-07-01 Channel action product copy polish

Current status:

- `[x]` Instagram 動作區標題從 `功能已開始實作` 改成正式產品語氣 `Instagram 功能檢查`。
- `[x]` Instagram 動作區不再顯示 `disabled` 這類工程字眼，改成 `暫時停用`。
- `[x]` Channels Connect 頁面不再描述 `disabled 入口`，改為 `受控開通入口`。
- `[x]` Source guard test 防止這些半成品文案回歸。

Remaining:

- `[ ]` 後續可再用 in-app browser 針對 Channels / Connect 頁做完整視覺 QA，確認文案在手機與桌面版都不擠壓。

## Latest - 2026-07-01 Disconnect channel button light-theme polish

Current status:

- `[x]` Channels 頁解除綁定按鈕不再使用深色 danger 樣式，改成亮色頁面可讀的白底紅色 icon button。
- `[x]` 解除綁定錯誤訊息改成白底上可讀的深紅文字。
- `[x]` Source guard test 擋住 dark danger class 回歸。

Remaining:

- `[ ]` 解除綁定仍使用原生 confirm；這是破壞性動作可接受的最小安全確認，若要更精緻可另做 Dialog，但需避免降低誤刪保護。

## Latest - 2026-07-01 Profile menu IA fallback wording polish

Current status:

- `[x]` IG 帳號 metadata 不完整時，帳號下拉提示改為到 `設定` 重新讀取，不再回到舊的 `渠道` 語意。
- `[x]` Inbox simple-release 序列 disabled tooltip 改為 `Instagram 設定`，避免和主選單 `設定` 命名衝突。
- `[x]` 個人檔案選單補上鍵盤焦點、menu panel 關聯與語言 select name。
- `[x]` Source guard test 覆蓋 profile menu IA 與 settings wording。

Remaining:

- `[ ]` 後續若要真正新增 `/settings` route alias，需要另開路由相容性與 redirect / active nav 主題，避免影響既有 `/channels` 深連結。

## Latest - 2026-07-01 Preview deploy batching rule

Current status:

- `[x]` 專案文件已補上 Vercel Preview / build 額度提醒。
- `[x]` 小型 UI / 文案 / disabled UX 修正應先累積成同一主題閉環，再送 Preview。

Remaining:

- `[ ]` 如果後續真的需要更細的部署節流機制，可以再另做 runner / delivery gate，而不是把這件事藏在腦內忘掉。

## Latest - 2026-07-01 Local dev/test DB login split

Current status:

- `[x]` 已確認 `npm run dev` 使用 `DATABASE_URL`，不是 `TEST_DATABASE_URL`。
- `[x]` 已確認本專案 local Supabase config 的 DB port 是 `55322`，但目前 `.env.local` 的 dev DB 指向 `54322`，屬於另一個本機 Supabase project。
- `[x]` 已確認目前 dev DB 原本缺少 admin 帳號，並已用 `npm run admin:ensure` 補齊。
- `[x]` 已確認 `localhost:3041` login page 與 login API 可用。
- `[x]` 已補上本機 dev/test DB 分工文件，避免之後把 `DATABASE_URL` 與 `TEST_DATABASE_URL` 混在一起。

Remaining:

- `[ ]` 若要完全切回本專案 `55322` local Supabase DB，需要先建立 schema；本輪因限制不跑 migration / `db push`，所以沒有初始化該空 DB。
- `[ ]` 後續可另做本機 setup hardening：加入 redacted env doctor，直接提示 dev DB / test DB port 是否與 `supabase/config.toml` 一致。

## Latest - 2026-07-01 Local Supabase 55322 normalization SOP

Current status:

- `[x]` 已確認 `54322` 是另一個 local Supabase project，且目前 `.env.local` 的 dev / test URL 都還指向這顆 DB。
- `[x]` 已確認 `55322` 是本專案 `supabase/config.toml` 指定的 local Supabase DB。
- `[x]` 已將 `.env.local` 的 dev / test DB 指向切回 `127.0.0.1:55322`。
- `[x]` 已在 `55322` 完成本機 schema 初始化。
- `[x]` 已完成 admin seed 與 demo seed。
- `[x]` 已重啟 `localhost:3041` dev server，並確認 login page / login API 可用。
- `[x]` 已補上文件 SOP，說明切回 `55322` 時哪些步驟會建立 schema、哪些只會 seed admin、哪些會影響 Playwright 與 `TEST_DATABASE_URL`。

Remaining:

- `[ ]` `package.json` 目前把 `prisma:migrate` 指向 `db push`，名稱與實際行為不一致；後續可另做命名 / setup clarity 整理。
- `[x]` `prisma/seed.ts` 與 `scripts/ensure-e2e-admin.ts` 已改用專案共用 `loadProjectEnv()`，避免 `.env` 空值蓋住 `.env.local`。
- `[x]` `npm test` 已確認能在 `TEST_DATABASE_URL=127.0.0.1:55322` 上建立臨時 schema 並通過。
- `[x]` `npm run e2e:admin:ensure` 已確認能在 `55322` 建立 E2E fixtures。
- `[x]` Authenticated Playwright smoke 已確認 desktop / mobile 可登入並讀取 seeded routes。
- `[ ]` `npm test` 會先 `prisma db push`，後續可考慮再補文件或 guard，避免誤把它當成純 read-only 測試。

## Latest - 2026-07-01 Local test runner and Playwright DB verification

Current status:

- `[x]` `.env.local` 的 dev/test DB 都指向本專案 local Supabase `127.0.0.1:55322`。
- `[x]` `npm test` 通過，確認 Windows runner 與臨時 schema 流程目前穩定。
- `[x]` `npm run e2e:admin:ensure` 通過，確認 E2E admin / channel / contact / conversation fixtures 可建立。
- `[x]` `npm run test:e2e:inbox` 通過，確認 Inbox authenticated smoke 可在 desktop / mobile 使用 seeded data。
- `[x]` `npm run test:e2e:auth` 通過，確認 authenticated route smoke 可用。

Remaining:

- `[ ]` 後續產品功能修復可直接使用本機 `55322` 作為 dev/test baseline。
- `[ ]` 若要更嚴格隔離 dev 與 test，可另建立獨立 test DB port，避免 E2E fixtures 留在 dev DB。

## Latest - 2026-07-02 Legacy IG account switcher failure feedback

Current status:

- `[x]` 舊版 `IgAccountSwitcher` 的 IG 帳號切換不再靜默失敗。
- `[x]` `/api/account-scope` 回傳錯誤時會顯示「切換 Instagram 帳號失敗，請稍後再試。」或 API 回傳訊息。
- `[x]` 網路錯誤時會顯示「切換 Instagram 帳號失敗，請確認網路連線後再試一次。」。
- `[x]` 已補 source regression，避免舊版切換器回到無提示狀態。

Remaining:

- `[ ]` 若確認 `IgAccountSwitcher` 已完全不再被任何頁面使用，可後續移除 legacy component，降低維護面。
- `[ ]` Vercel Preview 目前遇到 build rate limit；後續小修應先累積成較大主題再送 PR。

## Latest - 2026-07-02 Automation delete confirmation dialog

Current status:

- `[x]` Automations 刪除流程不再使用原生 `confirm()`。
- `[x]` Overview list 與 editor sidebar 的刪除入口都會先打開頁內確認 dialog。
- `[x]` Dialog 會顯示要刪除的自動化名稱，並提醒先確認沒有正在使用中的留言或私訊活動。
- `[x]` Source regression 覆蓋 `DeleteAutomationDialog`、`role="dialog"` 與確認刪除按鈕。

Remaining:

- `[ ]` 後續可把 folder delete / sequence delete 等破壞性動作也逐步換成同一套確認 dialog pattern。
- `[ ]` 若要提供刪除後復原，需要先設計 soft-delete、restore 與 audit log，不在本輪打開。

## Latest - 2026-07-02 Segment delete confirmation dialog

Current status:

- `[x]` 分眾刪除流程不再使用原生 `confirm()`。
- `[x]` 分眾刪除會先打開頁內確認 dialog，並清楚說明不會刪除聯絡人。
- `[x]` Dialog 會提醒操作者先確認沒有排程中或準備中的廣播依賴該分眾。
- `[x]` Source regression 覆蓋 `SegmentDeleteDialog`、`role="dialog"`、`aria-modal="true"` 與確認刪除按鈕。

Remaining:

- `[ ]` `SequencesClient` 仍有序列刪除原生確認，可在下一輪套用同一 pattern。
- `[ ]` `JsonCrudClient` 是共用管理 CRUD，仍保留原生刪除確認；若後續確認使用者會頻繁接觸，應改成共用 confirmation dialog。


## [2026-07-02] QA Analysis Complete
- [x] Staging ���ҥ������ݨ�ݽ]�� (UI�@�P�ʻP�����s�ư�)
- [ ] Analytics �����Ϫ��� (�����u�ƶ���)


## Latest - 2026-07-02 Analytics Recharts 7-day message trend

Current status:

- `[x]` Analytics 最近訊息區塊已從文字說明改為 Recharts 折線圖。
- `[x]` 圖表使用後端 `messageTrend` 資料序列，不使用假資料。
- `[x]` 近 7 天訊息趨勢會套用目前 workspace / selected Instagram channel scope。
- `[x]` 圖表保留可讀摘要與空狀態說明，避免只有 SVG 視覺而沒有文字脈絡。

Remaining:

- `[ ]` 後續可再補 Automations / Broadcasts 的小型趨勢視覺，但應等真實事件資料來源穩定後再做。
- `[ ]` 若要更精準支援使用者時區，可後續加入 workspace timezone 設定；本輪先用 UTC calendar day 做穩定聚合。

## Latest - 2026-07-02 Dashboard release-aware recent message empty state

Current status:

- `[x]` Dashboard 最近訊息空狀態不再一律導向測試工具。
- `[x]` Simple release 會依 IG 連線狀態導向 Inbox 或 Channels connect。
- `[x]` Full release 仍保留 mock tester CTA，適合 QA / seeded workflow。
- `[x]` 已補 source regression，避免 simple release 再出現錯誤 CTA。

Remaining:

- `[ ]` 後續可用瀏覽器逐頁檢查 Dashboard / Inbox / Analytics 的 RWD 空狀態與 CTA 位置。

## Latest - 2026-07-02 Dashboard recent automation empty-state CTA

Current status:

- `[x]` Dashboard 最近自動化空狀態不再只是純文字提示。
- `[x]` 空狀態現在提供 `建立自動化` CTA，讓使用者可以直接進入下一步。
- `[x]` Focused regression 與 mobile authenticated smoke 已確認 Dashboard / Analytics / Inbox 相關路由沒有本輪新增問題。

Remaining:

- `[ ]` 後續可再用瀏覽器完整 QA Dashboard / Inbox / Analytics 的桌機與手機視覺細節，但目前沒有新增 production launch gate。

## Latest - 2026-07-02 Dashboard / Inbox / Contacts / Analytics path closure

Current status:

- `[x]` Dashboard 帳號連線卡片已改成以目前 Instagram scope 與下一步 CTA 為主，不再混入誤導性的方案用量文案。
- `[x]` Contacts 空狀態現在能分辨「整個 workspace 還沒有聯絡人」與「目前選定的 Instagram 帳號還沒有聯絡人」。
- `[x]` Analytics 最近訊息 / 最近自動化空狀態現在都有直接 CTA，而不是把使用者留在死巷子。
- `[x]` 左側 IG 帳號切換器 trigger 現在會顯示副標，multi-account / partial-metadata 狀況更容易辨識。
- `[x]` Authenticated Playwright smoke 已覆蓋 Dashboard -> Inbox -> Contacts -> Analytics 這條主要使用路徑的 scope 與空狀態引導。

Remaining:

- `[ ]` Automations 仍是下一輪最值得切入的可販售缺口，尤其是 scope clarity、空狀態引導與破壞性操作 dialog 一致性。
- `[ ]` Billing / Referral 仍需要收斂成更完整的可販售制度與頁面路徑，不在本輪處理。
- `[ ]` 全量 `npm run lint` 目前仍被 pre-existing 的 `AI_TEAM/scripts/qa-staging.js` CommonJS 寫法卡住；本輪變更檔案的 targeted ESLint 已通過。

## Latest - 2026-07-02 Final release QA destructive-action closeout

Current status:

- `[x]` Channels 解除綁定不再使用原生 `window.confirm()`，改成頁內確認 dialog，並說明會移除相關聯絡人、對話與訊息。
- `[x]` Admin 帳單退款 / 推薦折抵沖回不再使用原生 `window.confirm()`，改成頁內確認 dialog，並明確提示不會自動呼叫 PayUNI 退款。
- `[x]` 共用 JSON CRUD 刪除不再使用原生 `confirm()`，改成頁內確認 dialog，避免管理頁看起來像臨時工具。
- `[x]` 序列刪除不再使用原生 `confirm()`，並提示若只是暫停應使用停用序列。
- `[x]` 已新增 final release QA checklist、release checklist、QA report 與 manual QA script。

Remaining:

- `[ ]` Final QA 後仍需跑完整人工瀏覽器 QA，尤其是 Staging 的 mobile RWD、PayUNI Sandbox 與 Meta OAuth reviewer-safe path。
- `[ ]` 若未來要提供刪除復原，需要先設計 soft-delete、restore 與 audit log；本輪只收斂 destructive confirmation UX。

## Latest - 2026-07-02 Final release QA validation update

Current status:

- `[x]` `npm run lint` passed.
- `[x]` `npm run build` passed.
- `[x]` `npm test` passed through the Windows batch rerun safeguard.
- `[x]` Auth, Inbox, and Contacts Playwright smoke passed after refreshing local E2E admin fixtures.
- `[x]` React Flow CSS is now imported from the root layout instead of only through `globals.css`.

Remaining:

- `[ ]` Simple-release smoke was skipped by its current local guard; it should be verified in an environment configured for simple-release smoke before public launch.
- `[ ]` Automations route still logs a React Flow style warning during auth smoke; UI smoke passes, but this should be handled in the next automation editor polish pass.

## Latest - 2026-07-02 Automations React Flow editor polish

Current status:

- `[x]` Automations auth smoke no longer triggers the React Flow "styles not loaded" warning from the editor canvas.
- `[x]` Root cause was a local `.react-flow__pane { z-index: 0; }` override rather than a missing `@xyflow/react/dist/style.css` import.
- `[x]` The editor canvas now has a dedicated smoke hook (`automation-flow-canvas`) and a focused Playwright spec guarding style load, canvas visibility, and browser-console regressions.
- `[x]` `npm run lint` no longer fails when `test-results/` or `playwright-report/` are absent.

Remaining:

- `[ ]` The next Automations pass should focus on higher-level editor/product polish: mobile expectations, empty-state teaching, and any remaining controlled-open feature wording.
- `[ ]` Simple-release smoke still needs a correctly configured local simple-release environment before it can be counted as a full local pass.

## Latest - 2026-07-02 Automations product closeout

Current status:

- `[x]` Sequence, segment, automation, and editor node destructive actions now use in-app confirmation patterns instead of native or instant destructive actions.
- `[x]` Automation editor node deletion now opens a dedicated `刪除流程節點？` dialog and explains that deletion affects the current draft until saved.
- `[x]` Mobile Automation editor now shows a clear canvas limitation notice, so users understand drag/connect editing is desktop/tablet-oriented while mobile can still configure, preview, and save.
- `[x]` The disabled `更多操作` editor control now has visible gated wording instead of appearing as a bare icon-only dead control.
- `[x]` Focused Playwright smoke covers React Flow style loading, node-delete confirmation, and mobile canvas guidance.

Remaining:

- `[ ]` Simple-release smoke still needs a correctly configured local simple-release environment before it can be counted as a full local pass.
- `[ ]` A future browser QA pass should inspect Staging Automations on real mobile sizes after this PR is deployed to Preview.

## Latest - 2026-07-02 Sequence name input CI stability follow-up

Current status:

- `[x]` Sequence name input now has a native `input` / `change` synchronization guard in addition to React handlers.
- `[x]` The focused desktop Chromium authenticated smoke for Sequence disabled states passes locally after refreshing E2E admin fixtures.

Remaining:

- `[ ]` PR CI should rerun full-release-auth-smoke and confirm the desktop Sequence disabled-state flake is gone.

## Latest - 2026-07-02 Automations / Sequences / Segments closeout follow-up

Current status:

- `[x]` Sequence draft step removal now uses an in-app confirmation dialog instead of immediately removing the step.
- `[x]` The confirmation copy explains that removal only changes the current draft until the sequence is saved.
- `[x]` Authenticated Playwright smoke now covers sequence step removal confirmation and Segments create/delete clarity.
- `[x]` Source regression coverage prevents Sequences from falling back to direct `removeStep(index)` on click.

Remaining:

- `[ ]` Staging mobile browser QA should still inspect Automations / Sequences / Segments after Preview deployment.
- `[ ]` If future sequence step editing grows more complex, consider an undo toast for draft-only operations.

## Latest - 2026-07-02 Automations / Sequences / Segments mobile full-flow QA

Current status:

- `[x]` Automations template, folder creation, automation delete, and node delete dialogs now have explicit mobile scroll containment and test hooks.
- `[x]` Sequences delete and draft step removal dialogs now have mobile scroll containment and Playwright assertions against horizontal overflow.
- `[x]` Segments delete confirmation dialog now has mobile scroll containment and Playwright assertions against horizontal overflow.
- `[x]` Sequences editable controls have more consistent focus-visible affordances for keyboard users.

Remaining:

- `[ ]` After this reaches Preview, run a real browser mobile QA pass against Automations / Sequences / Segments to catch device-specific keyboard and viewport quirks.
- `[ ]` Simple-release smoke still needs a correctly configured local simple-release environment before it can be counted as a full local pass.

## Latest - 2026-07-02 Billing / PayUNI Sandbox / referral credit UX QA

Current status:

- `[x]` Billing checkout CTA now clearly distinguishes PayUNI Sandbox from production charging.
- `[x]` Referral credit public copy now consistently describes 7-day pending observation, 30-day expiry, no cash-out, and refund cancellation / clawback.
- `[x]` Wallet now explains refund-driven cancellation and clawback in the ledger guidance.
- `[x]` Admin invoice refund dialog is mobile scroll-safe and explicitly says it does not refund credit cards or call PayUNI automatically.
- `[x]` Admin payout review copy now states approve / reject does not trigger bank transfer, payment gateway transfer, or cash payout.

Remaining:

- `[ ]` PayUNI production go-live remains blocked until merchant approval, controlled production enablement, first low-value live smoke, callback/idempotency evidence, and refund/settlement owner sign-off.
- `[ ]` Referral credit v1 still needs a Preview/Staging browser QA pass with real sandbox checkout and refund simulation evidence before paid launch.

## Latest - 2026-07-02 Prepaid onboarding referral credit clarity

Current status:

- `[x]` Signup invitation links now surface the `ref` code in the form instead of silently hiding it.
- `[x]` Google signup preserves the effective referral code from the invitation link or manual field.
- `[x]` Public Pricing now describes referral credits as non-cash bill credits, not affiliate payout.
- `[x]` Pricing explains no cash-out, no transfer, 7-day refund observation, 30-day usage window, and invoice reduction to 0.

Remaining:

- `[ ]` Preview / Staging browser QA should still exercise the full public path: Pricing -> Signup with `?ref=` -> Billing Sandbox -> Referrals / Wallet copy.
- `[ ]` PayUNI production go-live remains a separate manual gate.

## 2026-07-03 - Billing custom-plan disabled UX polish

Current status:

- `[x]` Agency / custom-sales checkout now shows a visible disabled reason instead of relying only on hover `title`.
- `[x]` The disabled checkout reason is connected with `aria-describedby`, so touch/mobile and assistive-tech users can understand why the CTA is unavailable.
- `[x]` Billing source-level coverage now guards the custom-plan disabled copy.
- `[x]` Affiliate controlled-payment disabled CTA now has an explicit described-by reason and clarifies it does not submit a payment request.
- `[x]` Referrals simple-release view now explains that the Wallet ledger is a full-release surface instead of silently hiding the link.
- `[x]` Sequences save / subscribe disabled reasons are now connected with `aria-describedby` instead of being only adjacent helper copy.
- `[x]` AI Settings model test / refresh disabled states now expose visible helper copy and `aria-describedby` when API keys are missing.
- `[x]` Instagram profile refresh status text is now connected to the refresh control with `aria-describedby`.
- `[x]` Contacts empty-state disabled actions now show their disabled reason visibly instead of relying only on hover titles.

Remaining:

- `[ ]` PayUNI production go-live remains a separate manual gate; local product polish does not deploy or switch gateway mode.
- `[ ]` Continue local-mode product sweeps for any remaining visible-but-unusable Billing / Wallet / Referral controls.

## Latest - 2026-07-02 New-user activation path empty-state QA

Current status:

- `[x]` Dashboard empty CTAs have visible focus treatment and decorative arrow icons are hidden from assistive tech.
- `[x]` Inbox zero-conversation state now guides users to connect Instagram, return to Dashboard, or prepare contact tags instead of showing only filter reset UX.
- `[x]` Inbox filtered-empty state still preserves the clear-filter path.
- `[x]` Automations first-run empty state now offers direct CTA paths to create an automation or inspect basic flows.
- `[x]` Contacts empty-state CTAs have visible focus rings.

Remaining:

- `[x]` A Preview / Staging browser QA pass now exercises a truly empty workspace with a fresh staging tenant on desktop/mobile.
- `[ ]` Meta App Review, PayUNI production go-live, and final production deploy remain separate manual gates.

## Latest - 2026-07-02 Empty workspace activation smoke

Current status:

- `[x]` Added an isolated `empty-e2e-workspace` fixture that uses `TEST_DATABASE_URL` only.
- `[x]` Added a repeatable Playwright smoke for Dashboard -> Channels connect -> Inbox empty -> Contacts empty -> Automations empty.
- `[x]` Dashboard no-data CTA now sends a workspace with zero connected Instagram accounts to `/channels/connect` before suggesting mock tester flows.
- `[x]` Local validation passed for the focused empty-workspace Chromium smoke.

Remaining:

- `[x]` Ran the same empty-workspace path on Preview / Staging with a real empty test tenant before public paid launch.
- `[ ]` Keep Production deployment and Production DB out of this test path unless a separate controlled launch runbook explicitly authorizes them.

## Latest - 2026-07-03 Reviewer-safe staging remote demo-data lane

Current status:

- [x] Root cause is confirmed: reviewer synthetic inbound on staging was being written into a mock channel, while Inbox / Contacts reviewer surfaces were scoped to enabled Instagram channels only.
- [x] Deployed authenticated /api/webhooks/mock path now prefers the selected Instagram channel, or the single enabled Instagram channel in the workspace, before falling back to mock.
- [x] Added regression coverage for selected-Instagram routing and existing-Instagram persistence.
- [x] Cleaned up existing Next.js 16 route-export blockers that would otherwise fail staging build verification for this lane.

Remaining:

- [ ] Push this staging-only fix through the staging branch and confirm staging.carry-digital-nomad.in.net/mock-tester synthetic reviewer traffic becomes visible in staging Inbox and Contacts.
- [ ] After UI confirmation, update the Meta reviewer staging SOP to mark connected-channel plus remote Inbox / Contacts evidence as recordable.


## Latest - 2026-07-03 Empty workspace activation CTA clickthrough

Current status:

- `[x]` Contacts first-run CTA now matches Dashboard / Inbox and routes to `/channels/connect`.
- `[x]` Empty workspace smoke now clicks through Dashboard, Inbox, Contacts, and Automations CTAs on desktop and mobile instead of only checking hrefs.
- `[x]` Automations empty state smoke confirms “新增自動化” opens the template dialog and “查看基礎流程” switches to the basic-flow surface.

Remaining:

- `[ ]` Keep Production deployment and Production DB out of this test path unless a separate controlled launch runbook explicitly authorizes them.
- `[ ]` Meta App Review, PayUNI production go-live, and final controlled Production launch remain separate manual gates.

## Latest - 2026-07-03 Channels connect card accessibility polish

Current status:

- `[x]` Connectable platform cards now have visible keyboard focus treatment.
- `[x]` Connect / disabled platform cards stack on mobile and use row layout on wider screens.
- `[x]` Decorative platform icons no longer expose technical icon IDs to assistive technology.

Remaining:

- `[ ]` Continue product walkthroughs for any remaining visible-but-unusable controls in onboarding, Inbox, Contacts, Automations, Billing, and Referrals.

## 2026-07-03 - Activation follow-up accessibility polish

- 已完成：Social connect CTA/link focus states、decorative icons、Inbox post-connect icon-only actions accessibility。
- 驗證：focused Vitest 與 Inbox authenticated Playwright smoke 通過。
- 下一步：若沒有人工阻塞，繼續檢查新使用者啟用路徑後段的 mobile/RWD 與 Dashboard/Inbox/Contacts/Automations 空狀態一致性。

## 2026-07-03 - PR #136 CI smoke stabilization

- 已完成：Automations mobile auth smoke 不再依賴 role lookup 競態，改用 template dialog 與 stable test id 驗證。
- 驗證：test:e2e:auth、lint、build、npm test 通過。

## 2026-07-03 - Pricing -> Signup continuity

- 已完成：公開方案頁會把 `plan` 意圖保留到 `/signup`，不再讓使用者選完方案後像重新開始。
- 已完成：Signup 顯示目前選定方案、PayUNI Sandbox 提醒與返回方案頁連結。
- 已完成：新增 public Playwright smoke，實際驗證 `/pricing -> /signup?plan=pro` 的承接路徑。
- 下一步：繼續檢查首次付費前體驗是否還有 CTA 落差、simple/full release 語意混亂，優先看 Pricing / Signup / Billing 的連續性。

## 2026-07-03 - Controlled financial surface clarity

- 已完成：`Affiliate` 在受控聯盟關閉時，會明確導回 `推薦活動 / 折抵金錢包 / 方案與用量`，不再像卡住的死路。
- 已完成：`Wallet` 的正式下一步 CTA 改成固定可見，而不是只在完全空白時才出現。
- 已完成：authenticated Playwright smoke 驗證金融面 CTA 在 desktop/mobile 都有正確 href。
- 下一步：回到 onboarding / empty workspace 主線，繼續檢查新使用者從 Dashboard -> Channels -> Inbox -> Contacts -> Automations 是否還有 CTA 斷點。

## 2026-07-03 - Contacts mobile activation header polish

- 已完成：Contacts mobile header actions 可換行、focus-visible 可見、空 workspace activation smoke 覆蓋 desktop/mobile。
- 下一步：若沒有人工阻塞，繼續檢查 Dashboard/Inbox/Automations 的 mobile CTA 與 disabled UX 是否仍有擠壓或半實作入口。

## 2026-07-03 - Sequences save disabled reason CI stabilization

- 已完成：Sequences 建立表單在 hydration 完成時會同步目前 input DOM value，避免 mobile smoke 在清空名稱後看到可按但無 title 的「建立序列」狀態。
- 下一步：重新跑 CI full-release-auth-smoke，確認 Sequences disabled UX 在 desktop/mobile 都穩定。

## 2026-07-03 - Inbox composer disabled reason polish

- 已完成：Inbox 回覆/備註 composer 在空內容時顯示明確 disabled reason、title 與 aria-describedby，不再只是灰色不可按。
- 下一步：繼續檢查 Inbox / Dashboard / Automations 是否還有可見但不可理解的 disabled controls。

## 2026-07-03 - Contacts / Inbox first-run disabled UX cleanup

- 已完成：Contacts 在沒有任何可用聯絡人時，停用「建立分眾」並提示先連接 IG、匯入資料或調整篩選，避免建立 0 人分眾造成誤解。
- 已完成：Inbox 手機版未選對話時，「訊息內容 / 聯絡人」pane 會提供 title 與 `aria-describedby`，不再只是靜默灰掉。
- 驗證：focused Vitest、empty workspace activation smoke、Contacts / Inbox authenticated smoke 皆通過。
- 下一步：若沒有人工阻塞，繼續檢查 Dashboard / Analytics / Automations 的 first-run CTA、mobile RWD 與 disabled UX 是否仍有可見但不可理解的控制項。

## 2026-07-03 - Analytics CTA focus and smoke anchor polish

- 已完成：Analytics state banner action、empty-state CTA 與 full-release broadcast action 補齊 keyboard-visible focus ring。
- 已完成：Analytics 主要 CTA 補穩定 test id，後續 smoke / browser QA 更容易鎖定。
- 已完成：Analytics CTA decorative icons 補 `aria-hidden`，降低輔助科技噪音。
- 下一步：若沒有人工阻塞，切到 Dashboard / Automations / Billing 的 mobile CTA 密度與 remaining disabled UX 掃描。

## 2026-07-03 - Billing checkout CTA focus polish

- 已完成：Billing 方案 checkout 主按鈕補 `hover` 與 `focus-visible` ring，維持 PayUNI Sandbox / production gate 文案不變。
- 已完成：focused billing source test 與 authenticated billing smoke 通過。
- 下一步：若沒有人工阻塞，繼續檢查 Referrals / Wallet / Admin financial surfaces 的 mobile CTA 密度與 disabled UX。

## 2026-07-03 - Referrals / Wallet / Affiliate next-step CTA focus polish

- 已完成：Referrals、Wallet、Affiliate 中導回正式主線的主要 CTA 補齊 keyboard-visible focus ring。
- 已完成：focused tests 與 authenticated desktop/mobile smoke 通過。
- 下一步：若沒有人工阻塞，繼續掃 Admin financial surfaces 或回到 Automations / Dashboard 的剩餘 mobile CTA 與 disabled UX。

## 2026-07-03 - Admin financial destructive action confirmation

- 已完成：Admin payouts 的 `核准進入對帳 / 退回申請` 從直接 POST 表單改為確認 Dialog。
- 已完成：Dialog 明確標示內部對帳、非自動匯款、非 PayUNI 付款，降低營運人員誤操作風險。
- 已完成：focused test 覆蓋 Dialog、`aria-modal`、不使用 `window.confirm`。
- 下一步：若沒有人工阻塞，繼續檢查 Admin invoices / payout batches 的 mobile table density，或切回 Automations / Dashboard 剩餘產品缺口。

## 2026-07-03 - Dashboard action keyboard focus polish

- 已完成：Dashboard 頂部 CTA、帳號連線卡、下一步清單、快速自動化卡與次要測試工具 CTA 補齊 keyboard-visible focus ring。
- 已完成：Dashboard 主要 CTA 裝飾 icon 補 `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續檢查 Automations / Sequences / Segments 的 mobile CTA 與 destructive action 交互。

## 2026-07-03 - Sequences / Segments mobile destructive dialog polish

- 已完成：Sequences 列表 `編輯 / 刪除` 與編輯取消補 keyboard-visible focus ring。
- 已完成：Sequence delete、Sequence step remove、Segment delete Dialog footer 改成手機版不擠壓的直向排列。
- 下一步：若沒有人工阻塞，繼續檢查 Inbox / Contacts 詳情互動或 Channels connected-channel evidence lane 的剩餘 product gap。

## 2026-07-03 - Contact detail tag control disabled UX polish

- 已完成：聯絡人詳情頁的標籤管理在沒有可新增標籤時，會顯示明確 disabled reason，並連到 selector / button 的 `aria-describedby`。
- 已完成：詳情頁取消、儲存、新增標籤、移除標籤補齊 keyboard-visible focus treatment；移除標籤按鈕也調整為更適合手機觸控的尺寸。
- 下一步：若沒有人工阻塞，繼續檢查 Contacts list / Inbox detail / Channels connected-channel 的 remaining visible-but-unusable 或 mobile CTA 問題。

## 2026-07-03 - Inbox focus affordance polish

- 已完成：Inbox header、reminder menu、reply/note tabs、composer、sidebar filters、mobile chips 與 contact side panel controls 補齊 keyboard-visible focus treatment。
- 已完成：新增 `tests/inbox-focus-affordances.test.ts`，並通過 Inbox authenticated desktop/mobile smoke。
- 下一步：若沒有人工阻塞，繼續切到 Channels connected-channel / reviewer-safe staging lane，或回到 Contacts list advanced filtering / mobile bulk actions 的細節掃描。

## 2026-07-03 - Channels Instagram action focus polish

- 已完成：Instagram 功能檢查卡的自動化 / 預設回覆連結與 action buttons 補齊 keyboard-visible focus treatment。
- 已完成：Instagram profile refresh button 補齊 amber focus ring，維持 safe error redaction 與 token/permission disabled reason 不變。
- 下一步：若沒有人工阻塞，繼續回到 onboarding / empty workspace full-flow 或 Billing / Referrals 的 mobile CTA 密度掃描。

## 2026-07-03 - AI settings controls focus polish

- 已完成：AI 設定頁的測試模型、儲存設定、抓取最新模型、API Key 儲存與 CLI 連接建議按鈕補齊 keyboard-visible focus treatment。
- 已完成：AI 設定頁裝飾 icon 補 `aria-hidden`，維持 API Key 加密儲存與 local CLI bridge 邏輯不變。
- 下一步：若沒有人工阻塞，繼續檢查 Profile / Settings / Help Center 的 remaining IA 或回到 Billing / Referrals mobile CTA 掃描。

## 2026-07-03 - Profile read-only affordance cleanup

- 已完成：個人檔案頁的基本資料從 readonly input 改為唯讀資訊列，避免使用者把不可編輯欄位誤認成壞掉的表單。
- 已完成：「新增平台帳號」CTA 補齊 keyboard-visible focus treatment，Profile 頁裝飾 icon 補 `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續掃 Help Center / Settings low-frequency pages，或切回 Inbox / Contacts / Automations 的剩餘 mobile CTA 與 disabled UX。

## 2026-07-03 - Channels settings link and disabled UX polish

- 已完成：Channels 設定側欄 anchor、Instagram 權限外連、方案頁與 AI 設定連結補齊 keyboard-visible focus treatment。
- 已完成：Channels 共用 disabled control 現在即使沒有自訂 reason，也會顯示清楚的受控開通說明。
- 下一步：若沒有人工阻塞，繼續檢查 Help Center / public info pages 的 CTA consistency，或切回 Inbox / Contacts / Automations 剩餘產品路徑。

## 2026-07-03 - Help center actionable onboarding copy

- 已完成：說明中心移除 placeholder-like「這裡放」語氣，改成 Dashboard / Channels / Inbox / Contacts 對齊的新使用者啟用路徑。
- 已完成：說明中心主 CTA 直接導向 `/channels/connect`，並新增 desktop/mobile smoke。
- 下一步：若沒有人工阻塞，切回產品核心頁面做 Inbox / Contacts / Automations 剩餘 visible-but-unusable 掃描，或整理本機 commits 等待後續批次交付。

## 2026-07-03 - Contacts filter and batch action focus polish

- 已完成：Contacts 篩選彈窗、批次操作工具列與聯絡人列連結補齊 keyboard-visible focus treatment。
- 已完成：Contacts source-level guard 與 authenticated desktop/mobile smoke 通過。
- 下一步：若沒有人工阻塞，繼續掃 Inbox composer / contact side panel 或 Automations editor mobile 仍可能存在的細節缺口。

## 2026-07-03 - Channel disconnect dialog focus polish

- 已完成：解除 Instagram 綁定 Dialog 的 destructive button、取消/確認按鈕與 mobile footer 補齊可操作性。
- 已完成：Channel client feedback focused test 與 Channels authenticated desktop/mobile smoke 通過。
- 下一步：若沒有人工阻塞，繼續掃 Knowledge Base / Tags / Broadcasts 等低頻頁面，或回到 Automations editor mobile 的剩餘交互。

## 2026-07-03 - Broadcast destructive action dialog polish

- 已完成：Broadcasts 刪除操作改為 in-app confirmation dialog，不再直接執行 DELETE。
- 已完成：建立草稿、預覽、排程、刪除與 dialog 操作補齊 keyboard-visible focus treatment。
- 下一步：若沒有人工阻塞，繼續掃 Tags / Knowledge Base 的 JSON CRUD 體驗，或回到 Dashboard / Inbox / Contacts 的完整空 workspace 啟用路徑。

## 2026-07-03 - Tags and knowledge base CRUD polish

- 已完成：共用 `JsonCrudClient` 補空狀態、mobile-friendly delete dialog footer 與 keyboard-visible focus treatment。
- 已完成：Tags / Knowledge Base 預設新增範本改成正式產品語氣，避免 `new-tag` 與 placeholder 文案。
- 下一步：若沒有人工阻塞，繼續回到完整空 workspace 啟用路徑，或掃 Admin / low-frequency financial surfaces 的 remaining disabled UX。

## 2026-07-03 - Mobile navigation focus polish

- 已完成：手機版主選單的開啟、關閉與 nav links 補齊 keyboard-visible focus treatment。
- 已完成：Mobile nav decorative icons 補 `aria-hidden`，維持既有 IA 與 release-mode nav filtering 不變。
- 下一步：若沒有人工阻塞，繼續掃完整 onboarding path 的 browser smoke，或回到 Billing / Referrals / Admin financial surfaces 做剩餘 mobile polish。

## 2026-07-03 - OAuth fallback control focus polish

- 已完成：Telegram token fallback form 補 input/button focus treatment 與 inline error status。
- 已完成：已連接帳號重新同步 Channel 按鈕補 focus ring 與 decorative icon `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續檢查 OAuth / Connect 頁面在手機版的實際瀏覽器 smoke，或切回完整新使用者啟用路徑。

## 2026-07-03 - Admin payout batch create confirmation

- 已完成：`/admin/payouts/batches` 的「產生對帳批次」改成先顯示確認 Dialog，不再讓內部高風險操作一鍵提交。
- 已完成：Dialog 文案明確標示不會執行銀行匯款、PayUNI 付款或現金提領，只建立內部對帳批次。
- 下一步：若沒有人工阻塞，繼續掃 Admin financial surfaces / Wallet / Billing 的 mobile smoke，或切回新使用者首次啟用路徑。

## 2026-07-03 - Dashboard referral credit label alignment

- 已完成：Dashboard feature-gated `affiliate` label 改為「推薦折抵」，與非現金推薦制度 v1 對齊。
- 下一步：若沒有人工阻塞，繼續掃 Dashboard / Billing / Referrals 之間的文案一致性與 mobile smoke。

## 2026-07-03 - Contact tag create dialog accessibility polish

- 已完成：Contacts / Inbox 共用的新增標籤彈窗補齊色彩選擇、色票、取消與建立按鈕的 keyboard-visible focus treatment。
- 已完成：新增標籤錯誤訊息補 `role="alert"`，避免失敗時只靠靜態文字。
- 下一步：若沒有人工阻塞，繼續掃 Contacts 詳情頁 / Inbox contact side panel 的 tag 與 custom field mobile smoke。

## 2026-07-03 - Inbox assignee icon accessibility polish

- 已完成：Inbox 對話指派 select 旁的裝飾 `ChevronDown` 補 `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續掃 Inbox contact side panel 的 mobile overflow / disabled UX，或切回 Automations editor。

## 2026-07-03 - Reviewer-safe local rehearsal helper

- 已完成：新增 `npm run e2e:reviewer:ensure`，只針對 `TEST_DATABASE_URL` 建立 reviewer-safe 本機演練資料，包含獨立 workspace、contact、conversation 與 automation draft。
- 已完成：Meta reviewer demo data runbook 改為優先使用 reviewer-safe labels 進行本機 rehearsal，而不是直接沿用 `E2E` 命名。
- 已完成：新增 `npm run test:e2e:reviewer`，把 Dashboard -> Channels -> Inbox -> Contacts -> Automations 的 reviewer rehearsal 串成可重跑 smoke。
- 下一步：若沒有人工阻塞，將這組 smoke 對照未來真正 reviewer-safe staging tenant，再補一份實機驗證 SOP。

## 2026-07-03 - Meta App Review evidence package alignment

- 已完成：Meta App Review 文件重新對齊目前正確 app、callback path、webhook configured 狀態、reviewer-safe staging evidence 與 Hold/Go 判斷。
- 已完成：文件明確標示可錄製 evidence 與仍需人工完成的 reviewer-safe remote / live webhook proof。
- 下一步：若要進入真實送審，先完成安全錄製、截圖 redaction、reviewer credential handoff，並由人工確認 Meta Dashboard 權限狀態；送審前仍不可自動 Submit。

## 2026-07-03 - Referrals empty state CTA polish

- 已完成：推薦紀錄空狀態補上「查看方案與用量」CTA，讓新使用者可直接確認待確認 / 可用折抵與方案安排。
- 已完成：Full release 下空狀態額外提供折抵金錢包入口；simple release 維持只在推薦活動與方案頁呈現折抵規則。
- 下一步：若沒有人工阻塞，繼續掃 Billing / Wallet / Profile plan summary 的空狀態與 mobile CTA，或回到 Inbox / Contacts 的剩餘細節。

## 2026-07-03 - Inbox and Contacts selection control accessibility polish

- 已完成：Inbox 全選 checkbox 在沒有可選對話時補停用原因，並補齊鍵盤焦點樣式。
- 已完成：Contacts 表格全選與列選取 checkbox 補齊 keyboard-visible focus treatment。
- 下一步：若沒有人工阻塞，繼續掃 Contacts detail / Inbox side panel 的 mobile overflow，或切到 Automations editor mobile smoke。

## 2026-07-03 - Automation editor action polish

- 已完成：Automation editor 的預覽 / 儲存按鈕與列表刪除 icon 補齊 keyboard-visible focus treatment。
- 已完成：刪除節點與刪除自動化 Dialog footer 改成 mobile-friendly 排版，降低手機誤觸風險。
- 下一步：若沒有人工阻塞，繼續掃 Sequences / Segments 的 mobile smoke 或切回 Billing / Wallet 的剩餘空狀態。

## 2026-07-03 - Analytics decorative icon accessibility polish

- 已完成：Analytics simple-release broadcast gate 與 error banner 的裝飾 icon 補 `aria-hidden`，避免輔助工具重複朗讀。
- 下一步：若沒有人工阻塞，繼續掃 Dashboard / Analytics / Billing 的 browser smoke，或切回真正空 workspace 啟用路徑。

## 2026-07-03 - Admin payout CSV export confirmation

- 已完成：`/admin/payouts/batches` 的「下載對帳 CSV」改為受控確認 Dialog，不再讓內部敏感資料一鍵直接下載。
- 已完成：Dialog 明確列出批次 ID、筆數、總金額，並說明不會執行銀行匯款、PayUNI 付款或現金提領。
- 下一步：若沒有人工阻塞，繼續掃 Billing / Wallet / Referrals / Admin financial surfaces 的 mobile smoke，或切回新使用者啟用路徑。 

## 2026-07-03 - Billing referral credit CTA focus polish

- 已完成：Billing 推薦折抵區的「查看推薦活動」與「查看折抵明細」CTA 補齊 keyboard-visible focus treatment。
- 下一步：若沒有人工阻塞，繼續掃 Billing / Wallet / Referrals 的 mobile smoke，或切回 Dashboard / Inbox / Contacts 的新使用者路徑。

## 2026-07-03 - Inbox filter panel focus polish

- 已完成：Inbox 篩選面板內的 select、checkbox、重設、完成與關閉控制補齊 keyboard-visible focus treatment。
- 下一步：若沒有人工阻塞，繼續掃 Inbox contact side panel / Contacts detail 的 mobile overflow，或切回 Channels / Connect reviewer-safe UX。

## 2026-07-03 - Contacts create-segment dialog polish

- 已完成：Contacts 建立分眾 Dialog 補齊關閉按鈕 focus treatment、mobile-friendly footer 排版與 decorative icon `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續掃 Contact detail / Inbox side panel 的 tag 與 custom field mobile smoke。

## 2026-07-03 - Contact detail toast alert semantics

- 已完成：Contact detail 錯誤 toast 改用 `role="alert"`，成功 toast 維持 `role="status"`。
- 下一步：若沒有人工阻塞，繼續掃 Automations / Sequences / Segments 的 mobile smoke，或切回 Billing / Wallet 檢查剩餘 CTA。

## 2026-07-03 - Automations empty-state header CTA regression fix

- 已完成：Automations 空狀態 / 無符合篩選結果時，header「新增自動化」主要 CTA 仍保持可見，避免新使用者找不到建立入口。
- 已完成：header CTA 補齊 keyboard-visible focus treatment，裝飾 icon 補 `aria-hidden`。
- 下一步：若沒有人工阻塞，繼續掃 Automations / Sequences / Segments 的 mobile full-flow，或切回新使用者首次啟用路徑。

## 2026-07-03 - Profile menu logout error alert semantics

- 已完成：我的個人檔案展開選單的登出失敗提示改用 `role="alert"`，讓錯誤狀態能被輔助工具即時感知。
- 下一步：若沒有人工阻塞，繼續掃 Profile / Settings / Billing 的 account-level CTA，或切回 Inbox / Contacts mobile smoke。

## 2026-07-03 - Instagram account switch error alert semantics

- 已完成：側邊欄多 IG 帳號切換失敗提示改用 `role="alert"`，包含新版 account dropdown 與舊版 switcher。
- 下一步：若沒有人工阻塞，繼續掃 Channels / Social connect 的錯誤語意，或切回 Inbox / Contacts 的實際操作 smoke。

## 2026-07-03 - OAuth connect error alert semantics

- 已完成：Social connect popup error 與 token fallback error 改用 `role="alert"`，避免連接失敗只被當作一般狀態文字。
- 下一步：若沒有人工阻塞，繼續掃 OAuth popup bridge / channel resync 的錯誤語意，或切回 reviewer-safe staging evidence lane。

## 2026-07-03 - Segments and JSON CRUD error alert semantics

- 已完成：Segments 與 shared JSON CRUD 的錯誤提示改用 `role="alert"`，成功回饋維持 `role="status"`。
- 下一步：若沒有人工阻塞，繼續掃 Sequences / Broadcasts 的錯誤語意與 mobile smoke，或切回 Inbox / Contacts 實際操作路徑。

## 2026-07-03 - Channel danger toast alert semantics

- 已完成：`DismissibleNoticeToast` 的 danger tone 改用 `role="alert"`，解除綁定 channel 失敗提示也改用 alert 語意。
- 下一步：若沒有人工阻塞，繼續掃 Channel resync / Instagram profile refresh 的錯誤文案與 browser smoke。

## 2026-07-03 - Automations duplicate create CTA smoke fix

- 已完成：Automations 空狀態新增 CTA 補更明確的 accessible name，避免與 header「新增自動化」主 CTA 在輔助工具與 Playwright strict locator 中混淆。
- 已完成：Automations editor smoke 改鎖定 header create CTA，確認 React Flow editor、刪除節點確認、mobile canvas notice 與 mobile dialog scroll-safe 仍通過。
- 下一步：若沒有人工阻塞，繼續做新使用者啟用路徑或 Inbox / Contacts / Channels 的實際操作 smoke，優先找 visible-but-unusable 控制項。

## 2026-07-03 - Channel and referral client error alert semantics

- 已完成：Instagram channel action 失敗訊息改用 `role="alert"`，避免貼文抓取、留言同步或權杖更新失敗只被當成一般狀態文字。
- 已完成：推薦連結複製失敗訊息改用 `role="alert"`，成功複製仍保留 `role="status"`。
- 下一步：若沒有人工阻塞，繼續掃 Inbox / Contacts / Billing / Channels 的 client-side action feedback，或改用 Playwright 做新使用者 activation route smoke。

## 2026-07-03 - Reviewer rehearsal action error alert semantics

- 已完成：Instagram profile refresh 失敗、Mock tester 送出失敗、Instagram 預設回覆儲存失敗都改用 `role="alert"`，成功 / 讀取中狀態仍保留 `role="status"`。
- 已完成：補 source-level guards，避免 reviewer rehearsal 相關操作回到只用 polite status 顯示錯誤。
- 下一步：若沒有人工阻塞，繼續以 Playwright 跑新使用者 activation / reviewer rehearsal route smoke，找剩餘空狀態、CTA 或 mobile overflow。

## 2026-07-03 - AI settings toast tone clarity

- 已完成：AI 設定頁不再把成功、受控限制與錯誤都顯示成 info toast；現在 success / warning / danger 分流更清楚。
- 已完成：測試模型失敗、儲存失敗、模型清單讀取失敗會走 danger toast；成功操作走 success；前置條件不足走 warning。
- 下一步：若沒有人工阻塞，繼續掃 AI settings / Billing / Channels 這類設定型頁面的錯誤提示與 mobile overflow。

## 2026-07-03 - Sequences feedback tone clarity

- 已完成：Sequences 建立 / 更新 / 訂閱成功、受控限制與真正錯誤不再共用同一種中性提示。
- 已完成：重新載入、建立、刪除、訂閱失敗會走 danger tone 與 `role="alert"`；表單未完成與目前無法訂閱走 warning；成功操作維持 status。
- 下一步：若沒有人工阻塞，繼續掃 Inbox / Billing / Settings 等剩餘 client-side feedback，或用 Playwright 跑新使用者 activation route smoke。

## 2026-07-03 - Inbox notice alert semantics

- 已完成：Inbox notice 的 danger 錯誤提示改用 `role="alert"`，避免切換 IG scope、重新載入、更新對話、送出回覆、批次操作或標籤操作失敗只被當成一般狀態。
- 已完成：成功與一般提示仍維持 `role="status"`，不增加非錯誤流程的干擾。
- 下一步：若沒有人工阻塞，繼續掃 Inbox / Contacts / Billing 的 client-side feedback，或回到新使用者首次啟用路徑做 mobile smoke。

## 2026-07-03 - Broadcasts feedback tone clarity

- 已完成：Broadcasts 建立、預覽、排程、刪除失敗改用 danger tone 與 `role="alert"`，成功回饋維持 status。
- 已完成：維持既有草稿建立、預覽、排程、刪除確認與 disabled reason，不改廣播 API 或 worker。
- 下一步：若沒有人工阻塞，繼續掃 Billing / Wallet / Admin financial surfaces 的 action feedback，或回到 activation route mobile smoke。

## 2026-07-03 - Affiliate controlled-apply disabled UX

- 已完成：受控聯盟申請按鈕補 `aria-describedby` 與 `title`，讓「目前以推薦折抵為主，現金型合作後續受控開放」不只是旁邊文字。
- 已完成：維持推薦折抵制度 v1 與受控聯盟 gate，不開放現金提領、不改 payout / commission 邏輯。
- 下一步：若沒有人工阻塞，繼續掃 Billing checkout / Wallet / Referrals mobile smoke，或切回 Channels / Inbox reviewer-safe UX。

## 2026-07-03 - Automations media fetch error semantics

- 已完成：Automations editor 的 Instagram 貼文抓取錯誤改用 `role="alert"`，並保留「重新連接 Instagram」修復入口。
- 已完成：抓取貼文按鈕補 loading / idle title，避免按鈕 disabled 時只靠 spinner 表示狀態。
- 下一步：若沒有人工阻塞，繼續掃 Automations editor mobile / Channels reviewer-safe connected-channel UX，或切回 Contacts detail mobile smoke。

## 2026-07-03 - Analytics error alert semantics

- 已完成：Analytics 資料載入失敗提示補 `role="alert"` 與穩定 test id，讓紅色錯誤區塊不只是視覺提示。
- 已完成：保留既有 Recharts 趨勢圖、simple release 廣播 gate、空狀態 CTA 與 scope badge，不改資料查詢或 workspace scope。
- 下一步：若沒有人工阻塞，繼續掃 Dashboard / Analytics / Billing / Wallet 的 client-side error feedback，或用 Playwright 跑新使用者 activation route smoke。

## 2026-07-03 - Contact detail action disabled UX

- 已完成：Contacts 詳情頁「取消 / 儲存變更」在沒有未儲存變更或正在儲存時，補清楚 disabled reason、`aria-describedby` 與 `title`。
- 已完成：維持既有聯絡人資料更新、標籤管理、toast alert semantics 與 tenant scope 不變。
- 下一步：若沒有人工阻塞，繼續掃 Contacts list bulk actions / detail mobile smoke，或切到 Inbox / Dashboard activation route smoke。

## 2026-07-03 - OAuth popup bridge error alert semantics

- 已完成：OAuth popup callback bridge 的失敗訊息改用 `role="alert"`，成功狀態維持 `role="status"`。
- 已完成：popup 內失敗狀態補紅色視覺語意與穩定 test id，不改 token exchange、callback payload 或 popup auto-close 流程。
- 下一步：若沒有人工阻塞，繼續掃 Social connect / Channels reviewer-safe UX，或補 reviewer rehearsal / simple release smoke。

## 2026-07-03 - Token provider fallback gate clarity

- 已完成：Telegram token provider 表單空 token 時不再送出 API，並補 disabled reason、`aria-describedby`、`title` 與 network error fallback。
- 已完成：保留既有 token API、popup postMessage 與 provider registry，不改資料模型或 OAuth 主流程。
- 下一步：若沒有人工阻塞，繼續掃 Channels fallback / profile menu / settings entry 的 remaining visible-but-unusable controls。

## 2026-07-03 - Signup submit gate clarity

- 已完成：Signup 表單補名稱、Email、密碼基本條件的 submit gate 與 disabled reason，避免新使用者空白送出後才得到泛用錯誤。
- 已完成：保留 Google signup、推薦碼、pricing plan context、後端 signup validation、rate limit 與 referral attribution 不變。
- 下一步：若沒有人工阻塞，繼續掃 Login / Signup / Pricing onboarding smoke，或回到 Dashboard activation path。

## 2026-07-03 - JSON CRUD editor validation clarity

- 已完成：知識庫 / 標籤管理共用 JSON 編輯器補送出前 JSON 物件驗證，格式錯誤時會直接顯示可讀中文原因。
- 已完成：新增 / 編輯 textarea 補 helper text、`aria-invalid`、`aria-describedby`，送出按鈕在 JSON 無效時有 disabled reason。
- 下一步：若沒有人工阻塞，繼續掃 Knowledge Base / Tags / Settings 類頁面的 mobile overflow、空狀態與表單錯誤提示；或回到 Dashboard / Inbox activation route 做 smoke。

## 2026-07-03 - Login focus affordance polish

- 已完成：Login 首屏的 Email 登入按鈕與 Google login link 補齊 keyboard-visible focus ring。
- 已完成：維持既有 login disabled reason、network error fallback、Google OAuth start route 與後端 auth 流程不變。
- 下一步：若沒有人工阻塞，繼續掃 Signup / Pricing / Dashboard activation route 的 keyboard focus 與 mobile smoke。

## 2026-07-03 - Signup fallback and link focus polish

- 已完成：Signup fetch/network 失敗不再顯示 raw browser error，改成可讀中文 fallback。
- 已完成：Signup 底部「回到登入 / 回看方案與價格」連結補齊 keyboard-visible focus ring。
- 下一步：若沒有人工阻塞，繼續掃 Pricing CTA / Dashboard activation path / Help Center 的 keyboard focus 與 mobile smoke。

## 2026-07-03 - Dashboard recent automation focus polish

- 已完成：Dashboard 最近自動化列表項目補齊 keyboard-visible focus ring，避免可點擊項目只支援 hover 體感。
- 已完成：保留既有首頁 summary、channel scope、空狀態 CTA 與 quick automation 行為不變。
- 下一步：若沒有人工阻塞，繼續掃 Dashboard / Inbox / Contacts activation path 的 mobile smoke，或切到 Help Center / Settings 低頻頁的可用性缺口。

## 2026-07-03 - Public status PayUNI Sandbox clarity

- 已完成：Status 頁付款與方案文案從「保留串接位置」更新為 PayUNI Sandbox 已作為目前驗證主線。
- 已完成：公開狀態頁明確說明正式金流會在 Return URL / Notify URL / 簽章 / idempotency 受控檢查後才啟用。
- 下一步：若沒有人工阻塞，繼續掃 About / Contact / Billing / Pricing 對外 PayUNI wording 是否一致。

## 2026-07-03 - Local product smoke convergence sweep

- 已完成：本機依序跑完 empty workspace、Inbox、Contacts、Automations editor、authenticated route、simple release smoke。
- 已完成：Inbox / Contacts / Automations / Billing / Referrals / Wallet / Affiliate 主要 desktop / mobile gate 都維持可讀、可操作或有清楚 disabled UX。
- 已完成：本輪未發現新的假按鈕、粗糙原生 confirm / alert、raw provider error 外溢或 simple/full release 立即破口。
- 下一步：若仍維持本機模式，建議切到低頻 admin / settings QA 或 reviewer-safe staging evidence lane 的本機替代檢查；若要上線交付，等 Vercel Preview quota 恢復後再批次 push / PR / merge。

## 2026-07-03 - Public, legal, and reviewer-safe local smoke sweep

- 已完成：公開官網、v2 / v3 官方頁、Pricing、Help Center、Status 已用本機 Playwright 做 desktop / mobile 快速渲染與 overflow 檢查。
- 已完成：Contact、Privacy Policy、Terms of Service、Data Deletion、API Docs 已用本機 Playwright 做 desktop / mobile 快速渲染與 overflow 檢查。
- 已完成：`npm run test:e2e:reviewer` 通過，reviewer-safe local demo lane 可重複走主要 reviewer evidence path。
- 下一步：若仍維持本機模式，建議切到 admin / settings 低頻頁或 API error surface source-level scan；若要進 reviewer staging lane，需使用 staging-safe tenant 與 reviewer-safe Instagram asset，但仍不可碰 production DB。

## 2026-07-03 - Instagram API error surface source-level audit

- 已完成：掃描 Instagram media / comments / token refresh 相關 route 與 helper，確認使用者可見錯誤已走 safe mapper，不直接回傳 raw provider error、`fbtrace_id` 或 token 類細節。
- 已完成：focused tests 覆蓋 `normalizeInstagramMediaError`、`getSafeInstagramCommentSyncError`、`getSafeChannelActionMessage` 與 token refresh route safe copy。
- 下一步：本機模式可切到 admin / settings / low-frequency surfaces 的逐頁 smoke，或回到產品主線掃 profile menu、settings IA 與非核心頁 CTA。

## 2026-07-03 - Low-frequency settings and admin surface local smoke sweep

- 已完成：本機 Playwright smoke 逐頁覆蓋 profile、AI settings、billing、wallet、referrals、affiliate、channels、tags、knowledge base、sequences、segments 與 admin financial / audit surfaces。
- 已完成：desktop / mobile 均可讀、沒有水平 overflow，未捕捉 console warning / error。
- 下一步：若仍維持本機模式，建議切到可販售前 final local sweep：比對 product-readiness / launch checklist，找出是否只剩 staging/production/Meta/PayUNI 人工 gate；若還要產品修補，優先從實際頁面 smoke 發現的具體缺口處理。

## 2026-07-03 - Final local readiness gate sweep

- 已完成：`npm run lint`、`npm run build`、`npm test` 全部通過。
- 已完成：本機模式下已覆蓋核心產品主線與低頻營運面，暫未發現新的 P0/P1 假按鈕、raw error、空白頁或 mobile overflow。
- 剩餘：Meta App Review / Advanced Access / Business Verification、staging reviewer-safe real asset lane、PayUNI production go-live、Production deploy、production DB 變更與正式低額金流 smoke 仍是人工 gate。
- 下一步：若仍不推遠端，建議停止本機亂修，改為整理 batch delivery diff；若要繼續產品 QA，需用 staging-safe tenant / reviewer-safe IG asset 做實機 evidence，但不可碰 production DB。

# Latest - 2026-07-04 AI model cache refresh automation

Current status:

- [x] `npm run ai-models:refresh` completed successfully at 2026-07-04 05:31 +08:00.
- [x] Refreshed API provider model counts for `failed-workspace` and `available-refund-workspace`: `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2`.
- [x] No provider failure was reported by the script.

Remaining:

- [ ] `codex_cli` / `antigravity_cli` remain local opt-in providers and are not refreshed unless `AI_ENABLE_LOCAL_CLI` is enabled on this machine.

# Latest - 2026-07-04 Local admin login sync

Current status:

- [x] `.env.local` already contains `ADMIN_EMAIL=admin@example.com` and an `ADMIN_PASSWORD` value.
- [x] `npm run admin:ensure` synced the local admin user into `Default Workspace`.
- [x] Local login API returned HTTP 200 using the `.env.local` admin credentials.

Remaining:

- [ ] Keep local credentials out of docs, logs, screenshots, and committed files.

# Latest - 2026-07-04 AI docs minimization and release autopilot consolidation

Current status:

- [x] AI artifact discovery completed: 387 AI / release / QA / autopilot artifacts detected.
- [x] Canonical AI source of truth minimized to:
  - `AGENTS.md`
  - `docs/AI_SOURCE_OF_TRUTH.md`
  - `docs/AI_RELEASE_CONTROL.md`
  - `docs/AI_TEAM_AUTOPILOT.md`
- [x] Old `AI_TEAM` docs / tasks / reports / roles archived under `docs/archive/ai-legacy-2026-07-04/`.
- [x] Old `AI_TEAM/scripts/*` automation archived under `.ai-team/archive/automation-legacy-2026-07-04/scripts/`.
- [x] Single active autopilot entry created: `scripts/ai_release_autopilot.py`.
- [x] CLI probe created: `scripts/ai_cli_probe.py`.
- [x] Validation passed:
  - `python -m py_compile scripts/ai_cli_probe.py scripts/ai_release_autopilot.py`
  - `python scripts/ai_cli_probe.py`
  - `python scripts/ai_release_autopilot.py --mode status`
  - `python scripts/ai_release_autopilot.py --mode inventory`
  - `python scripts/ai_release_autopilot.py --mode docs-check`
  - `python scripts/ai_release_autopilot.py --mode run-once --profile dry-run`
  - `python scripts/ai_release_autopilot.py --mode run-once --profile local-aggressive`

Remaining:

- [ ] Keep root-level untracked historical reports excluded unless they are separately redacted and intentionally archived.
- [ ] Use `scripts/ai_release_autopilot.py` for future local / staging release loops; do not resurrect old Node AI_TEAM runner state.
- [ ] Production deploy, production DB mutation, Meta App Review submission, and PayUNI production switch remain explicit human gates.

# Latest - 2026-07-04 AI_TEAM verification fix mode

Current status:

- [x] Antigravity verification FAIL items were scoped and fixed without entering product work.
- [x] `scripts/ai_release_autopilot.py --doctor` works without requiring `--mode`.
- [x] `scripts/ai_release_autopilot.py --dry-run --target sale-ready --max-rounds 1` works without requiring `--mode`.
- [x] Legacy `--profile dry-run` remains compatible.
- [x] Missing mode now prints help instead of traceback.
- [x] Active `videos/` residual `AGENTS.md` / `CLAUDE.md` copies were removed from active tree and archived under `docs/archive/ai-legacy-2026-07-04/videos/`.
- [x] Verification report written to `reports/ai-team/AI_TEAM_VERIFICATION_FIX_REPORT.md`.

Validation:

- [x] `python scripts/ai_cli_probe.py`
- [x] `python scripts/ai_release_autopilot.py --doctor`
- [x] `python scripts/ai_release_autopilot.py --dry-run --target sale-ready --max-rounds 1`

Remaining:

- [ ] Hand this fix back to Antigravity for recheck.
- [ ] Keep `YOLO_RELEASE_READY=FAIL` until Antigravity independently verifies the fix.

# Latest - 2026-07-04 Single-folder latest-state consolidation

Current status:

- [x] Main local folder `ig-auto-reply-manychat` is the active workspace for AI_TEAM / YOLO verification.
- [x] `ai-team-yolo-release` has been merged with `origin/master` so verification can run against the latest product baseline plus AI_TEAM changes.
- [x] Reviewer-safe mock webhook selected-channel behavior was preserved during conflict resolution.

Remaining:

- [ ] Re-run AI_TEAM doctor / dry-run verification after the merge.
- [ ] Keep older sibling worktrees as read-only references until this consolidated branch is confirmed.

# Latest - 2026-07-04 YOLO status machine evidence classification fix

Current status:

- [x] YOLO runner now runs local validation before external AI review.
- [x] Codex Lead / Antigravity prompts receive local validation evidence and cannot reclassify passing lint/build/test/e2e as missing evidence.
- [x] Status machine now supports:
  - `PRODUCT_FIX_REQUIRED`
  - `STAGING_EVIDENCE_REQUIRED`
  - `HUMAN_ACCEPTANCE_REQUIRED`
  - `HUMAN_BLOCKED`
  - `SALE_READY_CANDIDATE`
  - `CONTINUE`
  - `FAIL`
- [x] Antigravity dynamic QA sandbox limitation is classified as `EXTERNAL_QA_LIMITED` when local validation passed.
- [x] Report-only YOLO delivery uses `release: collect ai team yolo evidence` when `--write-final-report` is enabled.
- [x] Fix report written to `reports/ai-team/YOLO_STATUS_MACHINE_FIX_REPORT.md`.

Validation:

- [x] `python -m py_compile scripts/ai_release_autopilot.py`
- [x] `python scripts/ai_release_autopilot.py --doctor`
- [x] `python scripts/ai_release_autopilot.py --dry-run --target sale-ready --max-rounds 1`

Remaining:

- [ ] Run one short certification pass only after user explicitly approves; do not start long YOLO from this fix mode.

# Latest - 2026-07-03 AI model cache refresh automation

Current status:

- [x] `npm run ai-models:refresh` completed successfully.
- [x] Refreshed API provider model counts for `failed-workspace`, `available-refund-workspace`, and `default-workspace`: `chatgpt=10`, `gemini=7`, `deepseek=2`, `xai=2`.
- [x] No provider failure was reported by the script.

Remaining:

- [ ] `codex_cli` / `antigravity_cli` remain local opt-in providers and are not refreshed unless `AI_ENABLE_LOCAL_CLI` is enabled on this machine.

### Meta OAuth app id/name lane follow-up (2026-07-06 06:05)

- [!] Directly switching staging Instagram OAuth to InboxPilot app id 924285843989683 failed with Instagram Invalid platform app.
- [!] Current custom staging alias was rolled back to the previous working Preview, but future staging Preview env now needs repair before the next staging redeploy.
- [ ] Either restore the working Instagram app id 1530009762118735 plus matching secret for branch-scoped Preview env, or configure 924285843989683 as a valid Instagram platform app in Meta before final recording.
- [ ] Final Meta App Review recording remains blocked on OAuth app id/name lane confirmation.

### Meta 924 Instagram platform setup audit (2026-07-06 06:20)

- [x] Confirmed Meta Developers parent app `InboxPilot / 924285843989683` is reachable and published.
- [x] Confirmed dashboard shows the Instagram business use case.
- [!] Instagram API Setup / Permissions / Webhooks panels did not fully render in the in-app browser; treat those settings as unconfirmed.
- [!] Product code sends `META_INSTAGRAM_APP_ID` directly as the Instagram OAuth `client_id`; using 924 will keep failing until Meta accepts it as the Instagram platform app id.
- [x] Follow-up feasibility run loaded the 924 Instagram API Setup panel successfully.
- [x] Confirmed the 924 parent app's Instagram API setup shows Instagram app name `manychat-auto-reply-IG` and Instagram app id `1530009762118735`.
- [x] Direct OAuth smoke confirmed `924285843989683` returns `Invalid platform app`, while `1530009762118735` opens Instagram consent.
- [!] Decision: do not use `924285843989683` as `META_INSTAGRAM_APP_ID` for the current Instagram Platform OAuth flow.
- [ ] Restore staging branch Preview env to the working Instagram platform id `1530009762118735` plus matching secret before the next staging deployment.
- [ ] If possible, rename the Instagram app display name to `InboxPilot` while keeping client id `1530009762118735`, or document the parent app / Instagram app relationship in reviewer notes.

### Meta 924 full unification feasibility (2026-07-06 07:35)

- [x] Created `reports/ai-team/META_924_FULL_UNIFICATION_FEASIBILITY_REPORT.md`.
- [x] Classified current OAuth architecture as mixed:
  - Instagram Platform OAuth uses `https://api.instagram.com/oauth/authorize` and requires the Instagram app id.
  - Facebook / Meta Graph OAuth uses `https://www.facebook.com/<graphVersion>/dialog/oauth` and can use the parent Meta app id.
- [x] Final status:
  - `META_924_FULL_UNIFICATION_FEASIBLE=NO`
  - `STAGING_CAN_USE_924=NO`
  - `INVALID_PLATFORM_APP_RESOLVED=NO`
  - `RECOMMENDED_CLIENT_ID_FOR_INSTAGRAM_OAUTH=1530009762118735`
  - `READY_TO_RESUME_META_RECORDING=YES_AFTER_STAGING_ENV_REPAIRED_TO_153`
- [x] Owner decision accepted:
  - Continue using `1530009762118735` as `META_INSTAGRAM_APP_ID`.
  - Keep `924285843989683` as the parent Meta app under review.
  - Document the parent app / Instagram OAuth client id relationship in the App Review package.
  - Do not block final recording on renaming `manychat-auto-reply-IG`; treat it as `APP_NAME_CONSISTENCY=WARNING_ACCEPTED`.
- [ ] Next Meta recording work should use the reviewer note and continue final MP4 / screenshot / redaction package.

### Meta new clean InboxPilot app lane (2026-07-06)

- [x] Owner selected option B: create a new Meta App / Instagram OAuth lane named `InboxPilot`.
- [x] Started Meta Developers app creation wizard.
- [x] Entered app name `InboxPilot`.
- [x] Selected Instagram API / `管理 Instagram 的訊息和內容` use case.
- [x] Selected business portfolio `零元兄弟`.
- [x] Human owner completed Meta password re-authentication in the browser.
- [x] New parent Meta app created: `InboxPilot / 1383365527078199`.
- [x] New Instagram API setup created with display name `InboxPilot-IG`.
- [x] New Instagram OAuth client id confirmed: `2542520412924029`.
- [x] Saved Privacy Policy, Terms, and Data Deletion URLs in new app basic settings.
- [x] Saved staging Instagram redirect URI.
- [x] OAuth smoke confirmed `Invalid platform app` is resolved for `2542520412924029`.
- [!] OAuth smoke now fails with `開發人員角色不足`, meaning reviewer-safe tester / app role setup is still required.
- [ ] Owner must copy the new Instagram app secret into staging / Preview env. Do not commit it.
- [ ] Add reviewer-safe Meta / Instagram account as an app role / tester for the new app lane.
- [ ] Configure Webhooks callback / verify token through secure env; do not write verify token to repo.
- [ ] Re-run staging OAuth consent smoke and connected-channel evidence after env + tester setup.
- [ ] Keep Production env unchanged until staging evidence passes.

### Meta new lane staging / Preview env setup (2026-07-06)

- [x] Identified the exact env keys required for the new clean Meta / Instagram lane.
- [x] Confirmed the switch is not only `META_INSTAGRAM_APP_ID`; callback and webhook paths still depend on `META_APP_ID` + `META_APP_SECRET`.
- [x] Added `reports/ai-team/META_NEW_APP_STAGING_ENV_SETUP_CHECKLIST.md`.
- [x] Confirmed the required staging / Preview-only key set:
  - `META_APP_ID=1383365527078199`
  - `META_APP_SECRET=<manual secret>`
  - `META_INSTAGRAM_APP_ID=2542520412924029`
  - `META_INSTAGRAM_APP_SECRET=<manual secret>`
  - `META_INSTAGRAM_REDIRECT_URI=https://staging.carry-digital-nomad.in.net/api/instagram/oauth/callback`
  - `META_FACEBOOK_REDIRECT_URI=https://staging.carry-digital-nomad.in.net/api/meta/oauth/callback`
  - `APP_URL=https://staging.carry-digital-nomad.in.net`
  - `APP_DOMAIN=staging.carry-digital-nomad.in.net`
  - `META_GRAPH_API_VERSION=v25.0`
  - `META_VERIFY_TOKEN=<existing or coordinated token>`
- [ ] Owner must enter new parent app secret into staging / Preview env.
- [ ] Owner must enter new Instagram app secret into staging / Preview env.
- [x] Verified new app roles page currently shows `測試人員 0 / 50`.
- [ ] Reviewer-safe Meta / Instagram account must be added as app role / tester for the new lane.
- [ ] After env + tester setup, rerun OAuth smoke and connected-channel evidence on the new lane.

### Meta new lane staging activation (2026-07-06)

- [x] Confirmed the custom staging domain was still serving the old deployment and therefore still redirecting OAuth with `client_id=1530009762118735`.
- [x] Updated non-sensitive branch-scoped Preview env for `staging` to the new lane:
  - `META_APP_ID=1383365527078199`
  - `META_INSTAGRAM_APP_ID=2542520412924029`
  - `META_INSTAGRAM_REDIRECT_URI=https://staging.carry-digital-nomad.in.net/api/instagram/oauth/callback`
  - `META_FACEBOOK_REDIRECT_URI=https://staging.carry-digital-nomad.in.net/api/meta/oauth/callback`
  - `APP_URL=https://staging.carry-digital-nomad.in.net`
  - `APP_DOMAIN=staging.carry-digital-nomad.in.net`
- [x] Redeployed the latest staging Preview and reassigned `staging.carry-digital-nomad.in.net` to the fresh deployment.
- [x] Verified live staging now redirects Instagram OAuth with `client_id=2542520412924029`.
- [x] Verified live staging no longer shows `Invalid platform app`.
- [x] Verified live staging no longer immediately shows `開發人員角色不足` before login.
- [x] Submitted the reviewer-safe Instagram credentials from `.env.local`.
- [!] After real login, Instagram still returns `開發人員角色不足`.
- [!] Direct Meta Developers role assignment also returned: `A Facebook Developer Account is required to be added to an app. Test users can't be added.`
- [ ] Replace the current reviewer-safe Meta identity with a real Facebook Developer account, then add it to app `1383365527078199`.
- [ ] If Meta asks for asset choice, select reviewer-safe Business / Page / IG assets only.
- [ ] Refresh connected-channel screenshots and final Meta recording package on the new lane so the final evidence no longer mixes old and new lanes.

### Meta new lane callback precision + staging env repair (2026-07-07)

- [x] Fixed `src/app/api/meta/oauth/callback/route.ts` so Instagram token exchange failures now read `error_message` / `fbtrace_id` instead of collapsing into a raw generic failure.
- [x] Added focused callback-route regression coverage for Instagram `error_message` propagation.
- [x] Added `.vercelignore` so local Preview deploys stop uploading `.next`, `node_modules`, reports, and large evidence artifacts.
- [x] Confirmed a plain CLI Preview deploy does **not** inherit branch-scoped staging env automatically; without git metadata, staging runtime fell back to empty generic Preview `DATABASE_URL`.
- [x] Re-deployed with Vercel metadata `githubDeployment=1` + `githubCommitRef=staging`.
- [x] Re-aliased `staging.carry-digital-nomad.in.net` to the repaired Preview deployment.
- [x] Verified staging login API returned HTTP 200 again after branch-scoped staging env was correctly applied.
- [x] Verified the new Meta lane reaches:
  - reviewer-safe Instagram login
  - `InboxPilot-IG` consent
  - consent approval callback
- [!] New exact blocker after consent:
  - `Error validating verification code. Please make sure your redirect_uri is identical to the one you used in the OAuth dialog request`
- [ ] Manually verify that `META_INSTAGRAM_APP_SECRET` in Vercel Preview(staging) is the Instagram-app secret for `2542520412924029`, not the parent app secret.
- [ ] Manually verify the new Meta app lane contains **exact** valid Instagram redirect URIs:
  - `https://staging.carry-digital-nomad.in.net/api/instagram/oauth/callback`
  - `https://carry-digital-nomad.in.net/api/instagram/oauth/callback`
- [ ] After secret / redirect verification, rerun connected-channel evidence:
  - Channels list
  - sidebar connected account
  - Inbox scope
  - Contacts scope
  - Automations scope

### Meta new lane redirect URI re-smoke (2026-07-07)

- [x] Confirmed in Meta Developers `商家登入設定` that the new app lane includes both redirect URIs:
  - `https://staging.carry-digital-nomad.in.net/api/instagram/oauth/callback`
  - `https://carry-digital-nomad.in.net/api/instagram/oauth/callback`
- [x] Re-ran staging Instagram OAuth smoke with the new lane:
  - `client_id=2542520412924029`
  - reviewer-safe staging login PASS
  - Instagram login page PASS
- [x] Confirmed the previous callback error was no longer reproduced:
  - `Error validating verification code. Please make sure your redirect_uri is identical...`
- [x] Refreshed staging connected-surface evidence:
  - Channels
  - Sidebar
  - Inbox
  - Contacts
  - Automations
- [!] New blocker is now external:
  - Instagram `auth_platform/recaptcha`
- [ ] Human must complete the reviewer-safe Instagram reCAPTCHA / risk verification.
- [ ] After human completes reCAPTCHA, re-check whether the flow continues to:
  - OAuth callback success
  - connected channel persistence on the new lane
  - final Meta MP4 recording
## Meta new lane fresh callback status (2026-07-07)

- New lane app ids remain correct:
  - Parent Meta app: `1383365527078199`
  - Instagram OAuth client id: `2542520412924029`
- Staging redirect URI repair is effective; the previous callback mismatch is no longer reproducible.
- Remaining blocker is Instagram `auth_platform/recaptcha` in fresh automated rechecks.
- Treat this as an external human gate, not a product code regression.
- Final Meta recording package still needs one human-completed reviewer-safe OAuth continuation before it can claim fresh callback success on the new lane.
## Meta popup OAuth redirect mismatch hotfix (2026-07-07)

- Root cause was not Instagram itself but a split redirect URI policy between:
  - legacy popup authorize flow (`/api/oauth/meta-instagram/authorize`)
  - shared callback token exchange (`/api/instagram/oauth/callback`)
- The callback side already respected `META_INSTAGRAM_REDIRECT_URI`, but the popup authorize side still derived its legacy callback from `getAppUrl(request)`.
- Fix applied: legacy Meta callback URL generation now prefers the configured environment redirect URI, matching the callback exchange path.
- Expected result: staging popup OAuth should no longer fail with `Error validating verification code...` as long as the configured `META_INSTAGRAM_REDIRECT_URI` matches the URI registered in the Meta / Instagram app lane.

## Meta new lane fresh callback success (2026-07-07)

- [x] Confirmed the popup redirect hotfix is effective on live staging.
- [x] Added safe callback diagnostics and proved the remaining failure was caused by the staging branch Preview `META_INSTAGRAM_APP_SECRET` override, not by redirect mismatch.
- [x] Repaired the staging branch Preview Instagram app secret override for the new lane and redeployed staging.
- [x] Fresh staging OAuth on the new lane now passes end-to-end:
  - reviewer-safe login
  - `InboxPilot-IG` consent
  - popup callback success
- [x] Fresh connected-channel evidence is now confirmed on:
  - Channels / Settings
  - sidebar account dropdown
  - Inbox
  - Contacts
  - Automations
- [ ] Remaining Meta gates are now package-only:
  - final MP4 recording
  - Meta Developers screenshots
  - redaction review
  - Business Verification / Advanced Access confirmation
- [x] Meta reviewer-safe final package：產出 `reports/ai-team/meta-review-evidence/12-meta-reviewer-recording.mp4` draft evidence reel，剩餘 final redaction review 與 human sign-off。
- [ ] Meta final package closeout：替換 stale `02/07/08` 截圖、排除 `oauth-instagram-login-filled.png` 與未遮蔽 Meta Developers 圖、重新輸出最終 MP4，之後才可評估 `SALE_READY_CANDIDATE`。
## 2026-07-07 Meta final package closeout

- [x] Replace stale legacy/disconnected Meta review evidence with fresh new-lane assets.
- [x] Rebuild `12-meta-reviewer-recording.mp4` from the refreshed package.
- [x] Exclude unsafe originals from the active submission package.
- [x] Re-run final redaction review on the active Meta package.
- [ ] Human owner decides whether to start Business Verification / Advanced Access before Meta App Review submission.
- [ ] Human owner approves the final Meta package and authorizes actual submission.

## 2026-07-07 Meta personal-operator compliance alignment

- [x] Keep product brand as `InboxPilot`.
- [x] Align legal/operator wording to `Luo Shih Lin / 羅仕林` on public legal surfaces.
- [x] Add consistent owner statement to Privacy Policy, Terms, Data Deletion, and official-site footers.
- [x] Clarify that InboxPilot is not currently represented as a registered company or formal legal entity.
- [x] Add canonical status doc: `docs/meta-verification-status.md`.
- [x] Add canonical reviewer package doc: `docs/meta-app-review-package.md`.
- [x] Mark Business Verification as blocked by missing formal documents instead of attempting mismatched submissions.
- [ ] If future formal business registration documents become available, revisit Meta Business Verification wording and legal-subject mapping.

## 2026-07-07 Settings review-facing owner block

- [x] Add `關於 InboxPilot` section to the bottom of Settings.
- [x] Keep owner / operator / contact / website details visible for Meta review preparation.
- [x] Add focused source-level test coverage so the block is not removed accidentally during future IA cleanup.

## 2026-07-07 Contact and website consistency audit

- [x] Audit active public/legal surfaces for owner / contact / website consistency.
- [x] Replace `InboxPilot 團隊` style wording on Contact with personal-operator wording.
- [x] Normalize active public website references to `https://inboxpilot.carry-digital-nomad.in.net/` where this canonical public site is explicitly shown.
- [x] Add focused source-level consistency coverage for owner / contact / website fields.

## 2026-07-07 Settings IA simplification and split scrolling

- [x] Reduce Settings left navigation to four top-level entries only.
- [x] Remove duplicate left-rail heading copy that repeated the page title.
- [x] Keep Settings desktop header fixed while left rail and content pane scroll independently.
- [x] Add focused source-level coverage for the simplified Settings navigation structure.

## 2026-07-07 Settings mobile quick-nav polish

- [x] Add mobile-only quick navigation for the four top-level Settings sections.
- [x] Shorten the Settings header CTA on narrow screens to reduce crowding.
- [x] Keep independent content-pane scrolling desktop-only so mobile preserves natural page scrolling.

## 2026-07-07 Local admin dev bootstrapping and Settings / Channels visual polish

- [x] Re-verify `admin@example.com` local login against the active dev DB.
- [x] Ensure `npm run dev` automatically restores the local admin account before booting the app.
- [x] Confirm `localhost:3041/api/health` and login API are healthy after the admin restore flow.
- [x] Review `Settings / Channels` on desktop/mobile and trim the most obvious spacing / hierarchy issues without changing IA again.
- [x] Add focused source-level coverage for the updated quick-nav snapping and platform-card layout behavior.

## 2026-07-07 Settings topic-page IA and billing comparison closeout

- [x] Stop treating `/channels` as a one-page settings catch-all.
- [x] Route `方案與用量` to `/billing` and `AI 設定` to `/ai-settings`.
- [x] Keep `/channels` focused on social platform connection state only.
- [x] Hide the previous `一般設定` group until it has real usable controls.
- [x] Keep TikTok and WhatsApp visible as `未開放`, not `受控開通` or fake connectable entries.
- [x] Remove Mock OAuth Provider and `規劃中` provider cards from the authenticated online Settings surface.
- [x] Add clear plan comparison rows to `/billing` so Starter / Creator / Pro / Business / Agency differences are visible.
- [x] Mark add-ons as `尚未開放線上購買` with disabled purchase buttons until checkout support exists.
- [x] Move current model information to the top of `/ai-settings`.
- [x] Update profile-menu and Playwright smoke coverage so stale `/channels#...` anchors do not return.
- [x] Validate desktop/mobile `localhost:3041` Settings, Billing, and AI Settings surfaces with no horizontal overflow.

## 2026-07-07 Billing add-on purchase guard

- [x] Audit whether add-ons are real product logic or only public-facing pricing UI.
- [x] Confirm current state:
  - invoice supports `addonKeys`
  - entitlement reader supports `SubscriptionAddon`
  - public checkout does not safely fulfill paid add-ons yet
- [x] Block public add-on checkout in `/api/billing/payuni/checkout` until fulfillment logic exists.
- [x] Update authenticated Billing copy so add-ons read as pricing / capacity-planning references, not active purchasable products.
- [x] Update public Pricing copy so it no longer implies add-ons can already be bought online.
- [x] Update `docs/billing/PLANS.md` to document the actual launch boundary.
- [x] Add focused route/source tests covering the add-on checkout guard and disabled UX wording.
- [ ] Future implementation gate for add-ons:
  - add-on selection UI
  - paid add-on -> `SubscriptionAddon` writeback
  - refund / void -> entitlement rollback

## 2026-07-07 Billing information architecture and visual-density cleanup

- [x] Audit `/billing` desktop/mobile for repeated PayUNI Sandbox guidance, overly tall cards, and CTA hierarchy drift.
- [x] Replace the floating PayUNI manual-action toast on `/billing` with a single inline explainer block.
- [x] Keep the gateway state visible while reducing duplicate sandbox wording across the first viewport.
- [x] Split `Agency` out of the self-serve comparison grid so Starter / Creator / Pro / Business stay easier to compare.
- [x] Rework public `/pricing` bottom rules into separate `加量包` and `推薦折抵` sections instead of one dense paragraph.
- [x] Add focused source-level assertions for the new Billing / Pricing copy structure.
- [ ] Future Billing polish candidates:
  - decide whether `/pricing` needs a dedicated feature comparison table instead of card-only comparison
  - decide whether add-on cards should be grouped by category once online purchase is actually opened

## 2026-07-07 Billing / Referrals / Wallet CTA and density alignment

- [x] Audit the authenticated Billing -> Referrals -> Wallet path in desktop/mobile viewports.
- [x] Reduce repeated recommendation-credit rule copy on Wallet.
- [x] Move Wallet next-step timing and action links into a clearer summary / quick-action structure.
- [x] Replace low-emphasis Referrals text links with real secondary CTA buttons for Wallet / Billing.
- [x] Simplify Wallet empty-state guidance so it points to the quick actions instead of repeating the full navigation wording.
- [x] Add focused source-level coverage for the updated Wallet structure and Referrals CTA hierarchy.
- [ ] Future follow-up:
  - decide whether the `Full release` / `Simple release` badge on Referrals should stay product-facing or become a clearer launch-state label

## 2026-07-07 Billing / Referrals / Wallet mobile CTA closeout

- [x] Re-audit `/billing`, `/referrals`, and `/wallet` specifically in narrow mobile viewport after the previous path polish.
- [x] Convert Billing / Referrals / Wallet quick-action rows to full-width stacked buttons on mobile so CTA widths stay consistent.
- [x] Keep the same CTA hierarchy on desktop by preserving the existing inline multi-button layout at `sm` and above.
- [x] Move Referrals metrics to a two-column mobile grid to reduce unnecessary page height in the first viewport.
- [x] Tighten Referrals metric value / description spacing without changing any recommendation-credit rules or release-mode behavior.
- [x] Add focused source-level coverage for the new mobile CTA and metric-density behavior.
- [ ] Future follow-up:
  - decide whether Wallet summary cards need a denser mobile layout once real non-zero balances and longer dates are available for realistic QA

## 2026-07-07 Billing / Referrals / Wallet desktop density closeout

- [x] Re-audit `/billing`, `/referrals`, and `/wallet` in a wide desktop viewport after the mobile CTA cleanup.
- [x] Stop the `Referrals` rules/boundary row from forcing equal-height cards that leave a large dead zone under the right-side CTA area.
- [x] Adjust the `Referrals` desktop section to an asymmetric two-column ratio that better matches content density.
- [x] Increase `Billing` add-on density on wide screens by moving the add-on grid from three columns to four columns at `xl`.
- [x] Add focused source-level coverage for the new desktop layout classes.
- [ ] Future follow-up:
  - decide whether `/wallet` should gain a dedicated desktop two-column summary shell once non-empty ledger data is available for more realistic spacing QA

## 2026-07-07 Billing / Wallet empty-state parity

- [x] Audit empty vs non-empty section treatment for Billing invoices, Billing recent PayUNI orders, and Wallet ledger.
- [x] Replace Billing's thin one-line empty invoice / order messages with structured empty states that explain what will appear after the first successful checkout.
- [x] Upgrade Billing invoice / order headers to title + helper-copy blocks so empty and non-empty states share the same hierarchy.
- [x] Promote Wallet empty ledger messaging to match the stronger non-empty section rhythm and clarify which record types will appear there.
- [x] Add focused source-level coverage for the new Billing / Wallet empty-state copy.
- [ ] Future follow-up:
  - decide whether Referrals empty records should eventually switch to a denser two-column desktop CTA layout once real recommendation data exists for side-by-side comparison QA

## 2026-07-07 Billing / Referrals populated-record alignment

- [x] Audit non-empty Billing invoices, recent PayUNI orders, Referrals records, and Wallet ledger for desktop/mobile column clarity.
- [x] Add explicit desktop column headers to Billing invoice and PayUNI order rows so users do not need to infer value order.
- [x] Add mobile field labels to Billing populated rows so stacked layouts keep invoice/order meaning clear on narrow screens.
- [x] Upgrade Referrals populated records from a loose list to a stronger product record surface with intro copy, column headers, and status badges.
- [x] Add focused source-level coverage for the new populated-record hierarchy and badge treatment.
- [ ] Future follow-up:
  - decide whether Wallet ledger needs the same mobile field-label treatment if real long invoice references or longer localized status text start to wrap awkwardly in production-like data

## 2026-07-07 Billing / Referrals / Wallet section hierarchy polish

- [x] Audit the transition between summary cards and downstream record sections across Billing, Referrals, and Wallet.
- [x] Add a compact `方案升級選項` bridge above the Billing plan comparison area so the page no longer jumps from current-plan summary straight into the next card grid.
- [x] Add a `推薦成效概況` intro above the Referrals metrics so users understand that the card row is the snapshot before the rules and records.
- [x] Add a `折抵概況` intro above the Wallet summary cards so the top KPI row reads as a section instead of three floating tiles.
- [x] Extend focused source-level coverage for the new section-intro hierarchy.
- [x] Stabilize the existing `tests/ai-providers.test.ts` hook timeout so unrelated UI passes are not blocked by DB cleanup timing in the full batch runner.
- [ ] Future follow-up:
  - decide whether Billing, Referrals, and Wallet should eventually share one common `section intro + card grid + records` shell component once the rest of the financial surfaces stop moving

## 2026-07-07 Billing / Referrals / Wallet CTA-to-record balance

- [x] Audit whether quick-action CTAs above Billing / Referrals / Wallet records were visually competing with the tables and record lists below.
- [x] Downgrade Billing referral-credit shortcuts into a compact `快速前往` utility group.
- [x] Downgrade Referrals and Wallet quick-action rows into the same compact utility pattern so the helper area no longer shouts louder than the data.
- [x] Add a stronger Billing bridge heading before invoice / PayUNI history so the page clearly shifts from planning/comparison into real records.
- [x] Update focused source-level coverage for the new CTA sizing and record-section transition copy.
- [ ] Future follow-up:
  - decide whether the same compact `快速前往` pattern should eventually replace the remaining empty-state CTAs too, or stay limited to non-empty helper sections only

## 2026-07-07 Sale-ready UI polish pass

- [x] Change simple-release feature gating to a softer `/dashboard?toast=feature_gated` path and dashboard toast instead of a hard dead-end redirect.
- [x] Add a safe Contacts demo-data bootstrap route and empty-state CTA so a new workspace can enter a contact detail page for review/testing.
- [x] Preserve the real Contacts filter panel and avoid hiding a working control as if it were fake.
- [x] Guard Automations / Segments destructive actions against native `window.confirm` regression.
- [x] Add logout pending-spinner feedback in the profile menu.
- [x] Add explicit horizontal table scroll containment for Contacts mobile layouts.
- [x] Add a branded PayUNI return loading surface for GET transitions while preserving POST callback behavior.
- [x] Mark the active Billing plan as `使用中` and disable duplicate checkout for the current plan.
- [x] Make unavailable Channels cards visually and semantically disabled with opacity, `aria-disabled`, and `cursor-not-allowed`.
- [ ] Future follow-up:
  - run a full Antigravity / browser QA pass across Dashboard, Inbox, Contacts, Billing, Wallet, Referrals, Channels, and Settings to catch visual polish issues that source-level tests cannot see.

## 2026-07-08 ai-team-yolo-release delivery cleanup

- [x] Audit dirty worktree for commit candidates versus generated artifacts before any delivery action.
- [x] Ignore raw Meta / PayUNI evidence assets, local tmp outputs, and local child-project video work so they cannot be staged by accident.
- [x] Harden `.vercelignore` so reports, videos, tmp files, local child projects, and `.env*` files are excluded from Vercel build context.
- [x] Keep `.env.example` visible for documentation while protecting real local env files.
- [x] Remove raw Meta OAuth callback URL and app-secret fingerprint from callback failure diagnostics.
- [x] Add regression coverage for sanitized Meta OAuth callback diagnostics.
- [x] Run lint, build, focused tests, and full `npm test`.
- [ ] Future follow-up:
  - start a fresh local dev server and run browser QA / Antigravity over Dashboard, Inbox, Contacts, Billing, Wallet, Referrals, Channels, and Settings before final sale-ready acceptance.

## 2026-07-08 Sale-ready polish QA leak cleanup

- [x] Verify local dev admin readiness: `npm run dev` still runs `admin:ensure` before Next.js, and the admin seed path is healthy.
- [x] Replace `/tags` raw JSON management with a proper SaaS tag-management UI.
- [x] Remove targeted developer-facing Billing / Pricing / Signup wording around test station, sandbox, and production gate from product surfaces.
- [x] Replace Contacts empty-state copy with the professional `CSV 匯入功能即將推出` message.
- [x] Standardize Automations disabled tooltip and helper copy to `功能即將推出`.
- [x] Remove Full/Simple release language from Referrals user-facing copy.
- [x] Remove the Profile menu language-rollout engineering note and duplicate Social Platform shortcut.
- [x] Remove the misplaced editor-side overview search/filter block from the Automations editor.
- [x] Place Signup referral-code helper text directly below the referral-code input.
- [x] Deduplicate Inbox tags before client rendering to prevent repeated tag rows.
- [x] Add focused regression coverage for tags UI, sale-ready copy, local admin ensure, Inbox tag dedupe, Billing copy, Signup referral helper, Referrals copy, Profile menu IA, Contacts empty state, and Automations disabled UX.
- [ ] Future follow-up:
  - run a browser / Antigravity visual QA pass to verify these copy and IA fixes in real desktop/mobile screenshots, especially Billing, Tags, Inbox, Referrals, Profile menu, Signup, and Automations editor.
