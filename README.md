# Jasper Tate · 个人主页

基于 Astro 的静态个人主页，面向 Cloudflare Pages。设计说明见 [DESIGN.md](./DESIGN.md)，剩余工作见 [TODO.md](./TODO.md)。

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

- 编辑 `src/data/site.ts` 更新个人资料、引言、区块标题、项目、导航和时区；可选内容留空时不显示。
- `contacts` 是联系方式数组：`label` 和 `value` 为显示内容，`href` 可填网址、`mailto:` 或 `tel:`，`copy` 可设置复制内容，`external` 控制是否新窗口打开；不填可选字段即可展示纯文本。
- `motion` 可关闭首屏动态光场（`cinematic`），或调整动画周期（`duration`，秒）和透明度（`intensity`，0 到 1）。动态效果遵循系统减少动画设置。
- `email` 和 `links` 同时用于结构化数据、页脚及仓库入口；修改联系方式时请一并检查这些配置。
- 页面顺序：`src/pages/index.astro`；各区块：`src/components/`。
- 主题、排版及响应式样式：`src/styles/global.css`；交互：`src/scripts/main.ts`。
- 项目预览结构在 `src/components/Work.astro`：`cover` 控制代码生成的动态预览（`song`、`blog`、`quote`、`more`），也可用可选的 `image` / `imageAlt` 配置替换为真实图片；项目卡片悬停时会显示详情，触屏设备会直接显示。
- 修改正式域名时，同时调整 `astro.config.mjs` 的 `site` 与 `src/data/site.ts` 的 `url`，并检查分享图和 canonical 地址。

## Cloudflare Pages 部署

将项目推送至 Git 仓库后，在 Cloudflare Pages 连接仓库：构建命令为 `npm run build`，输出目录为 `dist`。配置满足 Astro 要求的 Node.js 版本。静态站点无需服务器端适配器。

也可在完成 Cloudflare 登录、确认项目名称后使用 `npm run deploy`；该脚本当前指定项目名 `jasper-home`，必要时先修改 `package.json`。不要在未确认账号、项目名和域名前执行部署。

字体、图标、分享图及 Cloudflare `_headers` 位于 `public/`。上线前替换占位域名并完成浏览器验收。
