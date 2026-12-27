<div align="center">

<img src="https://github.com/kingdream-cn.png?size=120" width="88" height="88" alt="KingDream" style="border-radius: 50%;" />

# KingDream's Blog

聚焦 **ROS 2、具身智能、机器人开发、仿真训练与 AI Agent 工程实践** 的个人技术博客。

[![Deploy](https://github.com/kingdream-cn/kingdream-cn.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/kingdream-cn/kingdream-cn.github.io/actions/workflows/deploy.yml)
[![Hexo](https://img.shields.io/badge/Hexo-5.4-0e83cd?style=flat-square&logo=hexo&logoColor=white)](https://hexo.io/)
[![Butterfly](https://img.shields.io/badge/Theme-Butterfly%205.7-0284c7?style=flat-square)](https://butterfly.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[在线访问](https://kingdream-cn.github.io) · [技术专栏](https://kingdream-cn.github.io/tech/) · [生活随笔](https://kingdream-cn.github.io/life/) · [交互演示](https://kingdream-cn.github.io/demos/weekly-craft/) · [RSS 订阅](https://kingdream-cn.github.io/atom.xml) · [界面预览](#界面预览) · [前端定制](#前端定制与工程实现)

</div>

---

## 界面预览

[![KingDream's Blog 浅色首页：单栏概览卡片、52 周静态写作热力图与贪吃蛇、分类标签筛选与文章列表](.github/assets/preview-home-light.png)](https://kingdream-cn.github.io)

> 首页采用极简单栏信息卡片 + 52 周静态写作热力图（内置可开关 BFS 贪吃蛇彩蛋）+ 分类/标签快捷筛选 + 卡片式文章流。

<details>
<summary><strong>展开查看暗色护眼模式与文章阅读页</strong></summary>

<br/>

**暗色护眼模式**（GitHub Dark 炭灰底色、柔和灰白正文及图片防刺眼降亮滤镜，支持导航栏一键切换）：

![KingDream's Blog 暗色模式首页](.github/assets/preview-home-dark.png)

**文章阅读页**（保留顶部封面头图、吸顶目录 TOC 与最新文章侧边栏）：

![KingDream's Blog 文章阅读页](.github/assets/preview-post.png)

</details>

## 前端定制与工程实现

在 Butterfly 5.7 基础上做了面向阅读体验与零阻塞加载的深度定制：

| 模块 | 实现 |
| :--- | :--- |
| **静态写作热力图** | [`scripts/blog-heatmap.js`](scripts/blog-heatmap.js) 在构建期直接聚合近 52 周文章数与字数并输出 HTML，零外部 API 请求，点击亮色格子直达对应文章 |
| **热力图贪吃蛇彩蛋** | [`source/js/heatmap-tip.js`](source/js/heatmap-tip.js) 基于纯原生 JS 实现 BFS 自动寻路与悬浮提示，支持一键开关、`IntersectionObserver` 离屏暂停及 `prefers-reduced-motion` 适配 |
| **双板块内容架构** | [`scripts/section-pages.js`](scripts/section-pages.js) 按顶层分类自动生成 `/tech/`（技术）与 `/life/`（生活）独立分页列表 |
| **护眼明暗双主题** | [`source/css/custom.css`](source/css/custom.css) 定义低饱和浅灰白 + 沉稳青蓝浅色主题，以及 GitHub Dark 炭灰底色 + 图片降亮滤镜暗色主题，导航栏一键切换 |
| **首屏与零阻塞性能** | 系统原生无衬线字体栈，无外链字体与重型动画阻塞；首页前 2 篇封面启用 `loading="eager"` + `fetchpriority="high"` 与 WebP 压缩，其余图片懒加载 |
| **基础能力与自动部署** | 本地全文搜索（`search.json`）、Utterances 评论（GitHub Issues）、Atom Feed、Sitemap 及 GitHub Actions 推送 `main` 自动构建发布至 `gh-pages` |

## 精选文章与交互演示

- [机器人小团队的代码和任务怎么管](https://kingdream-cn.github.io/2026/12/19/robotics-team-collaboration/) — ROS 2 团队协作规范、`AGENTS.md` 约束与轻量任务进度管理
- [八界杯决赛复盘｜我们用一周教机器人陪孩子玩寻宝](https://kingdream-cn.github.io/2026/12/15/bajie-treasure-hunt/) — 真机全流程任务编排、VLM 选点与赛期工程权衡（含真机实录）
- [ROS 中的仿真有哪几种](https://kingdream-cn.github.io/2026/12/09/ros-simulation-types/) — Gazebo、Isaac Sim 等机器人仿真体系梳理
- [二十几行写个 MCP server](https://kingdream-cn.github.io/2026/11/21/mcp-llm-to-agent-skill/) — 从 LLM 工具调用到 MCP 与 Agent Skill 的底层逻辑
- [我给具身智能周刊写了个编刊工具](https://kingdream-cn.github.io/2026/11/15/weekly-automation-skill/) — `weekly-craft` 自动化编刊工具设计复盘（附 [在线交互演示](https://kingdream-cn.github.io/demos/weekly-craft/)）

## 目录结构

```text
.
├── .github/
│   ├── assets/                    # README 界面预览截图（不参与 Hexo 构建）
│   ├── workflows/deploy.yml       # 推送 main 自动构建并发布至 gh-pages
│   └── dependabot.yml             # 每月依赖更新检查（忽略 Hexo 跨大版本升级）
├── LICENSE                        # 仓库代码与定制脚本 MIT 许可证
├── _config.yml                    # Hexo 站点配置
├── _config.butterfly.yml          # Butterfly 主题配置
├── scaffolds/post.md              # 新建文章默认 Frontmatter 模板
├── scripts/
│   ├── blog-heatmap.js            # 静态博客写作热力图 Helper
│   └── section-pages.js           # 「技术 / 生活」双板块列表生成器
├── source/
│   ├── _posts/                    # Markdown 文章源码
│   ├── css/custom.css             # 极简明暗双主题、卡片与热力图样式
│   ├── js/heatmap-tip.js          # 热力图浮层提示、贪吃蛇与邮箱一键复制
│   ├── demos/weekly-craft/        # 站内托管的周刊编刊流程交互演示
│   ├── img/posts/<slug>/          # 按文章 slug 归档的封面与配图
│   └── {about,categories,tags,link,message,projects}/
└── themes/butterfly/              # 定制化 Butterfly 主题模板
```

## 本地开发与写作约定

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

新建文章：

```bash
npx hexo new post <article-slug>
```

推荐 Frontmatter（与 [`scaffolds/post.md`](scaffolds/post.md) 保持一致）：

```yaml
---
title: 文章标题
date: 2026-12-27 12:00:00
updated: 2026-12-27 12:00:00
categories:
  - 技术            # 顶层为「技术」或「生活」，可继续挂二级分类
tags:
  - ROS2
description: 一句话摘要
cover: /img/posts/<article-slug>/cover.webp
---
```

- 顶层分类填写 `技术` 或 `生活`（可继续挂二级分类，如 `技术 / 机器人开发`），文章会自动归入 `/tech/` 或 `/life/` 板块。
- 封面与配图统一放置在 `source/img/posts/<article-slug>/` 目录下，封面优先使用压缩后的 `cover.webp`（也支持 `cover.jpg` / `cover.png`）。

## 许可与版权

- **代码、主题定制与脚本**：基于 [MIT License](LICENSE) 开源，欢迎参考或二次定制。
- **原创文章、配图与实拍素材**：版权归作者所有，采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 许可协议，转载请注明作者与原文链接。

## 联系

- GitHub：[@kingdream-cn](https://github.com/kingdream-cn)
- Blog：[kingdream-cn.github.io](https://kingdream-cn.github.io)
- RSS：[atom.xml](https://kingdream-cn.github.io/atom.xml)
- Email：`2730970347@qq.com`
