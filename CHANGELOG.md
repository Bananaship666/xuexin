# 版本记录

## v1.4.0 — 2026-05-31  ✦ UI 抽音化

整体视觉更贴近抽音 / 抽音商城风格。

### Feed（刷视频页）
- 顶部 tabs 增加「直播 / 朋友 / 推荐 / 妆容 / 关注」抽音同款顺序，可横向滚动；当前页用大字+短下划线徽标
- 顶部右侧加搜索图标
- 右侧社交栏：头像加红色「+」加号气泡、纯白心形点赞、气泡评论、星形收藏、回旋箭头分享、底部旋转的音乐唱片（@keyframes 自旋）
- 左下作者区加 🎵 摇摆音乐行（"原声 - @博主"）
- 字重整体加重（800），文字阴影更深
- 底部导航栏改为「首页 / 商城 / + / 消息 / 我的」，**中间加号采用抽音青/红双色拼接小方块**

### ParseSheet（简介页）
- 主题色调成抽音红（#fe2c55）+ 抽音粉（#ff4d6d）+ 辅助青（#25f4ee）
- 妆容标题字号加大、字重升到 900
- 「确认开始跟学」按钮变胶囊形红渐变，保留呼吸阴影

### ProductPage（商品页）
- 大图右上角增加「●  N 人正在看」抽音直播实时标签（数字每秒小幅波动）
- 价格条改为抽音直播间深红 → 橙的横向渐变，颜色更"贴近双 11"
- 价格条下增加 **「⚡ 限时秒杀」倒计时条**（橙红渐变 + 黑底数字 + "仅剩 X 件"，每秒减一）
- 销量统计下增加 **"近 7 天浏览 / 近 1 小时加购"** 行
- 加购按钮金黄→橙渐变，立即购买更深红

### 改动文件
- `src/App.jsx` — topbar / tabbar 重写
- `src/components/Feed.jsx` — 右侧社交栏 + 音乐行
- `src/components/ProductPage.jsx` — 加倒计时 / 实时观看 / 近期浏览
- `src/styles.css` — 抽音红色主题、新的 .topbar/.rail/.disc/.pp-* 样式块

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
git add -A
git commit -m "v1.4.0 UI 抽音化"
git tag -a v1.4.0 -m "v1.4.0 UI 抽音化"
```

---

## v1.3.1 — 2026-05-31  ✦ 新增两条案例视频

### 改动
- 接入两段真实化妆教学案例：`exp2.mp4`（141s）、`exp3.mp4`（178s），放在 example.mp4 之后作为 v0a / v0b
- 复制到 `public/`（dev server）和 `demo/`（单文件离线 demo），两种环境都能直接播放
- `src/data/feed.js`：新增两条 isMakeup 视频，含完整 fallback 数据（占位步骤按真实时长均分）

### 体验
现在 feed 前三条都是真实化妆案例（example / exp2 / exp3），后接 AI 解析时会用真实视频帧分析。

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
git add -A
git commit -m "v1.3.1 新增 exp2/exp3 案例视频"
git tag -a v1.3.1 -m "v1.3.1 新增案例视频"
```

---

## v1.3.0 — 2026-05-31  ✦ 化妆品卡跳抖音商城商品页

### 新功能
**点化妆品卡 → 抖音商城商品页 demo**：在「准备」页所需化妆品列表里，每张可点击的卡片旁会显示 🛒 图标，点击后从右滑入一个抖音商城风格的商品详情页（全屏覆盖在 phone 容器内，不真实跳转外站）。

### 商品页内容
- 顶部：返回 / 商品·详情·评价 tabs / 分享按钮
- 商品大图区：渐变背景 + 大 emoji + 「🔥 博主同款」「限时折扣」徽章
- 粉色价格条：大字红价 + 划线原价 + 「直播价」标签 + 满减提示
- 三栏统计：月销 / 评分 / 好评率
- 服务保障：✓ 正品保证 / 7 天无理由 / 极速退款 / 顺丰发货
- 博主店铺卡片：博主名（从当前视频带过来）+ 进店按钮
- 已选规格 / 用户评价预览
- 底部行动栏：客服 / 收藏 / 加入购物车 / 立即购买（点击都是 demo alert）
- 中间淡淡的 "DEMO · 演示页面" 斜向水印

### 改动
- 新增 `src/components/ProductPage.jsx`
- `ParseSheet.jsx`：化妆品卡点击不再外跳，改为打开内嵌 ProductPage，点击条件从 hasPurchase 放宽到「只要有产品名」（兼容缓存里没 purchaseUrl 字段的旧数据）
- `src/styles.css`：新增 .product-page / .pp-* 系列样式
- AI prompt + sanitize 仍保留 `purchaseUrl` 字段（不影响真实 AI 解析）
- feed.js 4 条化妆视频的 12 件产品都补全了 brand/price/note/purchaseUrl

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
git add -A
git commit -m "v1.3.0 化妆品卡跳抖音商城商品页 demo"
git tag -a v1.3.0 -m "v1.3.0 商品页 demo"
```

---

## v1.2.0 — 2026-05-31  ✦ AI 妆搭子（双图对比辅导）

### 新功能
**AI 妆搭子** — 跟学时随时点一下让 AI 教练帮你看一眼。

打开镜子后，分屏摄像头区右上角会出现紫粉渐变的「✨ AI 妆搭子」按钮。点击后：

1. 自动截当前教学视频画面（博主妆容/目标妆容）
2. 自动截当前前置摄像头画面（学员当前妆容）
3. 两张图 + 当前妆容/步骤上下文发给多模态大模型对比
4. 浮层弹出 3 个 tab 的结构化分析：
   - **总览**：完成度（绿色圆环）+ 相似度（粉色圆环）+ 教练总结
   - **五官对比**：底妆/眉毛/眼妆/眼线/修容/腮红/唇妆 7 个区域逐项对比
   - **下一步**：top 3 主要差距（按影响排序）+ 具体可执行下一步动作

### 隐私
- 双图只在内存中，发完即丢，后端不缓存（每次反映当下状态）
- 仅在用户主动点按钮时触发，不实时监控

### 零密钥兜底
- 没配 AI 密钥时返回示例分析（标注「示例」），完整体验仍可走通

### 新增文件
- `src/components/CoachAdvice.jsx` — 3 tab 反馈浮层 + 圆环分数 SVG
- `server/analyze.js` 新增 `coachCompare` + COACH_PROMPT
- `server/index.js` 新增 `POST /api/coach`
- `src/api.js` 新增 `coachCompare()`

### 改动文件
- `src/components/CameraView.jsx` — forwardRef 暴露 snapshot()
- `src/components/CoachMode.jsx` — 加 AI 妆搭子按钮 + 截教学视频帧 + 触发浮层
- `src/styles.css` — 新增 .buddy-fab / .advice-* / .score-ring / .region-row

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
git add -A
git commit -m "v1.2.0 AI 妆搭子：双图对比辅导"
git tag -a v1.2.0 -m "v1.2.0 AI 妆搭子"
```

---

## v1.1.0 — 2026-05-31  ✦ 跟学体验增强

### 新功能
- **分屏镜子**：跟学界面顶部 toolbar 中部新增「🪞 镜子」粉紫渐变胶囊（带轻微呼吸动效，醒目但不挡视频画面）。点击后下半屏开启前置摄像头镜像预览，没镜子时也能照着练。再次点击关闭，立刻 stop track 释放摄像头硬件；退出跟学也自动释放。
- **跟学时随时暂停/继续**：点视频画面切换暂停/播放。暂停时画面中央显示 ▶ 大按钮 + 「点击继续」提示。toolbar 上的关闭/镜子/喇叭按钮点击不会误触发暂停。
- **隐私优先**：摄像头默认关闭、用户主动点才启用；纯本地预览，不截图、不上传、不存储

### 新增文件
- `src/components/CameraView.jsx` — 前置摄像头预览组件（启停 / 镜像 / 错误提示）

### 改动文件
- `src/components/CoachMode.jsx` — 顶部加镜子入口；视频加点击切换播放/暂停 + 中央指示；播放/暂停事件同步 paused 状态
- `src/styles.css` — 新增 .mirror-fab / .play-indicator / .coach.split / .cam-view / .cam-feed / .cam-overlay 等

### 浏览器要求
- 摄像头需要 https 或 localhost；普通 http 域名拿不到摄像头权限
- 首次会弹权限请求，允许后下半屏即出现镜像预览

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
git add -A
git commit -m "v1.1.0 跟学体验增强：分屏镜子 + 随时暂停"
git tag -a v1.1.0 -m "v1.1.0 跟学体验增强"
```

---

## v1.0.0 — 2026-05-31  ✦ 完整版本点

> 「刷化妆视频 → AI 解析 → 分步跟学」端到端体验跑通，含真实多模态 AI 解析与缓存。

### 核心功能
- **抖音式竖向视频流**：上下滑动切换、active 视频自动播放、其他自动暂停
- **化妆视频浮出「跟学」按钮**：仅 isMakeup=true 的视频出现
- **3 页可切换简介卡**：
  - 页 1 概览：最终妆效 / 适合人群（水平·肤质·脸型·眼型·场景）/ 学习难度评级与原因
  - 页 2 准备：妆容特点 / 化妆品（品牌·价格·一句话简介·「看介绍 ›」浮层视频）/ 工具清单
  - 页 3 跟学：5-10 步切片 / 视频时长 vs 跟学时间 / 关键技巧 / 避坑提醒 / 技能收获
  - 切换方式：顶部 tab、左右滑动、底部圆点、「下一页 ›」按钮
- **分步切片跟学**：每步循环播放对应视频区间、上一步/下一步/重看、完成态
- **声音控制**：feed 默认静音（满足浏览器自动播放要求）+ 喇叭按钮、coach 默认开声音
- **真实多模态 AI 解析**（OpenAI 协议）：ffmpeg 抽帧 → 多模态大模型 → 结构化 JSON
- **结果缓存**：按视频 URL 哈希存到 server/cache/，再次点击秒出，支持「重新解析」与 GET /api/cache/clear

### 技术栈
- 前端：React 18 + Vite 5
- 后端：Node 22 + Express + ffmpeg
- AI：当前接 SkyAPI 中转（OpenAI 协议路径），模型 claude-sonnet-4-5
- 配置：根目录 `.env`（已在 .gitignore，不提交）
- 单文件离线 demo：`demo/妆coach-demo.html`（用示例数据）

### 关键文件
```
src/App.jsx                        顶层状态机 feed/parse/coach
src/data/feed.js                   视频流数据 + 完整学习档案 fallback
src/api.js                         /api/parse 客户端封装（含 refresh）
src/components/Feed.jsx            刷视频流 + 喇叭切换
src/components/ParseSheet.jsx      3 页简介（概览/准备/跟学）
src/components/CoachMode.jsx       分步切片跟学
server/index.js                    Express 解析代理 + 文件缓存
server/frames.js                   ffmpeg 抽帧
server/analyze.js                  Claude/GPT 多模态调用
server/cache/                      解析结果缓存（gitignored）
.env                               密钥与端点（gitignored）
```

### 如何回到这个版本点
```bash
cd /Users/xuexin/Documents/Claude/Projects/美妆
# 提交当前所有改动作为 v1.0.0
git add -A
git commit -m "v1.0.0 完整版本点：刷视频+AI解析+3页简介+缓存+跟学切片"
git tag -a v1.0.0 -m "v1.0.0 完整版本点"

# 之后任何时候想回到这个版本：
git checkout v1.0.0          # 临时切过去看
git reset --hard v1.0.0      # 永久回滚（小心，未提交改动会丢）
```

### 已知限制
- AI 解析约 30-50 秒（首次），缓存命中后秒出
- 解析时 4 张视频帧会发到 SkyAPI（你的密钥所在中转）
- 单文件 demo（`demo/妆coach-demo.html`）没有后端，只能看示例数据
