# 妆coach · 刷视频式化妆跟学教练

一个类似抖音的竖向刷视频原型：刷到化妆视频时浮出「跟学」按钮，点击后由
**多模态大模型解析出妆容简介**（妆名 / 特点 / 步骤切片），用户确认后进入
**分步跟学模式** —— 视频按步骤切片循环播放，逐步学习。

## 体验流程

刷视频 → 化妆视频浮出「跟学这个妆容」按钮 → 点击 → AI 解析（妆名/特点/步骤）
→ 确认 → 分步跟学（每步循环播放对应视频片段）→ 完成。

## 快速开始

```bash
npm install
npm run dev          # 同时启动前端(5173) + 解析后端(8787)
```

打开 http://localhost:5173 ，在桌面浏览器里会以竖屏手机画幅居中显示。

> 不配置任何密钥也能完整跑通：解析步骤会返回内置的示例方案（标注「示例解析」）。

## 接入真实 AI 解析

解析视频需要把视频抽帧后发给视觉大模型。**密钥只放后端，不下发前端。**

1. 安装 `ffmpeg`（用于抽帧）：
   - macOS：`brew install ffmpeg`
   - Ubuntu：`sudo apt install ffmpeg`
2. 复制配置并填写密钥：
   ```bash
   cp .env.example .env
   ```
   在 `.env` 里二选一填写：
   - Anthropic：`AI_PROVIDER=anthropic` + `ANTHROPIC_API_KEY=...`
   - OpenAI：`AI_PROVIDER=openai` + `OPENAI_API_KEY=...`
3. 重新 `npm run dev`。此时解析卡会显示「AI 解析」，由真实模型分析视频帧
   生成妆名、特点和步骤时间轴。

任何环节出问题（没装 ffmpeg、模型报错等）都会自动降级到示例数据，体验不中断。

## 项目结构

```
src/
  App.jsx                顶层状态机：feed / parse / coach
  data/feed.js           示例视频流（isMakeup 标记化妆视频 + 兜底解析数据）
  api.js                 调用后端 /api/parse 的封装
  components/
    Feed.jsx             抖音式竖向滑动视频流 + 浮出按钮
    ParseSheet.jsx       解析中动画 + 简介结果卡 + 确认
    CoachMode.jsx        分步跟学：视频切片区间循环播放
server/
  index.js               Express 代理：/api/parse，含 mock 降级
  frames.js              ffmpeg 均匀抽帧 → base64
  analyze.js             调用 Claude / GPT-4o 视觉模型，输出结构化方案
```

## 后续可扩展

- 视频源接入真实化妆内容库 / 平台 API
- 解析结果缓存（同一视频不重复解析）
- 跟学时分屏：左侧教程片段、右侧前置摄像头自拍对照
- AI 实时点评跟妆效果
