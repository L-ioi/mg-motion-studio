# MG Motion Studio 2.1

简约高级、扁平化风格的网页端 MG 动画制作器。

## 当前功能
- 30 种固定动画预设，分为文字、图形、数据、信息、转场等类型
- 动画画布比例：16:9、9:16、1:1
- 实时预览、播放/暂停、时间定位
- 关键帧：图层位置 X/Y、缩放、透明度；关键帧间缓动插值
- 关键帧添加、定位、复制、删除
- PNG/JPG/WebP/SVG 素材导入；TTF/OTF/WOFF/WOFF2 字体加载
- 图层显示/隐藏、锁定/解锁、排序、删除
- 工程 JSON 保存与重新打开（图片素材会一并写入工程文件）
- WebM 视频导出、透明 PNG 序列 ZIP 导出
- MP4/H.264 导出通过独立 FFmpeg 服务完成

## 本地运行
要求 Node.js 18+。

```bash
npm install
npm run dev
```

访问 http://localhost:5173

## MP4 服务
系统安装 FFmpeg 后，在另一个终端运行：

```bash
npm run server
```

默认请求 `http://localhost:3001`。如果 MP4 转码服务部署在其他地址，可在 `.env` 设置：

```bash
VITE_MP4_API_URL=https://你的转码服务域名
```

MP4 服务需要允许网页域名跨域访问。透明交付优先使用 PNG 序列；MP4/H.264 通常不包含 Alpha 通道。

## 部署到 Cloudflare Pages
推荐使用 Git 集成部署：将项目推送到 GitHub，在 Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git 中选择仓库。构建命令填写 `npm run build`，输出目录填写 `dist`，框架选择 Vite。详细步骤见 `CLOUDFLARE_PAGES.md`。

静态网页可部署到 Cloudflare Pages。MP4 转码服务是独立 Express + FFmpeg 服务，需要另外部署并设置 `VITE_MP4_API_URL`；未配置远程转码服务时，MP4 按钮会回退下载 WebM。PNG 序列导出在浏览器本地完成。

## 说明
当前是可运行的前端原型，不等同于 After Effects。动画模型采用预设驱动；关键帧控制当前支持图层变换属性。复杂路径编辑、逐字符图层拆分、音频轨道、曲线图编辑器及云端工程同步仍可继续迭代。
