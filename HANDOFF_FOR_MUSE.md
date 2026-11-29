# 交接给 Muse：周承诺矩阵（WeekGrid 律师 4 周极简版）上线与坚果云加密同步部署

## 1. 压缩包内文件说明
* `index.html`：单文件、零构建依赖的 iOS PWA 网页应用，已完整内置：
  * 首页右侧精准 4 天（周一至周四）+ 右滑看后 3 天，全部文字自动换行无截断，一屏呈现 4 条泳道（W49–W52 4 周极简结构 + 顶部期限红线 + 工时统计）。
  * **已直接内置端到端本地加密（Web Crypto API `PBKDF2-SHA256` + `AES-GCM-256`）和坚果云 WebDAV 双向同步引擎**，无需重写前端加密逻辑。
* `cloudflare-worker.js`：现成的 ~55 行 Cloudflare Worker 透传代理脚本，用于解决浏览器直连坚果云 WebDAV (`https://dav.jianguoyun.com/dav/`) 的 CORS 跨域限制，并支持 `ALLOWED_ORIGIN` 来源域名白名单校验。
* `PRD.md`：原始产品需求与数据结构参考。

## 2. 需要 Muse 协助完成的 3 个上线步骤
1. **推送 `index.html` 到 GitHub Pages（$0）**
   * 新建或复用公开仓库（如 `weekgrid`），将 `index.html` 推至 `main` 分支根目录并开启 GitHub Pages，拿到访问地址 `https://<username>.github.io/weekgrid/`。
   * 注意：仓库内仅放空壳网页代码，不包含任何真实案件/客户数据。
2. **部署 `cloudflare-worker.js` 到 Cloudflare Workers（$0，每天 10 万次免费请求）**
   * 在用户的 Cloudflare 账号中新建 Worker（如 `weekgrid-dav`），粘贴 `cloudflare-worker.js` 部署，拿到 `https://weekgrid-dav.<subdomain>.workers.dev`。
   * 在 Worker 环境变量中设置 `ALLOWED_ORIGIN = https://<username>.github.io` 锁死请求来源，防止被他人调用。
3. **联调验证（iPhone Safari 主屏幕 + 电脑）**
   * 在坚果云网页端「账户信息 → 安全选项 → 第三方应用管理」新建应用名称 `WeekGrid`，生成专属**应用密码**（勿用主登录密码）。
   * 用 iPhone 自带 Safari 打开 GitHub Pages 网址 → 分享 → 添加到主屏幕。
   * 在应用的 `ME` 页面填入：Worker 地址、坚果云账号邮箱、应用密码、以及自定义的本地加密口令 → 点击「保存配置」→ 点击「上传」，确认坚果云 `/WeekGrid-Lawyer/weekgrid.enc.json` 已生成密文文件，再在电脑端填入相同配置点「拉取」验证双端解密同步成功。
