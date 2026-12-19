<div align="center">

<img src="https://github.com/kingdream-cn.png?size=120" width="88" height="88" alt="KingDream" style="border-radius: 50%;" />

# KingDream's Blog

聚焦 **ROS2、具身智能、机器人开发、仿真训练与 AI Agent 工程实践** 的个人静态博客。

[![Deploy](https://github.com/kingdream-cn/kingdream-cn.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/kingdream-cn/kingdream-cn.github.io/actions/workflows/deploy.yml)
[![Hexo](https://img.shields.io/badge/Hexo-5.4-0e83cd?style=flat-square&logo=hexo&logoColor=white)](https://hexo.io/)
[![Butterfly](https://img.shields.io/badge/Theme-Butterfly%205.7-0284c7?style=flat-square)](https://butterfly.js.org/)

[在线访问](https://kingdream-cn.github.io) · [技术专栏](https://kingdream-cn.github.io/tech/) · [生活随笔](https://kingdream-cn.github.io/life/) · [RSS 订阅](https://kingdream-cn.github.io/atom.xml)

</div>

---

## 站点特点

- **极简单栏首页与静态写作热力图**：构建期由 [`scripts/blog-heatmap.js`](scripts/blog-heatmap.js) 直接生成 GitHub 风格 52 周写作热力图，零外部 API 请求；内置轻量 BFS 自动寻路贪吃蛇动画（支持一键开关，离开视野自动暂停），点击亮色格子直达对应文章。
- **护眼明暗双主题**：浅色模式采用柔和浅灰白 + 沉稳青蓝点缀；暗色模式采用 GitHub Dark 炭灰底色、柔和灰白正文及图片防刺眼降亮滤镜，支持导航栏一键切换。
- **零卡顿性能设计**：全站使用系统原生无衬线字体栈、原生图片懒加载（`loading="lazy"`），无重型动画脚本或外链字体阻塞。
- **双板块内容架构**：通过 [`scripts/section-pages.js`](scripts/section-pages.js) 自动生成 `/tech/`（技术）与 `/life/`（生活）独立分页列表；文章页保留吸顶目录（TOC）与最新文章侧边栏。
- **开箱即用的基础能力**：本地全文搜索（`search.json`）、Utterances 评论（GitHub Issues）、Atom Feed、Sitemap 及 GitHub Actions 自动部署。

## 目录结构

```text
.
├── .github/workflows/deploy.yml   # 推送 main 自动构建并发布至 gh-pages
├── _config.yml                    # Hexo 站点配置
├── _config.butterfly.yml          # Butterfly 主题配置
├── scripts/
│   ├── blog-heatmap.js            # 静态博客写作热力图 Helper
│   └── section-pages.js           # 「技术 / 生活」双板块列表生成器
├── source/
│   ├── _posts/                    # Markdown 文章源码
│   ├── css/custom.css             # 极简明暗主题、卡片与热力图样式
│   ├── js/heatmap-tip.js          # 热力图浮层提示、贪吃蛇与邮箱一键复制
│   ├── img/posts/<slug>/          # 按文章 slug 归档的封面与配图
│   └── {about,categories,tags,link,message,projects}/
└── themes/butterfly/              # 定制化 Butterfly 主题模板
```

## 本地开发与部署

> [!NOTE]
> 环境要求：Node.js >= 18、npm >= 8。

```bash
# 安装依赖
npm install

# 本地预览（默认 http://localhost:4000）
npm run server

# 清理并构建静态产物到 public/
npm run clean && npm run build
```

向 `main` 分支执行 `git push` 后，GitHub Actions 会自动构建并将 `public/` 发布至 `gh-pages` 分支，无需手动运行 `hexo deploy`。

## 写作约定

```bash
npx hexo new post <article-slug>
```

- 分类归属顶层 `技术` 或 `生活`（可继续挂二级分类，如 `技术 / 机器人开发`），以便自动进入 `/tech/` 或 `/life/` 板块。
- 文章封面与配图统一放置在 `source/img/posts/<article-slug>/` 目录下，封面命名建议为 `cover.jpg` / `cover.png`。

## 联系

- GitHub：[@kingdream-cn](https://github.com/kingdream-cn)
- Email：`2730970347@qq.com`
