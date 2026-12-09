# Jasper Tate · 个人主页

基于 Astro 的静态个人主页，计划部署到 Cloudflare Pages。设计说明见 [DESIGN.md](./DESIGN.md)，剩余工作见 [TODO.md](./TODO.md)。当前项目仍在开发中，尚未完成构建和浏览器验收。

## 本地开发

安装符合 Astro 版本要求的 Node.js，然后在项目目录运行：

```sh
npm install
npm run dev
npm run build
npm run preview
```

本环境 Windows PowerShell 若阻止执行 `npm.ps1`，可改用 `npm.cmd`，例如 `npm.cmd run build`。网络需要代理时，请按本机环境配置 npm 或 HTTP(S) 代理。

## 内容维护

- 编辑 `src/data/site.ts` 更新个人资料、引言、项目、技术栈和链接。
- 页面顺序：`src/pages/index.astro`；各区块：`src/components/`。
- 主题、排版及响应式样式：`src/styles/global.css`；交互：`src/scripts/main.ts`。
- 项目卡片示意图及「更多仓库」文字目前写在 `src/components/Work.astro`；修改对应内容时请一并更新。统计数字也需要手工更新。
- 修改正式域名时，同时调整 `astro.config.mjs` 的 `site` 与 `src/data/site.ts` 的 `url`，并检查分享图和 canonical 地址。

## Cloudflare Pages 部署

将项目推送至 Git 仓库后，在 Cloudflare Pages 连接仓库：构建命令为 `npm run build`，输出目录为 `dist`。配置满足 Astro 要求的 Node.js 版本。静态站点无需服务器端适配器。

也可在完成 Cloudflare 登录、确认项目名称后使用 `npm run deploy`；该脚本当前指定项目名 `jasper-home`，必要时先修改 `package.json`。不要在未确认账号、项目名和域名前执行部署。

上线前应先补齐 `public/` 下所引用的字体、favicon、`og.png` 和 `apple-touch-icon.png`，完成构建及桌面、移动端验收。Cloudflare 的 `_headers` 等配置目前尚未添加。
