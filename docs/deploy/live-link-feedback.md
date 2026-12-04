# 直播链接反馈：配置与排查

浏览器 → `POST /api/live-feedback` → spongy-nps → 飞书反馈群。接口约定见
spongy-nps 仓库的 `docs/spec/time-overlay.md`，对接代码集中在
`src/lib/live/spongy-nps.ts`。

## 环境变量

在 Vercel → 团队 `spongylabs` → 项目 `time-overlay` → Settings →
Environment Variables 添加，Environment 只勾选 **Production**。下一次部署后生效。

| 变量名 | 必填 | 值 |
| --- | --- | --- |
| `NPS_PRODUCT_KEY` | 是 | spongy-nps 为 `time_overlay` 生成的产品密钥，标为 Sensitive |
| `NPS_API_ORIGIN` | 否 | 不填时用 `https://nps.yansoul.com`；本地联调才需要改 |

没有密钥时接口直接返回 503，页面其他功能不受影响。不要加 `NEXT_PUBLIC_` 前缀，
真实值不进 Git、Linear 或聊天。

## 限流

每个来源地址 10 分钟 10 次，单个服务端实例合计每分钟 20 次。每次提交请求上游
2 次，所以单个实例每分钟最多 40 次，低于 spongy-nps 按 IP 每分钟 60 次的限制。
计数保存在实例内存里，多个实例各算各的。数值在 `src/lib/live/live-feedback-limits.ts`。

## 排查

在 Vercel Runtime Logs 搜索 `[live-feedback]`。日志只有问卷名和原因，没有原话和
联系方式。

| `reason` | 含义 |
| --- | --- |
| `network` / `timeout` | 连不上 spongy-nps，或 5 秒内没完成 |
| `PRODUCT_KEY_INVALID` | 密钥不对 |
| `no_active_survey` | spongy-nps 还没上线这两份问卷 |
| `RATE_LIMITED` / `overall_limit` | 触发上游限流 / 本站合计限流 |
