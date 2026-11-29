# 周承诺矩阵（Weekly Commitment Matrix）PRD 与 Antigravity 分步开发提示词

本文档可直接作为需求说明书（PRD）放入项目根目录（建议命名为 `PRD.md`），并配合文末的 **5 步提示词** 分阶段交给 Google Antigravity 开发。

---

## 一、产品定位与核心理念

**产品名称（暂定）：** WeekGrid / 承诺手账矩阵  
**一句话定位：** 一款具备纸质手账美感的**二维周承诺矩阵**，结合子弹笔记（Bullet Journal）状态体系、泳道式目标追踪与显性化跨周结转机制，帮助个人与多 Agent 工作流用户一眼看清每周精力的真实流向。

**解决的核心痛点：**
* 传统一维待办列表无法直观反映“本周精力在各长期目标间的分配是否失衡”。
* 顺延任务容易被悄悄删掉或淹没，缺乏对“反复拖延项”的显性追踪。
* 项目推进、每日流水线习惯、周期定量目标（如每周运动 150 分钟）往往分散在多个 App 里。
* 个人自动化 Agent 跑完任务后，仍需手动抄写进度到计划表。

---

## 二、视觉设计规范（高还原手账纸感）

| 设计维度 | 规范说明 |
| :--- | :--- |
| **整体风格** | 低饱和度纸质手账 / 编辑排版风，高信息密度但克制留白，避免冰冷的传统后台表格感 |
| **核心色板** | 纸张底色 `#FAF8F5`；主文字 `#2C2826`；弱化辅助文字 `#7A726D`；当日整列高亮 `#F6C8D0`（表头）与 `#FCEBED`（单元格底色）；边框细线 `#EAE3DC` |
| **泳道色系** | 每个承诺赛道分配低饱和度莫兰迪色块（如柔和米白、浅藕粉 `#F3E8EA`、浅灰紫 `#ECE9F2`、浅薄荷 `#EBF2EE`、浅暖杏 `#F5EFE6`） |
| **状态语义色** | 已完成 `✓` 使用沉稳苔藓绿 `#3D7A56`；进行中 `◐` 与顺延 `→` 使用手账钢笔蓝 `#3B74B8`；取消/未完成 `×` 使用朱砂红 `#C44D4D` 并加删除线；当日待办使用深炭黑 `#2C2826` |
| **字体层级** | 顶部周标题（如 `W46 · NOV 9 – NOV 15`）采用衬线体（`Georgia` / `Playfair Display`）；正文与任务卡片采用清晰无衬线体（`PingFang SC` / `Inter` / `Noto Sans SC`）；任务下方的微复盘备注使用 **斜体 + 12px + 75% 透明度** |
| **响应式布局** | **桌面端**：左侧固定承诺泳道列，右侧一次铺开 Mon–Sun 7 列；**移动端**：左侧承诺列 `sticky` 固定，右侧日期列支持顺滑横向滚动（默认自动定位并高亮当天），底部常驻 5 Tab 导航 |

---

## 三、核心功能规格（MVP 至进阶）

### 1. 顶部控制栏
* **周次切换与标题：** 显示 `W{周数} · {起始月日} – {结束月日}`，支持左右切换上一周/下一周。
* **周计划锁定开关（`🔒`）：**
  * 默认未锁定时可自由增删本周承诺与任务。
  * 开启锁定后，顶部显示锁头图标；此时若要删除承诺或大幅改动原计划，弹出轻量确认提示，强化“守住周承诺”的仪式感（仍允许正常更新状态与写斜体进展备注）。
* **视图切换：** 右上角支持 `TODAY`（聚焦当日所有承诺任务）/ `WEEK`（默认二维矩阵）/ `DAY`（单日时间线与详情）。

### 2. Noticeable Events（每日大事记行）
* 位于日期表头正上方，按天记录不可移动的日程、会议或重要节点。
* 一期支持点击单元格行内编辑；二期可接入 Google Calendar API 只读同步。

### 3. 二维承诺矩阵（`MY WEEK` 核心视图）
* **纵轴（Commitments 承诺赛道）：** 支持 4 种承诺类型：
  1. **项目推进型**（如内容运营流水线、外包能力内化）：允许在同一承诺下展开多条并行子行。
  2. **每日例行习惯型**（如每日账号内容发布）：开启新的一周时自动按设定星期铺排默认任务格，一键点选打卡。
  3. **周期定量目标型**（如 `运动150MIN/周`）：单元格可录入结构化数值（如 `5km` / `45min`），泳道标题旁自动显示本周累计进度条。
  4. **周期复盘型**（如量化周度复盘）：用于沉淀周期总结与执行步骤。
* **子弹笔记状态机：** 点击任务前的符号可快速切换 5 种状态：
  * `todo`（无符号，纯深色文字）：计划待办
  * `in_progress`（`◐` 蓝色半圆）：进行中
  * `done`（`✓` 绿色对勾）：已完成
  * `migrated`（`→` 蓝色右箭头）：已顺延至后续日期
  * `cancelled`（`×` 红色叉号 + 删除线）：当日取消或未达成
* **编号与结转标签：**
  * 支持快捷添加优先级/工作量编号，如 `【2】`、`【3】`、`【4】`、`【6】`。
  * 跨周结转的任务自动附加 `(W46结转)` 标签并记录累计顺延次数 `rolloverCount`。
* **斜体微复盘备注：** 每个任务卡片底部支持按回车或点击编辑一行斜体进展日志（例如：“开始在 mac 上推进”、“基本完成，等明天凌晨验证”）。
* **拖拽顺延：** 支持把任务从一个日期格拖拽到另一天；若选择“顺延模式”，原格自动标记为 `→`，目标格生成新卡片并累加顺延次数。

### 4. 底部 5 Tab 闭环导航
* **`MY WEEK`：** 核心二维承诺矩阵与悬浮快速新增按钮（右下角深酒红圆形 FAB）。
* **`CALENDAR`：** 月视图/周视图总览 Noticeable Events 与每日完成度打点。
* **`COMMITMENTS`：** 管理所有长期承诺赛道（名称、类型、泳道配色、周定量目标值、每日自动铺排规则、归档）。
* **`REVIEW`：** 周度复盘与结转中心：
  * 自动统计本周各承诺赛道的完成率与定量目标达成度。
  * 自动列出本周所有 `in_progress` 和未完成的任务，标出高频顺延项（例如顺延 ≥ 3 次）。
  * 提供**一键跨周结转**：勾选要带入下周的任务，自动写入下一周并打上 `(Wxx结转)` 标记。
* **`ME`：** 数据备份（JSON 导入/导出）、主题微调、以及进阶阶段的 Google Cloud 同步与 Agent API Token 管理。

---

## 四、核心数据模型（TypeScript）

```ts
export type CommitmentType = 'project' | 'daily_habit' | 'weekly_metric' | 'review';

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'migrated' | 'cancelled';

export interface Commitment {
  id: string;
  title: string;
  type: CommitmentType;
  colorToken: 'cream' | 'rose' | 'lavender' | 'sage' | 'amber';
  sortOrder: number;
  archived: boolean;
  // 适用于 weekly_metric
  weeklyTargetValue?: number;
  weeklyTargetUnit?: string; // e.g. 'min', 'km'
  // 适用于 daily_habit
  habitTemplateTitle?: string;
  habitDaysOfWeek?: number[]; // 1(Mon) - 7(Sun)
}

export interface MatrixTask {
  id: string;
  weekId: string; // e.g. '2026-W46'
  commitmentId: string;
  laneIndex: number; // 同一承诺下的并行子行索引
  date: string; // 'YYYY-MM-DD'
  title: string;
  priorityTag?: string; // e.g. '【3】'
  status: TaskStatus;
  progressNote?: string; // 斜体微复盘备注
  metricValue?: number; // 定量目标本次贡献值
  carryOverFromWeek?: string; // e.g. 'W46'
  rolloverCount: number;
  source: 'manual' | 'agent'; // 区分手动录入与 Agent 自动回填
  updatedAt: string;
}

export interface NoticeableEvent {
  id: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
}

export interface WeekPlan {
  weekId: string; // '2026-W46'
  startDate: string;
  endDate: string;
  isLocked: boolean;
  reviewSummary?: string;
}
```

---

## 五、推荐技术栈

* **一期（本地快速落地版）：** Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons + `localStorage`（零后端即可完整使用，支持导出 PWA 到手机桌面）。
* **二期（多端同步 + Agent 联动版）：** 部署在 Google Cloud 的 [Cloud Run](https://docs.cloud.google.com/run/docs/overview/what-is-cloud-run)，数据持久化到 [Firestore](https://docs.cloud.google.com/firestore/native/docs/overview)，周日结转提醒用 [Cloud Scheduler](https://docs.cloud.google.com/scheduler/docs/overview)，并暴露鉴权 REST API / MCP 接口供本地 Win/Mac Agent 自动写入任务状态与斜体日志。

---

## 六、可直接复制进 Antigravity 的分步开发提示词

建议在 Antigravity 中新建一个空文件夹作为项目目录，将上面的 PRD 保存为 `PRD.md`，然后按顺序逐条发送以下提示词，每步验收通过后再发下一步。

### Prompt 1：初始化项目与高还原度二维矩阵界面

```text
请先完整阅读项目根目录的 PRD.md。
现在开始第 1 阶段开发：初始化项目并做出高还原度的二维周承诺矩阵静态与基础展示版。

要求：
1. 使用 Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons 初始化项目。
2. 严格按照 PRD.md 第二节的“纸质手账”视觉规范实现界面：
   - 顶部栏：衬线体周标题（如 W46 · NOV 9 – NOV 15）、周锁定图标 🔒、右侧 TODAY / WEEK / DAY 切换按钮。
   - 矩阵顶部：NOTICEABLE EVENTS 行 + DAY OF WEEK 行（含完成小勾与当天整列粉红高亮）。
   - 矩阵主体：左侧固定承诺赛道列，右侧日期列；还原 5 种状态视觉（todo、✓ 绿、◐ 蓝、→ 蓝、× 红删除线）、【数字】编号标签、(W46结转) 标记，以及任务下方浅色斜体微复盘备注。
   - 底部固定 5 个 Tab：MY WEEK、CALENDAR、COMMITMENTS、REVIEW、ME，以及右下角深酒红色悬浮按钮（FAB）。
3. 预置一套贴近真实工作流的演示数据（包含项目型多子行、每日习惯打卡、每周定量运动目标、语言学习、周度复盘），方便直接看视觉效果。
4. 先把布局、配色、字体和移动端横向滚动（左侧承诺列 sticky）做到精致，跑通本地 dev server 并自检无报错。
```

### Prompt 2：核心交互（状态机、行内编辑、拖拽顺延、周锁定与本地持久化）

```text
请基于第 1 阶段的界面，实现第 2 阶段的核心交互与本地数据持久化：

1. 使用 PRD.md 第四节的 TypeScript 类型定义重构状态管理，并将所有数据自动持久化到 localStorage（同时提供“重置示例数据”入口）。
2. 实现子弹笔记状态机：
   - 点击任务卡片前的状态符号，可在 todo → in_progress(◐) → done(✓) → migrated(→) → cancelled(×) 之间切换，或弹出轻量状态选择器。
   - 点击任务标题或斜体备注可直接行内编辑，支持修改优先级编号（如【3】）和定量目标数值。
3. 实现单元格内快速新增任务，以及跨日期拖拽顺延：
   - 将任务拖到新日期格时，原格变为 →（migrated），目标格生成副本并自动累加 rolloverCount。
4. 实现顶部周锁定 🔒 逻辑：锁定后，删除承诺或删除非当日新建任务时弹出轻量二次确认，但允许正常切换状态和补充斜体进展备注。
5. 实现顶部 TODAY / WEEK / DAY 三个视图的真实切换，以及上一周 / 下一周切换（支持自动生成空周并铺排 daily_habit 类型的每日默认任务）。
6. 完成后请自测所有交互链路，确保刷新页面后状态完整保留。
```

### Prompt 3：补齐 5 Tab 闭环与周度复盘结转引擎

```text
现在进入第 3 阶段，补齐其余 4 个底部 Tab，形成完整的周承诺闭环：

1. COMMITMENTS Tab：
   - 支持新建、编辑、排序、归档承诺赛道。
   - 支持选择 4 种类型（project / daily_habit / weekly_metric / review）与 5 套莫兰迪配色。
   - weekly_metric 类型支持设置周目标值与单位（如 150 min），MY WEEK 视图中自动聚合本周已完成数值并展示精致的细进度条。
2. REVIEW Tab（核心复盘与结转引擎）：
   - 自动汇总本周各承诺赛道的完成数量、完成率及定量目标达成情况。
   - 自动筛选本周所有未完成和进行中（◐）的任务，对 rolloverCount >= 2 的任务显示“高频顺延提醒”标签。
   - 实现“一键结转到下一周”：用户勾选要结转的任务，点击确认后自动写入下一周周一（或指定日期），自动打上 (Wxx结转) 标签且保留原承诺归属。
   - 提供本周文字复盘区，并留出“AI 生成周复盘草稿”按钮接口。
3. CALENDAR Tab：
   - 提供月历视图，展示每天的 Noticeable Events 摘要和当日任务完成度色点，点击日期可跳回对应周的矩阵。
4. ME Tab：
   - 实现完整数据的 JSON 一键导出与导入恢复。
   - 提供清空数据 / 重新载入示例数据的安全操作。
```

### Prompt 4：移动端手账体验打磨与 PWA 化

```text
请进行第 4 阶段优化，让这个应用在手机和桌面端都像一款成熟的原生手账软件：

1. 优化移动端交互：
   - MY WEEK 矩阵默认自动平滑滚动至“今天”所在列居中显示。
   - 优化触控热区，支持长按任务卡片弹出快捷操作菜单（切换状态、顺延到明天、编辑备注、删除）。
2. 添加完整的 PWA 支持（manifest.json、应用图标、离线缓存基础配置），使 iPhone Safari 和 Android Chrome 都可以通过“添加到主屏幕”全屏使用。
3. 检查全站暗色/亮色对比度、中英文混排换行、长文本溢出与打印/导出周报样式，修复所有 UI 细节瑕疵。
```

### Prompt 5（进阶）：接入 Google Cloud 与 Agent 自动回填 API

```text
现在将项目升级为云端多端同步 + 支持外部 Agent 自动回填的版本：

1. 数据层抽象：将原本的 localStorage 读写抽离为 StorageAdapter 接口，并新增基于 Google Cloud Firestore 的云端适配器（通过环境变量切换本地模式 / 云端模式）。
2. 开放 Agent 自动回填 API（Next.js Route Handlers，带 Bearer API Token 鉴权）：
   - POST /api/agent/task-update：允许我的外部 Win/Mac 自动化 Agent 按 commitmentId + date + title（或 taskId）自动创建或更新任务状态（如写入 ✓ 或 ◐），并追加斜体 progressNote 日志，标记 source = 'agent'。
   - GET /api/agent/week-summary?weekId=2026-W46：返回指定周的结构化 JSON，方便我的 AI 脚本自动读取并生成周复盘。
3. 编写一份清晰的 Dockerfile 和 Google Cloud Run 一键部署说明（DEPLOY.md），并附带一段 curl 与 Python 调用示例，方便我直接接入本地多 Agent 流水线。
```
