// 调用多模态大模型，把抽取的视频帧解析成结构化妆容简介。
// 支持 Anthropic(Claude) 与 OpenAI(GPT-4o) 两种提供方。

const SYSTEM_PROMPT = `你是一位资深美妆教学导师。你会收到一支化妆教学短视频按时间顺序均匀抽取的若干帧画面，以及它的标题文案。
请你结合视频画面、（若有的）语音讲解与字幕内容、以及可见的操作步骤，像化妆教练一样提炼出这支教程的核心信息，输出一份完整的"学习档案"。

要求：
1. 综合所有信息理解完整的上妆过程，推断妆容名称、最终妆效与风格。
2. 给出适合人群：化妆水平、肤质、脸型、眼型、适用场景。
3. 评定学习难度（入门/进阶/高阶）并简述评级原因。
4. 列出所需化妆品，每件包含：名称、品牌、大致价格（带￥）、一句话简介、博主同款的购买链接。
   若你不确定真实品牌或价格，请基于妆容类型给出合理的示例，并在简介里说明是建议款。
   videoUrl 一律留空字符串。
   purchaseUrl 给一个能找到该博主同款的购买页面，比如品牌天猫旗舰店搜索链接或淘宝/京东搜索链接，例如:
     https://list.tmall.com/search_product.htm?q=品牌+产品名
     https://s.taobao.com/search?q=品牌+产品名
   不确定时给搜索链接而不是空字符串。
5. 列出工具清单。
6. 把上妆过程拆解成 5~10 个核心步骤，每步给出步骤名、通俗手法说明、在视频中的大致起止时间（秒）。步骤时间必须按顺序覆盖整支视频，start/end 为数字，不超过总时长。
7. 给出视频时长文案、预计实际跟学时间、最值得学习的关键技巧、3~5 个容易出错的避坑提醒、以及学完能掌握的技能与收获。
8. 只输出 JSON，不要任何额外文字或 markdown 代码块标记。

输出 JSON 结构：
{
  "name": "妆容名称",
  "style": "场景·风格，如 约会·氛围感",
  "finalLook": "最终妆效的描述",
  "summary": "一句话总览",
  "audience": { "level": "化妆水平", "skin": "肤质", "face": "脸型", "eye": "眼型", "scene": "适用场景" },
  "difficulty": "入门|进阶|高阶",
  "difficultyReason": "评为该难度的原因",
  "features": ["特点1","特点2","特点3"],
  "products": [ { "name": "产品名", "brand": "品牌", "price": "￥XXX", "note": "一句话简介", "videoUrl": "", "purchaseUrl": "https://s.taobao.com/search?q=品牌+产品名" } ],
  "tools": ["工具1","工具2"],
  "steps": [ { "name": "步骤名", "desc": "手法说明", "start": 0, "end": 12 } ],
  "durationText": "约 X 分钟",
  "practiceText": "预计跟学 X-Y 分钟",
  "keyTips": ["关键技巧1","关键技巧2"],
  "pitfalls": ["避坑提醒1","避坑提醒2","避坑提醒3"],
  "gains": ["收获1","收获2"]
}`

function buildUserText(meta) {
  return `这支视频的标题/文案是：「${meta.desc || '化妆教学'}」，总时长约 ${meta.duration || 60} 秒。
下面是按时间顺序抽取的 ${meta.frameCount} 帧画面，请结合画面、可推断的讲解/字幕与操作，生成完整的学习档案 JSON。`
}

// 从模型返回文本里稳健地抽出 JSON 对象
function extractJson(text) {
  if (!text) throw new Error('模型返回空内容')
  const cleaned = text.replace(/```json\s*|\s*```/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('未在模型输出中找到 JSON')
  return JSON.parse(cleaned.slice(start, end + 1))
}

async function callAnthropic(frames, meta, env) {
  const content = [{ type: 'text', text: buildUserText(meta) }]
  for (const b64 of frames) {
    content.push({
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: b64 }
    })
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content }]
    })
  })
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`)
  const json = await res.json()
  const text = json.content?.map((c) => c.text || '').join('') || ''
  return { data: extractJson(text), model: env.ANTHROPIC_MODEL }
}

async function callOpenAI(frames, meta, env) {
  const content = [{ type: 'text', text: buildUserText(meta) }]
  for (const b64 of frames) {
    content.push({
      type: 'image_url',
      image_url: { url: `data:image/jpeg;base64,${b64}` }
    })
  }
  // 支持自定义 base URL（第三方 OpenAI 兼容代理，如 SkyAPI 等）
  const base = (env.OPENAI_BASE_URL || 'https://api.openai.com').replace(/\/+$/, '')
  const url = base.endsWith('/v1') ? `${base}/chat/completions` : `${base}/v1/chat/completions`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o',
      max_tokens: 3000,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content }
      ]
    })
  })
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`)
  const json = await res.json()
  const text = json.choices?.[0]?.message?.content || ''
  return { data: extractJson(text), model: env.OPENAI_MODEL }
}

// 统一入口：根据 provider 选择模型调用
export async function analyzeFrames(frames, meta, env) {
  const provider = (env.AI_PROVIDER || 'anthropic').toLowerCase()
  if (provider === 'openai') return callOpenAI(frames, meta, env)
  return callAnthropic(frames, meta, env)
}

// 判断当前是否具备真实解析所需的密钥
export function hasCredentials(env) {
  const provider = (env.AI_PROVIDER || 'anthropic').toLowerCase()
  if (provider === 'openai') return !!env.OPENAI_API_KEY
  return !!env.ANTHROPIC_API_KEY
}

// ====== AI 妆搭子：对比博主妆容(教学视频当前帧)与用户当前自拍 ======
const COACH_PROMPT = `你是一位非常温柔耐心的化妆教练（"AI妆搭子"）。学员正在跟学一支化妆教学视频。
你会收到两张图：
  图1（tutorial）— 教学视频当前帧，是博主当前妆容/目标妆容
  图2（selfie）— 学员当前自拍，是她正在练习中的妆容
请像真实教练一样对比两张图，给出一份结构化分析。

要求：
1. 用温暖、鼓励、可执行的语气，避免打击。
2. 严格只输出 JSON，不要任何额外文字或 markdown 代码块标记。
3. 字段必须齐全，缺少的部分填合理默认值。
4. 如果某张图看不清/被遮挡，summary 礼貌说明并请她调整角度，分数低些，行动建议给"重新拍照"。

输出 JSON 严格结构：
{
  "completion_percent": 65,
  "similarity_score": 82,
  "regions": {
    "底妆": "一句话对比（均匀度/遮瑕/光泽）",
    "眉毛": "一句话对比（长度/粗细/眉峰/颜色深浅）",
    "眼妆": "一句话对比（眼影范围/晕染/颜色/对称性）",
    "眼线": "一句话对比（长度/粗细/上扬角度）",
    "修容": "一句话对比（鼻影位置/面部修容位置）",
    "腮红": "一句话对比（位置/面积/深浅）",
    "唇妆": "一句话对比（颜色/轮廓/饱和度）"
  },
  "top_issues": ["最关键问题1（按影响排序）", "问题2", "问题3"],
  "next_actions": [
    "具体可执行动作1，如：用眼影刷向眼尾再晕染2-3次",
    "具体可执行动作2",
    "具体可执行动作3"
  ],
  "summary": "一句教练式总结，先肯定再给方向"
}`

function buildCoachUserText(plan, step) {
  return `当前妆容：${plan?.name || '未知'}（${plan?.style || ''}）
当前步骤：${step?.name || '未知'} —— ${step?.desc || '（无说明）'}

第一张是博主当前妆容（目标），第二张是学员当前自拍。请按要求结构化对比。`
}

async function compareAnthropic(tutorialB64, selfieB64, plan, step, env) {
  const content = [
    { type: 'text', text: buildCoachUserText(plan, step) },
    { type: 'text', text: '图1（tutorial — 博主目标妆容）：' },
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: tutorialB64 } },
    { type: 'text', text: '图2（selfie — 学员当前妆容）：' },
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: selfieB64 } }
  ]
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
      max_tokens: 1500,
      system: COACH_PROMPT,
      messages: [{ role: 'user', content }]
    })
  })
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`)
  const json = await res.json()
  const text = json.content?.map((c) => c.text || '').join('') || ''
  return { data: extractJson(text), model: env.ANTHROPIC_MODEL }
}

async function compareOpenAI(tutorialB64, selfieB64, plan, step, env) {
  const content = [
    { type: 'text', text: buildCoachUserText(plan, step) },
    { type: 'text', text: '图1（tutorial — 博主目标妆容）：' },
    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${tutorialB64}` } },
    { type: 'text', text: '图2（selfie — 学员当前妆容）：' },
    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${selfieB64}` } }
  ]
  const base = (env.OPENAI_BASE_URL || 'https://api.openai.com').replace(/\/+$/, '')
  const url = base.endsWith('/v1') ? `${base}/chat/completions` : `${base}/v1/chat/completions`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o',
      max_tokens: 1500,
      messages: [
        { role: 'system', content: COACH_PROMPT },
        { role: 'user', content }
      ]
    })
  })
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`)
  const json = await res.json()
  const text = json.choices?.[0]?.message?.content || ''
  return { data: extractJson(text), model: env.OPENAI_MODEL }
}

export async function coachCompare(tutorialB64, selfieB64, plan, step, env) {
  const provider = (env.AI_PROVIDER || 'anthropic').toLowerCase()
  if (provider === 'openai') return compareOpenAI(tutorialB64, selfieB64, plan, step, env)
  return compareAnthropic(tutorialB64, selfieB64, plan, step, env)
}
