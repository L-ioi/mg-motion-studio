# 部署到 Cloudflare Pages

## 推荐方式：连接 Git 仓库

1. 将本项目完整上传到 GitHub 仓库。
2. 登录 Cloudflare Dashboard，打开 **Workers & Pages**。
3. 选择 **Create application** → **Pages** → **Connect to Git**。
4. 授权并选择刚才的 GitHub 仓库。
5. 构建设置填写：
   - Framework preset：`Vite`
   - Build command：`npm run build`
   - Build output directory：`dist`
   - Root directory：`/`（项目根目录）
6. 点击 **Save and Deploy**。首次构建完成后，Cloudflare 会分配 `*.pages.dev` 地址。

## 重要说明

- 本项目是 Vite + React 项目，Cloudflare Pages 会在构建阶段安装 `package.json` 中的依赖并生成 `dist`。不要把源代码 ZIP 直接当成 `dist` 上传。
- 当前项目的透明 PNG 序列导出在浏览器本地完成。
- WebM 可由浏览器端导出。
- MP4/H.264 需要额外部署 `server/` 中的 Express + FFmpeg 服务，并将 `VITE_MP4_API_URL` 设置为该服务的公开 HTTPS 地址。未配置远程 MP4 服务时，MP4 导出会回退为 WebM。
- MP4 服务还需配置 CORS，允许你的 `pages.dev` 域名访问。
