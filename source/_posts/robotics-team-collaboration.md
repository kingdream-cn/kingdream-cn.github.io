---
title: '机器人小团队的代码和任务怎么管'
tags:
  - 机器人开发
  - Git
  - 团队协作
  - AI编程
  - 项目管理
categories:
  - 技术
  - 机器人开发
keywords: 机器人开发, Git协作, PR规范, AGENTS.md, MoveIt 2, 钉钉AI表格, 项目管理
description: 结合机器人小团队真机联调常见的协作问题，整理一套够用又不折腾人的做法：参考 MoveIt 2 的代码最小规则、AGENTS.md 约束和防文档爆炸，以及用钉钉 AI 表格管任务进度的上手步骤。
cover: /img/posts/robotics-team-collaboration/cover.webp
abbrlink: 58312
date: 2026-12-19 10:00:00
updated: 2026-12-19 10:00:00
---

三五个人一起做机器人项目，写代码往往不是最耗时间的，互相扯皮、代码合了又撤、改了又改才最磨人。

举个很常见的例子。一个小团队共用一台真机，有人负责导航和底盘控制，有人写视觉和机械臂抓取，有人接语音或者主流程。前半周大家各干各的，看着进展飞快；到了联调那天，问题全冒出来了：有人直接往 `main` 推了一堆调试代码把主干搞挂了，一个 PR 里塞了视觉改动顺带改了导航配置，一跑真机出问题都不知道该回滚哪一半；更离谱的是，有人顺手把几个 G 的 `bag` 包和录屏推上了 Git，队友拉个代码半小时下不完。

至于进度，全靠在微信群或钉钉群里爬楼问“你那边调通了没”。

我在网上搜索研发规范，不少都是大厂那种，动辄几十页，小团队根本落不下去（真照着做，人全去填表写流程了，没人调机器人）。后来我看了一圈成熟开源项目的做法，比如 ROS 2 生态里的 [MoveIt 2](https://github.com/moveit/moveit2)，又结合最近学习的一些规范和表格盯进度等方法，攒了一套尽量轻的协作规矩。

核心就管三件事：代码、AI 队友、任务进度。

```
机器人小团队协作
├── 管代码：Git 分支 / Commit / PR 最小规则
├── 管 AI：AGENTS.md 唯一事实源 + 定期删过期文档
└── 管进度：钉钉 AI 表格（项目主表 + 任务表 + 视图/风险/仪表盘）
```

<!-- more -->

## 先把代码管住：一套最小协作规则

我以前觉得小团队没必要搞 PR，直接推 `main` 多快。直到看过几次“合进去、真机跑崩、紧急 revert、再拆开重合”的循环，才明白快那一分钟，后面要赔进去一下午。

看看 [MoveIt 2](https://github.com/moveit/moveit2) 这种几十上百人一起改的机器人仓库，它能一直保持能编译、能跑通，靠的不是每个人有多自觉，而是把最底线的几条卡死：主分支保护、小 PR、必须评审、能随时回滚。

小团队照搬全套没必要，但我整理过一份最小规则集，删到只剩下面这几条，基本够用。

### 1. 分支怎么拉

- **`main` 主分支强制保护**：禁止直接 `push`，禁止 `force-push`，所有修改必须走 PR 合并，项目负责人也不例外。
- **从最新的 `main` 拉分支**，名字带语义：`feat/xxx`（新功能）、`fix/xxx`（修 bug）、`refactor/xxx`（重构）、`docs/xxx`（改文档）。
- **一个分支只干一件事**，对应一个需求或 issue。顺手看到的无关问题，别塞进同一个分支，另开分支提 PR。
- **合完就删**。功能分支合并后立刻删掉，不然两周后仓库里躺着二十个不知道谁建的分支。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/branch-protection.jpg" alt="main 主分支受保护、语义化功能分支以及未通过的 CI 检查拦截"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">把 main 保护起来，功能分支按语义命名，CI 没过就会直接拦住。</figcaption></figure>

### 2. Commit 怎么写，哪些东西别入库

每次 commit 只做一类改动，算一个逻辑单元。提交信息用「祈使句 + 对象（+ 问题/结果）」，比如「新增机械臂松爪恢复命令」「修复导航点位坐标系偏移」。

判断这条 commit 写得合不合格，有一个很简单的标准：**只看标题，队友能不能答出“改的是哪个东西、改完有什么不同”**。像 `update`、`fix bug`、`try` 这种词，一律禁止。

开发过程中难免有一堆 `fix review`、`尝试修 CI` 这种临时提交，别让它们留在主分支历史里，合并时用 squash 压干净。

还有一条对机器人开发特别重要：**构建产物、日志、缓存、`bag` 包、现场录屏，统统不要提交。** 写进 `.gitignore`，并且把 `.gitignore` 提交入库。等 `bag` 包真的进了 Git 历史，再清仓库可比提前写一行忽略规则麻烦多了。

### 3. PR 怎么审，怎么合

小团队写 PR 最怕两种极端：一种是一次交两千行，评审人根本看不下去，闭着眼睛点 Approve；另一种是描述栏空白，全靠嘴说。

我的要求很简单：

1. **小而独立**：一个 PR 只解决一件事，能独立评审、独立回滚。大功能拆成几个小 PR 合。
2. **描述必填六项**：目的、改动范围、实现思路、测试证据、影响面、回滚方案。不用写长篇大论，每项一两句话就行，但不能空着。
3. **不能自己批自己的 PR**，必须队友看。而且机器人代码和纯 Web 不太一样，重要改动别只在网页上看 diff，拉到本地 `checkout` 分支实际编译跑一遍（有条件最好上仿真或真机验证）。
4. **评审意见分三类**：
   - `blocking`：阻塞合并，必须改完；
   - `question`：有疑问，讨论达成共识再说；
   - `nit`：微小格式建议，作者可以酌情不改，别为了一个空格卡住合并。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/pr-approval.jpg" alt="PR 描述写清改动范围、必须指定队友评审通过才能合并"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">即使检查全绿，没拿到队友 Approval 合并按钮也是灰的；改动范围要写在描述里。</figcaption></figure>

合并策略也别纠结，按两条选就行：

- **绝大多数情况用 `Squash merge`**：不管分支里有多少次调试提交，合进 `main` 都压成一条干净的提交，以后真机出问题，`git revert` 一下就能撤回。
- **只有一种情况用 `Create a merge commit`**：分支里多个 commit 每一条都干净、逻辑强相关、且每一步都有独立保留价值。
- 同一个 PR 里塞了互不相关的改动？直接打回拆 PR，不合。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/merge-options.png" alt="GitHub PR 合并按钮下拉选项：Squash and merge 与 Create a merge commit"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">GitHub 合并按钮下拉菜单：平时默认选 Squash and merge，方便以后单条回滚。</figcaption></figure>

## AI 写代码之后，多出来的两条新规矩

现在写机器人代码，队里基本人人开着 Cursor、Claude Code 或者 Copilot。AI 确实快，但它会带来两个以前没有的麻烦：**规则漂移**和**文档爆炸**。

### 1. 用 `AGENTS.md` 当唯一事实源

很多仓库里既有 `AGENTS.md`，又有 `CLAUDE.md`，还有 `.cursorrules`，每份里都复制粘贴了一堆规范。改一次流程忘了同步，不同工具读到的规则就打架了。

我的做法是把 **`AGENTS.md` 当唯一事实源**，里面放项目目录地图、允许/禁止修改的范围、构建和测试命令、Git 和 PR 的硬约束，让所有 AI 工具都读这一份。

`CLAUDE.md` 里只写一行 `@AGENTS.md` 导入公共规则，再补几条 Claude Code 专属配置，绝不把全套规则复制两份。

另外，`AGENTS.md` 里别写“请遵守代码规范、写出高质量代码”这种废话。AI 吃的是硬指令：直接写可执行的编译测试命令、明确哪些目录能动哪些不能动。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/agents-claude.png" alt="CLAUDE.md 通过 @AGENTS.md 导入唯一事实源 AGENTS.md 的对照示例"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">CLAUDE.md 只导入 @AGENTS.md，真正可执行的规则和边界统一留在 AGENTS.md。</figcaption></figure>

### 2. AI 时代，要舍得删文档

这一点我感触挺深的。以前大家懒得写文档，现在 AI 生成文档几乎零成本，结果走向了另一个极端：变更说明、历史问题记录、故障复盘、设计文档、issue 背景、AI 给自己讲代码整理的笔记，全都一股脑塞进仓库。

最后仓库里躺着几十份 `.md`，大部分没人维护、早就过期、甚至前后矛盾。找一条真正有用的接口说明，反而要翻半天。

更糟的是，如果把这些文档放进 `AGENTS.md` 一类的上下文里，不仅是在污染 AI 的上下文，还在白白烧 token。仓库里只需要留那些**真正跟随项目活下去的文档**，一次性的排查记录、过时的方案草稿，该删就删。AI 时代写东西太容易了，反而更需要克制和取舍。

## 代码之外的事：用钉钉 AI 表格管进度

代码归 Git 管，那谁在做什么、什么时候联调、哪一步卡住了，总得有个地方放。

我试过用文档记任务，三天就烂尾了（改一处要同步好几个地方，没人愿意维护）。后来发现钉钉的 AI 表格「项目与任务管理」模板挺适合小团队，不用自己从零写公式，挑最核心的几块用起来，十几分钟就能跑通。

下面我按实际用起来的顺序，把最关键的几步拆开说，顺便把操作截图放上来。

### 1. 先建两张核心表：项目主表 ←→ 任务表

模板里虽然有 5 张表，但日常高频盯的其实就是两张：**项目主表**管整体目标、起止日期、工时和风险等级；**任务表**管具体分工、状态和交付质量。两张表双向关联，任务表里改了进度，项目主表自动汇总，不用人工二次统计。

项目表里配了几个 AI 字段（`AI 匹配分类`、`AI 判断风险`、`AI 推进总结`）。比如某个任务离截止日期只剩两天、投入工时又明显不够，它会自动给出风险判断和推进摘要；如果觉得 AI 写得不准，也可以直接手动改，输入字段变了它还能再更新。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-project-table.png" alt="项目主表与 AI 自动生成的分类、风险和推进总结字段"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">项目主表：负责人、起止日期配合 AI 风险判断和推进总结。</figcaption></figure>

### 2. 日常切换两个视图：甘特图和看板

同一份任务数据，切不同视图看，比来回发 Excel 清楚得多。

做机器人开发一般卡在“真机时间”和“联调依赖”上——比如底盘导航没标定完，上层抓取流程就测不了。这时候切**任务进展甘特图**，谁在前谁在后、哪天撞车，一眼能看出来。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-gantt.png" alt="任务进展甘特图视图"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">甘特图视图：用来排联调顺序和截止节点。</figcaption></figure>

每天站会或者自己清待办，就切**任务状态看板**，按状态分列，卡片拖一拖就更新完了。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-kanban.png" alt="任务状态看板视图"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">看板视图：按状态看哪些任务正在做、哪些卡住了。</figcaption></figure>

### 3. 给高风险记录加填色

任务一多，表里全是字，真正要命的卡点很容易被淹没。点击表格顶部的**填色**，把“致命风险”设成红色、“高风险”设成黄色（可以给整行或单个单元格着色），打开表第一眼就能盯住最该救火的那几条。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-risk-color.png" alt="设置行颜色和单元格颜色高亮风险记录"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">条件填色：按风险等级自动标红、标黄。</figcaption></figure>

### 4. 用仪表盘看全局，顺带设个自动催周报

如果同时挂着两三个模块或者多个并行子项目，看总览**仪表盘**就够了：完成数、任务进度、工时分布都在一页上。配合表格里的「自动化」定时发周报提醒，省得负责人每周五在群里挨个 `@` 人问进度。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-dashboard.png" alt="项目与任务总览仪表盘"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">总览仪表盘：集中看任务进度和工时统计。</figcaption></figure>

### 5. 两个省事入口：AI 表格助理和万能贴

如果你懒得手动改字段、配图表或者写公式，表里随时可以唤起 **AI 表格助理**，直接打字让它加字段、画统计图或建自动化流程。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-ai-assistant.png" alt="在 AI 表格内随时唤起 AI 助理"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">表格内直接唤起 AI 助理，改表结构或写公式不用翻教程。</figcaption></figure>

以前的项目记录如果散在微信截图、Excel 或文档里，也不用一条条手敲。直接把历史表格截图或内容复制下来，在数据表里按 `Ctrl + V`，用「万能贴」就能自动拆成对应字段导进去。

<figure style="margin:1.6em auto;text-align:center"><img style="display:block;max-width:100%;max-height:520px;margin:0 auto" loading="lazy" src="/img/posts/robotics-team-collaboration/dingtalk-smart-paste.gif" alt="使用万能贴 Ctrl+V 快速导入历史项目信息"><figcaption style="font-size:.88em;line-height:1.7;opacity:.82;margin-top:.65em">万能贴：复制已有表格或清单，Ctrl + V 直接导入。</figcaption></figure>

另外如果队里涉及不同小组、不想所有人互相乱改，在「高级权限」里可以设成“谁创建谁可见”或者按分组隔离。

## 真要落地，按什么顺序来

千万别第一天就把所有规矩一口气全压给大家，多半三天就反弹。

我的建议是分三步慢慢加：第一天先把 GitHub 的 `main` 分支保护打开，把 `.gitignore` 补齐，再把钉钉 AI 表格的项目表和任务表建好，让所有人的任务都在一张表上能看见；跑顺一周，再把 PR 模板和 Squash merge 固定下来；最后把项目里常用的构建命令和禁区写进 `AGENTS.md`，顺手把仓库里没人看的过期文档清掉。

这套东西没什么高深理论，主要就是把那些本来会耗在互相猜进度、撤回代码和翻聊天记录上的时间，省回来留给真机调试。
