# AI Spend Incident Kit — purchase-intent experiment

`ASIK-FOUNDING-01` is a packaged, not-deployed revenue smoke test. It offers a local Markdown/CSV incident-review kit for **USD 49 one time** and uses a bounded public GitHub issue as the only observable demand signal.

This directory is independent from the frozen MarginFence release chain. It neither reads nor ships frozen artifacts and makes no provider, billing, provenance, audit, savings, or assurance claim.

## Run locally

Open `index.html` directly, or serve this directory with any static server:

```sh
python3 -m http.server 8080 --directory experiments/ai-spend-incident-kit
```

Then open `http://127.0.0.1:8080`.

No install, build, backend, database, cookie, analytics, account, payment processor, API key, upload, or third-party runtime is required.

## Test

```sh
node --test experiments/ai-spend-incident-kit/test/*.test.js
```

The form accepts only allowlisted selections. It prepares a GitHub issue URL locally; the visitor must review and submit it. Never place private incident details or provider, usage, billing, customer, account, project, invoice, credential, screenshot, export, or log data in that public issue.

## Signal rules

- Valid demand: a non-team GitHub account submits the prepared public issue, accepts `ASIK-FOUNDING-01` at USD 49, and leaves it open for reply.
- Invalid: views, clicks, copies, drafts, stars, tests, internal posts, vague interest, duplicates, or issues containing prohibited data.
- Revenue changes only after real, settled, non-refunded payment. A public issue is not a payment, user, customer, or sale.
- The 14-day clock starts only after a public page URL exists and an end-to-end external issue test passes. This local package does not start the clock.

## 中文交接

这是一个已打包但**尚未部署**的静态付费意向实验。页面固定测试 `USD 49`，不收自由文本、不上传文件、不读取真实 provider 数据。用户只有在 GitHub 上亲自提交预填公开 issue 后，才形成可观察的 purchase intent；页面访问、按钮点击与复制文本都不计数。当前 Revenue 仍为 `$0`，Users 仍为 `0`。
