# Dependabot / npm audit 相依套件弱點修補報告（2026-12-19）

- Repo：`Forty-s-AI-Company/ig-auto-reply-manychat`
- 基準：`master` @ `270712e`（Dependabot 掃描的預設分支）
- 工作分支：`claude/objective-sanderson-2d16eb`（未 push、未開 PR）
- 狀態：`CONTINUE`（不宣告 production-ready）
- **2026-12-25 更新**：第 1–6 節是 12-19 當時的紀錄；內容已經由 PR #149 合併進 `master`。最新狀態、新的 alerts 和更正請看第 7 節。

## 1. 盤點結果

### Dependabot（open alerts，共 76：9 critical / 29 high / 35 moderate / 3 low）

| 套件 | 相依類型 | 範圍 | 修補前版本 | 最低修補版本 | alerts（嚴重度） |
|---|---|---|---|---|---|
| `next` | 直接 | runtime | 16.2.6 | 16.4.5 | 46（23 筆 × package.json + lockfile 各一份；8 critical、12 high、24 moderate、2 low） |
| `vite` | 間接（vitest） | dev | 8.1.0 | 8.1.7 | 6（1 critical、1 high、3 moderate、1 low） |
| `postcss` | 間接（next、tailwind） | runtime + dev | 8.4.31 / 8.5.15 | 8.5.23 | 4（2 high、2 moderate） |
| `js-yaml` | 間接（eslint） | dev | 4.2.0 | 4.3.2 | 3 high |
| `brace-expansion` | 間接（eslint / ts-eslint） | dev | 1.1.14 / 5.0.6 | 1.1.21 / 5.0.7 | 3（2 high、1 moderate） |
| `cross-spawn` | 間接 | dev | 7.0.6 | 7.1.1 | 2 high |
| `nanoid` | 間接（postcss） | runtime | 3.3.12 | 3.3.18 | 2 high |
| `sharp` | 間接（next，optional） | runtime | 0.34.5 | 0.35.4 | 2 high |
| `@vitest/mocker` | 間接 | dev | 4.1.7 | 4.1.12 | 2 moderate |
| `zod` | 直接 | runtime | 4.4.3 | 4.6.6 | 1 high |
| `source-map-js` | 間接 | runtime | 1.2.1 | 1.2.2 | 1 high |
| `browserslist` | 間接 | dev | 4.28.4 | 4.28.7 | 1 high |
| `baseline-browser-mapping` | 間接 | runtime | 2.10.40 | 2.11.0 | 1 moderate |
| `minimatch` | 間接（ts-eslint） | dev | 10.2.5 | 11.0.8 | 1 moderate |
| `vitest` | 直接 | dev | 4.1.7 | 4.1.11 | 1 moderate |

### npm audit（修補前：28 筆，3 critical / 12 high / 13 moderate）

Dependabot 沒有列出、但 `npm audit` 有報的項目：

- `semver` 6.0.0–6.3.1、7.0.0–7.8.5（moderate，ReDoS）：`bullmq@5.x` 用精確版本鎖定（修補前裝的是 7.8.0，5.81.6 鎖的是 7.8.5）。
- `effect` ≤3.22.0（high，ReDoS）與 `deepmerge-ts` <8（high）：都來自 `prisma@6.19.3` → `@prisma/config`（鎖死版本）。
- `@typescript-eslint/*`（moderate）：經由 `minimatch`。

## 2. 已修（全部沒有跨 major）

| 變更 | 方式 | 解掉的 alerts |
|---|---|---|
| `next` 16.2.6 → **16.5.3**（`eslint-config-next` 同步升到 16.5.3） | `package.json` 直接相依，16.x 的 minor 升級 | next 全部 46 筆，連帶把 next 內建的 `postcss` 升到 8.5.23、`sharp` 升到 0.35.6、`baseline-browser-mapping` 升到 2.11.45 |
| `zod` ^4.4.3 → **^4.6.7** | 直接相依，minor | zod 1 筆 |
| `vitest`、`@vitest/coverage-v8` → **^4.1.12** | devDependency，patch | vitest、`@vitest/mocker`，並把 `vite` 帶到 8.4.4 |
| 間接相依刷新 | `npm audit fix`（不加 `--force`） | js-yaml 4.3.3、brace-expansion 1.1.22 / 5.1.6、cross-spawn 7.1.2、nanoid 3.3.20、source-map-js 1.3.0、browserslist 4.29.6、minimatch 11.0.18、postcss 8.5.23、typescript-eslint 8.76.0；`bullmq` 5.77.6 → 5.81.6、`ioredis` 5.11.0 → 5.11.1（都在原本的 `^` 範圍內） |
| `overrides.bullmq.semver = 7.8.6` | `package.json` overrides（patch） | semver（npm audit） |
| `overrides["@prisma/config"].effect = 3.22.6` | `package.json` overrides（3.x 內的 minor） | effect（npm audit） |

完成後：

- **Dependabot：76 筆 alert 全部被這次變更涵蓋**（lockfile 裡每個被標記的套件版本都已 ≥ 修補版本）。alert 要等這個分支合併進 `master`、Dependabot 重新掃描後才會關閉。
- **`npm audit`：28 → 3**（0 critical、3 high、0 moderate）。剩下的 3 筆是同一條 prisma 鏈，見第 3 節。

### 關於 lockfile

本機的 npm 10.9.8 在解析 `vitest@4.1.12` 的 optional peer（`@vitest/browser-playwright`）時，會因為 arborist bug 失敗（`Cannot read properties of null (reading 'edgesOut')`）。所以 lockfile 改用 **npm 11.21.2**（`npx npm@11`）產生，和 CI 一致（CI 用 Node 24，內建 npm 11）。npm 11 產生的 lockfile 拿掉了部分 `"peer": true` 標記，這是格式上的差異，不會改變解析結果。這份 lockfile 也另外用 npm 10 跑過 `npm ci` 驗證，見第 4 節。

## 3. 未修 / 需要人決定

| 項目 | 嚴重度 | 原因 | 建議 |
|---|---|---|---|
| `prisma` / `@prisma/client` 6.19.3 → 7.x（`@prisma/config` → `deepmerge-ts` <8） | high（npm audit；Dependabot 沒有列出） | 唯一的修補路徑是 prisma 7，屬於跨 major（generator、client 匯入方式、config 都有 breaking change）。`deepmerge-ts` 要升到 8 也是跨 major，不適合用 override 硬升。 | 另開一個任務規劃 Prisma 7 遷移。影響範圍：`prisma` 是 devDependency（CLI / build 時用），弱點是合併遞迴物件時 stack exhaustion，執行期不會吃到使用者輸入，實際風險低。 |
| `effect` 的 override | — | `@prisma/config` 鎖的是 `effect@3.21.0`，這裡用 override 升到 3.22.6（同 major）。`prisma generate`、build、test 都通過，但這不是 Prisma 官方測過的組合。 | 遷移到 Prisma 7 時把這條 override 移除。 |
| `bullmq` 6.x | — | npm audit 建議升 bullmq 6 來修 semver（跨 major）。這裡改用 `overrides.bullmq.semver` 處理，bullmq 留在 5.x。 | bullmq 6 升級另外評估；之後如果 bullmq 5.x 放寬 semver 的鎖定，就把 override 移除。 |
| `next` 16.2 → 16.5（minor，但跨了三個 minor） | 風險提示 | 屬於 framework 升級。`next build` 編譯、route 產生、型別檢查（排除 tests 時）都通過，但還沒在 staging 做 OAuth / Webhook / PayUNi 的 E2E。eslint-config-next 16.5 多了 `no-location-assign-relative-destination` 規則，在 4 個檔案產生 warning（不是 error）。 | 合併前在 staging 跑 `npm run test:e2e`、`npm run test:e2e:reviewer` 和一次 OAuth 登入回呼。 |
| `sharp` 0.34 → 0.35、libvips 1.2 → 1.3 | 風險提示 | next 16.5 要求 `sharp ^0.35.6`。圖片最佳化（`next/image`、`images.unsplash.com` remotePatterns）會用到它。 | staging 驗一下 landing page / profile 的圖片有沒有正常顯示。 |

## 4. 驗證

（指令都在 worktree 內執行，`.env.local` 指向本機 Supabase `127.0.0.1:55322`；沒有碰正式 DB，沒有部署。）

| 檢查 | 結果 |
|---|---|
| `npm audit` | 28（3 critical / 12 high / 13 moderate）→ **3 high**（只剩 prisma 鏈） |
| `npm run lint` | ✅ exit 0（0 errors，4 warnings，來自 eslint-config-next 16.5 新增的 `no-location-assign-relative-destination` 規則：`AdminPayoutBatchExportButton.tsx`、`InboxPilotProfileMenu.tsx`、`LoginForm.tsx`、`SignupForm.tsx`） |
| `npm run build` | ⚠️ exit 1，但**不是這次造成的**：Next 16.5.3 編譯成功（`Compiled successfully`），停在 TypeScript 檢查，9 個型別錯誤都在 `tests/`。拿乾淨的 `master` worktree（next 16.2.6、舊 lockfile）跑 `tsc --noEmit`，得到**完全相同的 9 個錯誤**（例如 `tests/unit/ai-team-local-models.test.ts` import 了 git 沒有追蹤的 `AI_TEAM/scripts/local-models.mjs`；fresh worktree 裡沒有這個檔案）。 |
| `npm run build`（暫時在 tsconfig 排除 `tests/`，跑完已還原） | ✅ exit 0：編譯 → 型別檢查 → collecting page data → 產生 101/101 個靜態頁面 → finalizing，全部通過 |
| `npm test`（`.env.local` 原樣） | ⚠️ exit 1：batch 12 的 `tests/meta-webhook.test.ts > rejects Meta webhook requests with an invalid signature` 超時（15s）。原因是 `.env.local` 的 `REDIS_URL` 主機無法解析，而 `src/lib/security.ts` 的 ioredis 設了 `maxRetriesPerRequest: null`，請求會一直卡住。**`master` 原本的相依套件（next 16.2.6 / vitest 4.1.7 / ioredis 5.11.0）也是同一個測試、同樣超時**，跟這次升級無關；`ai-team-yolo-release` 上的「Redis 快速失敗」commit 應該就是在修這個問題。 |
| `npm test`（worktree 自己的 `.env.local` 拿掉 `REDIS_URL`） | ✅ exit 0：16/16 batches 通過。其中 batch 15 發生一次 Windows access violation（exit 3221225477），runner 逐檔重跑 6 個檔案都通過。⚠️ 這次執行也清空了本機開發 DB 的部分資料，見第 7 節 |
| `npm ci`（用本機 npm 10.9.8 安裝新 lockfile） | ✅ exit 0（added 517 packages） |
| E2E（`test:e2e`、`test:e2e:reviewer`）、`payuni:smoke` | ❌ 沒跑：要啟動 dev server、需要瀏覽器 / 外部 sandbox，超出這次相依套件任務的範圍，建議合併前在 staging 補跑 |

## 5. Diff 摘要

- `package.json`：`next` 16.5.3、`eslint-config-next` 16.5.3、`zod` ^4.6.7、`vitest` / `@vitest/coverage-v8` ^4.1.12；新增 `overrides`（`bullmq` → `semver` 7.8.6、`@prisma/config` → `effect` 3.22.6）。
- `package-lock.json`：用 npm 11 重新解析；新增 30 個、移除 7 個、改版 112 個套件項目（大部分是 next / sharp / rolldown 的平台 binary）。
- `reports/ai-team/DEPENDENCY_SECURITY_AUDIT_2026-12-19.md`：本報告。

## 6. 剩餘風險與人類 blocker

- 這個分支是從 `master` 開出來的，**沒有**包含 `ai-team-yolo-release` 最新的三個 commit（OAuth APP_URL、IG 預設回覆 workspace 隔離、Redis 快速失敗）。如果要合進那條分支，`package.json` / `package-lock.json` 可能會衝突，建議衝突時用 npm 11 重新產生 lockfile。
- 需要人決定：Prisma 7 遷移的時程，以及是否接受 `effect` override。
- 合併前需要在 staging 跑 E2E（理由見第 3 節）。

## 7. 2026-12-25 後續更新與更正

基準：`master` @ `8926ec1`。12-19 的修補（`228f16d`）已經由 PR #149 合併，原本的 76 筆 alerts 都已關閉。

### 7.1 新出現的 2 筆 alerts

| 套件 | 嚴重度 | 來源 | 處理 |
|---|---|---|---|
| `es-toolkit` 1.49.0（GHSA-mc5p-3gj7-h877） | high | `recharts` | **已修**：升到 1.54.0，在 recharts 的 `^1.39.3` 範圍內，只改 lockfile。弱點在 `compat/template`，recharts 沒有用到這個函式。 |
| `cron-parser` 4.9.0（GHSA-r9w7-75q6-r884） | moderate | `bullmq` 5.81.6（精確鎖定 4.9.0） | **未修，需要人決定**：4.x 沒有修補版，要 ≥ 5.10.1。bullmq 5 呼叫的 `parseExpression` 在 cron-parser 5 已經移除（用 5.12.0 實測），用 override 硬升會弄壞 cron 排程；正解是升 bullmq 6（跨 major）。攻擊條件是由不受信任的人提供 cron 表達式，而 `src/`、`scripts/` 沒有使用 bullmq 的 repeat / job scheduler，目前觸發不到。 |

`npm audit` 現況：3 high（prisma → `@prisma/config` → `deepmerge-ts`）、2 moderate（bullmq → `cron-parser`）。

### 7.2 驗證（`master` @ `8926ec1` + es-toolkit 1.54.0）

| 檢查 | 結果 |
|---|---|
| `npm run lint` | ✅ 0 errors，4 warnings（和之前相同） |
| `npm run build` | ✅ exit 0，101/101 頁。之前的 9 個型別錯誤已由 `c421faa` 修掉，不必再排除 `tests/` |
| 完整測試 | ✅ 17/17 batches、99 個檔案通過。用 `run-tests.mjs` 的暫時副本拆成 3 份平行跑，不是直接執行 `npm test`；`REDIS_URL` 未設定。有 2 個 batch 發生 Windows access violation，逐檔重跑都通過 |
| E2E（CI 的 auth / contacts / inbox） | ✅ 45 passed、1 skipped |
| E2E（CI 的 simple release） | ✅ 12 passed |
| `/analytics` 圖表（暫時的檢查，沒有 commit） | ✅ 桌面和手機都有畫出折線、7 個點和 tooltip，沒有頁面錯誤 |
| `npm ci --dry-run`（npm 10.9.8） | ✅ exit 0 |
| `test:e2e:reviewer`、`payuni:smoke`、staging 上的 OAuth 回呼 | ❌ 沒跑 |

E2E 在本機 port 3141 上用獨立的臨時 schema 執行，跑完已刪除。Windows access violation 是既有問題，runner 從 2026-06-28（`a6c5432`）就有對應的處理。

### 7.3 更正

- 第 1 節 next 的嚴重度分布原本寫成 14 high / 22 moderate，正確是 12 high / 24 moderate（總數 46 不變）。
- 第 4 節原本沒有寫到 batch 15 的 access violation，已補上。
- **本機開發 DB 的資料**：12-19 拿掉 `REDIS_URL` 後跑的那次完整 `npm test`，踩到當時還沒修的測試隔離問題，`payuni-billing.test.ts` 對本機開發 DB（`127.0.0.1:55322`）執行了 `deleteMany()`，清掉 users、workspaces、訂閱、付款訂單和發票。只影響本機 DB。原因已由 `b849be7` 修掉，現在測試只能連 `test_*` schema。
- 第 6 節提到的分支差異和合併前事項已經過時，因為 PR #149 已合併。
