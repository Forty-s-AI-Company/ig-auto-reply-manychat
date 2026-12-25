# 部署文件

## Public paid launch gate deployment note

The public paid launch cleanup closes local code/documentation gates only. It should be deployed through the controlled Production deployment process, then verified with:

- Production `/api/health`.
- Tenant-safe smoke for unauthenticated workspace-scoped APIs.
- Simple-release smoke on the production custom domain.
- Staging `/api/health/staging` to confirm staging alias isolation.

Do not run Prisma, SQL, `migrate deploy`, or `db push` for this cleanup unless a later PR explicitly includes schema or data changes.

InboxPilot 可部署到 Vercel 或任何支援 Node.js 的平台。正式環境需搭配 PostgreSQL 與背景 worker。

## 架構

```text
Browser
  |
  v
Next.js Web App
  |
  +-- PostgreSQL / Supabase Postgres
  +-- Redis / BullMQ queue
  +-- External APIs: Meta, Telegram, PayUNI, AI providers
  |
  v
Worker process
  |
  +-- BullMQ job dispatch
  +-- Job table: broadcast_send, automation_continue, inbound_automation, sequence_send
```

## Vercel 部署

1. 在 Vercel 建立專案並連接 repository。
   - 專案名必須是 `inboxpilot`。
2. 設定 Build Command：

```bash
npm run build
```

3. 設定環境變數。最少需要：

```env
DATABASE_URL
DIRECT_URL
AUTH_SECRET
APP_URL
ADMIN_EMAIL
ADMIN_PASSWORD
ADMIN_NAME
REDIS_URL
```

完整列表請看 [environment-variables.md](./environment-variables.md)。

4. 部署後執行 DB migration：

```bash
npx prisma migrate deploy
```

依部署平台不同，可在 release job、CI pipeline 或本機指向 production DB 執行。
正式執行前請先照 [database-migration-runbook.md](./database-migration-runbook.md) 做 staging dry-run 與 rollback 準備。

### Custom domain alias automation

Production 與 staging custom domain 由 GitHub Actions 明確更新，不依賴 Vercel 自動指派：

```text
Production: inboxpilot.carry-digital-nomad.in.net
Staging:    staging.carry-digital-nomad.in.net
```

Vercel project setting:

- `autoAssignCustomDomains=false`
- 原因：避免 Production redeploy 自動把 `staging.carry-digital-nomad.in.net` 接到 Production deployment。

Staging 自動更新流程：

- Workflow: `.github/workflows/update-staging-alias.yml`
- Trigger: GitHub `deployment_status=success` 或手動 `workflow_dispatch`
- Allowed source: `staging` branch 的 Ready Preview deployment
- Alias target: `staging.carry-digital-nomad.in.net`
- Guard: 若 Vercel inspect 顯示 `target=production`，直接跳過

Production 自動更新流程：

- Workflow: `.github/workflows/update-production-alias.yml`
- Trigger: GitHub `deployment_status=success` 或手動 `workflow_dispatch`
- Allowed source: Ready Production deployment
- Alias target: `inboxpilot.carry-digital-nomad.in.net`
- Guard: 若 Vercel inspect 不是 `target=production`，直接跳過

這兩個 workflow 彼此互斥，並且都拒絕把 custom domain 當成 source URL，避免 domain alias loop。

GitHub Secrets 需求：

```text
VERCEL_TOKEN   必填
VERCEL_SCOPE   選填，Vercel team / scope slug；個人專案可不填
```

手動 fallback：

```bash
npx vercel alias set <preview-deployment-url> staging.carry-digital-nomad.in.net
npx vercel alias set <production-deployment-url> inboxpilot.carry-digital-nomad.in.net
```

## Worker 部署

Next.js web process 不會常駐處理 job。`vercel.json` 已排定每分鐘呼叫 `/api/cron/worker`（需要 Vercel Pro，且只在 Production deployment 執行），所以沒有獨立 worker 時，排程工作最多約晚一分鐘。需要更低延遲或更高流量時，再另外部署 worker：

```bash
npm run worker
```

正式環境建議設定 `REDIS_URL`，worker 會啟用 BullMQ 並從 Redis 消費 job。每個 job 仍會先寫入 PostgreSQL `Job` table；Redis 只負責分發與延遲排程，所以 DB 仍保留審計與 fallback。未設定 `REDIS_URL` 時，worker 會退回 DB polling 模式。

Worker 會處理：

- 廣播發送
- automation wait continuation
- inbound automation
- sequence send
- reminder / periodic maintenance

建議 worker 環境變數：

```env
REDIS_URL="redis://..."
JOB_QUEUE_NAME="inboxpilot-jobs"
WORKER_CONCURRENCY="5"
WORKER_INTERVAL_MS="5000"
WORKER_DB_BATCH_SIZE="10"
```

`/api/cron/worker` 與獨立 worker 可以同時執行，job 會先被鎖定才處理。Production 必須設定 `CRON_SECRET`，否則 cron 會回 500、不處理任何 job。正式高併發不應只依賴 Vercel API route。

Job 處理規則：

- 失敗後隔 30 秒、2 分鐘重試，第 3 次仍失敗才計入失敗。
- 超過預定時間 24 小時（`JOB_MAX_OVERDUE_HOURS`）的 job 會標記失敗、不送出，避免 worker 停擺後恢復時，把過期訊息補發給客戶。
- Cron 每分鐘輪詢 IG 留言，因為 Meta 要通過 App Review 才會送留言 webhook。只處理自動化最後一次儲存或啟用之後、且在 24 小時內的留言，不會回覆舊留言；套用到所有貼文的流程只看最近 10 篇。

## Cron

目前有 API route 可供平台 cron 呼叫：

```text
GET /api/cron/refresh-ai-models
GET /api/cron/refresh-instagram-tokens
GET /api/cron/worker
```

三者都已在 `vercel.json` 排定，並需要 `CRON_SECRET`。

## Webhook URLs

正式環境必須使用公開 HTTPS URL：

```text
https://your-domain.com/api/webhooks/meta
https://your-domain.com/api/webhooks/telegram
https://your-domain.com/api/webhooks/whatsapp
https://your-domain.com/api/billing/payuni/return
https://your-domain.com/api/billing/payuni/notify
```

## Supabase

Supabase 專案名必須是 `IG Auto Reply ManyChat`。

建議使用 Supabase pooler 作為 Prisma `DATABASE_URL`，direct connection 作為 `DIRECT_URL`：

```env
DATABASE_URL="postgresql://postgres.<ref>:<password>@...pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://postgres.<ref>:<password>@...pooler.supabase.com:5432/postgres?sslmode=require"
```

RLS SQL 參考：

```text
docs/security/supabase-rls-fix.sql
```

## Production checklist

- 操作 Chrome / Facebook / Meta / Vercel / Supabase 後台前，必須先確認是否需要使用 `@chrome`。
- Facebook Business 帳號名必須是 `林元`。
- Vercel 專案名必須是 `inboxpilot`。
- Supabase 專案名必須是 `IG Auto Reply ManyChat`。
- PayUNI 目前使用測試站；正式站仍在審核中，不得切換正式金流。
- `AUTH_SECRET` 至少 32 字元，且不可使用開發值。
- 所有 API key/token 只放 server env。
- `APP_URL` 設為正式 HTTPS domain。
- PayUNI return/notify URL 與商店後台一致。
- OAuth redirect URLs 與 Meta App 後台一致，建議使用 `/api/oauth/meta-instagram/callback` 與 `/api/oauth/meta-facebook/callback`。
- Worker 已部署且能連 DB。
- Worker 已設定 `REDIS_URL` 並能消費 BullMQ job。
- Cron 已設定。
- DB migration 已執行。
- Supabase RLS 已套用並測試。
- 壓測方案與結果請記錄在 [performance-load-test-plan.md](./performance-load-test-plan.md)。
