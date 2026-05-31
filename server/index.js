// 妆coach 后端解析代理。
// POST /api/parse  { id, videoUrl, desc, duration, fallback }
//   -> { data: {妆容方案}, meta: { mock, model, frameCount, cached, ... } }
//
// 设计要点：
//  - API 密钥只存在于后端 .env，绝不下发前端（安全）。
//  - 没配密钥 / ffmpeg 不可用 / 模型出错时，自动降级为 mock，
//    返回前端预置的 fallback 数据，保证 demo 始终跑得通。
//  - 真实解析结果按视频 URL 缓存到 server/cache/，重启不丢，
//    同一视频再次解析直接秒出（除非 ?refresh=1 强制刷新）。

import express from 'express'
import cors from 'cors'
import crypto from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { ffmpegAvailable, extractFrames } from './frames.js'
import { analyzeFrames, hasCredentials, coachCompare } from './analyze.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

// 极简 .env 加载（避免额外依赖）
async function loadEnv() {
  const env = { ...process.env }
  try {
    const raw = await readFile(join(__dirname, '..', '.env'), 'utf8')
    for (const line of raw.split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !line.trim().startsWith('#')) {
        env[m[1]] = m[2].replace(/^["']|["']$/g, '')
      }
    }
  } catch { /* 没有 .env 就用默认，走 mock */ }
  return env
}

const ENV = await loadEnv()
const PORT = ENV.PORT || 8787
const FRAME_COUNT = parseInt(ENV.FRAME_COUNT || '8', 10)

// 校验并规整模型返回的方案，防止脏数据让前端崩溃
function sanitize(plan, duration) {
  const d = duration || 60
  const steps = Array.isArray(plan.steps) ? plan.steps : []
  const clean = steps
    .map((s, i) => ({
      name: String(s.name || `步骤 ${i + 1}`),
      desc: String(s.desc || ''),
      start: Math.max(0, Math.min(d, Number(s.start) || 0)),
      end: Math.max(0, Math.min(d, Number(s.end) || d))
    }))
    .filter((s) => s.end > s.start)

  const arr = (v) => (Array.isArray(v) ? v.map(String).filter(Boolean) : [])

  // 化妆品：兼容模型返回字符串或对象两种形式
  const products = Array.isArray(plan.products)
    ? plan.products.map((p) =>
        typeof p === 'string'
          ? { name: p, brand: '', price: '', note: '', videoUrl: '', purchaseUrl: '' }
          : {
              name: String(p.name || ''),
              brand: String(p.brand || ''),
              price: String(p.price || ''),
              note: String(p.note || ''),
              videoUrl: String(p.videoUrl || ''),
              purchaseUrl: String(p.purchaseUrl || '')
            }
      ).filter((p) => p.name)
    : []

  const a = plan.audience || {}
  return {
    name: String(plan.name || '化妆教程'),
    style: String(plan.style || ''),
    finalLook: String(plan.finalLook || ''),
    summary: String(plan.summary || ''),
    audience: {
      level: String(a.level || ''),
      skin: String(a.skin || ''),
      face: String(a.face || ''),
      eye: String(a.eye || ''),
      scene: String(a.scene || '')
    },
    difficulty: String(plan.difficulty || '进阶'),
    difficultyReason: String(plan.difficultyReason || ''),
    durationText: String(plan.durationText || `约 ${Math.round(d / 60)} 分钟`),
    practiceText: String(plan.practiceText || ''),
    features: arr(plan.features),
    products,
    tools: arr(plan.tools),
    keyTips: arr(plan.keyTips),
    pitfalls: arr(plan.pitfalls),
    gains: arr(plan.gains),
    steps: clean.length ? clean : null
  }
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

// ===== 解析结果文件缓存 =====
// 命中时秒出；?refresh=1 或 body.refresh=true 时强制重新解析。
const CACHE_DIR = join(__dirname, 'cache')
await mkdir(CACHE_DIR, { recursive: true }).catch(() => {})

function cacheKey(videoUrl) {
  return crypto.createHash('sha1').update(String(videoUrl)).digest('hex').slice(0, 16)
}
async function readCache(videoUrl) {
  try {
    const buf = await readFile(join(CACHE_DIR, `${cacheKey(videoUrl)}.json`), 'utf8')
    return JSON.parse(buf)
  } catch { return null }
}
async function writeCache(videoUrl, payload) {
  await writeFile(
    join(CACHE_DIR, `${cacheKey(videoUrl)}.json`),
    JSON.stringify({ ...payload, cachedAt: Date.now(), videoUrl }, null, 2),
    'utf8'
  ).catch((e) => console.warn('[cache] 写入失败：', e.message))
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, realAI: hasCredentials(ENV), provider: ENV.AI_PROVIDER || 'anthropic' })
})

// 清空解析缓存（GET /api/cache/clear）
app.get('/api/cache/clear', async (_req, res) => {
  const { readdir, unlink } = await import('node:fs/promises')
  let n = 0
  try {
    for (const f of await readdir(CACHE_DIR)) {
      if (f.endsWith('.json')) { await unlink(join(CACHE_DIR, f)); n++ }
    }
  } catch (e) { return res.status(500).json({ error: e.message }) }
  res.json({ ok: true, cleared: n })
})

app.post('/api/parse', async (req, res) => {
  const { videoUrl, desc, duration, fallback, refresh } = req.body || {}
  const wantRefresh = !!(refresh || req.query.refresh)
  const useFallback = (reason) => {
    if (fallback) return res.json({ data: fallback, meta: { mock: true, reason } })
    return res.status(503).json({ error: reason || '解析不可用，且无兜底数据' })
  }

  // 命中缓存：秒出
  if (videoUrl && !wantRefresh) {
    const hit = await readCache(videoUrl)
    if (hit?.data) {
      return res.json({
        data: hit.data,
        meta: { ...(hit.meta || {}), cached: true, cachedAt: hit.cachedAt }
      })
    }
  }

  // 没密钥 -> 直接 mock
  if (!hasCredentials(ENV)) return useFallback('未配置 AI 密钥，返回示例解析')

  try {
    if (!(await ffmpegAvailable())) return useFallback('未安装 ffmpeg，无法抽帧')
    if (!videoUrl) return useFallback('缺少 videoUrl')

    // 本地视频（如 /example.mp4）映射到 public/ 下的真实文件路径，
    // 远程 http(s) 地址则原样交给 ffmpeg 处理。
    const source = videoUrl.startsWith('http')
      ? videoUrl
      : join(__dirname, '..', 'public', videoUrl.replace(/^\/+/, ''))

    const frames = await extractFrames(source, { count: FRAME_COUNT, duration })
    if (!frames.length) return useFallback('抽帧结果为空')

    const { data, model } = await analyzeFrames(
      frames,
      { desc, duration, frameCount: frames.length },
      ENV
    )
    const clean = sanitize(data, duration)
    if (!clean.steps) return useFallback('模型未给出有效步骤')

    const meta = { mock: false, model, frameCount: frames.length }
    // 成功的真实解析写入缓存，下次同一视频秒出
    await writeCache(videoUrl, { data: clean, meta })
    res.json({ data: clean, meta: { ...meta, cached: false } })
  } catch (e) {
    console.error('[parse] 失败：', e.message)
    useFallback(`解析出错：${e.message}`)
  }
})

// AI 妆搭子：对比博主当前妆容与学员自拍，给出结构化分析
// body: { tutorial:base64, selfie:base64, plan:{name,style}, step:{name,desc} }
const MOCK_COACH = {
  completion_percent: 65,
  similarity_score: 78,
  regions: {
    底妆: '示例反馈：底妆整体均匀，鼻翼区域略有泛红',
    眉毛: '眉峰位置接近，眉头颜色稍重',
    眼妆: '眼影范围接近，眼尾晕染略小',
    眼线: '长度合适，尾部上扬角度略低',
    修容: '鼻侧阴影稍宽',
    腮红: '位置略低，可向颧骨方向提升',
    唇妆: '颜色接近，边缘可再修饰'
  },
  top_issues: ['眼尾晕染不足', '腮红位置偏低', '眉头颜色偏重'],
  next_actions: [
    '用眼影刷向眼尾方向再晕染 2-3 次',
    '腮红向颧骨方向提升约 1cm',
    '用干净刷子轻扫眉头降低浓度'
  ],
  summary: '这是示例反馈（未配置 AI 密钥）。整体方向对，重点调整眼尾和腮红位置即可达到更高相似度。'
}

app.post('/api/coach', async (req, res) => {
  const { tutorial, selfie, plan, step } = req.body || {}
  if (!tutorial || !selfie) {
    return res.status(400).json({ error: '缺少 tutorial 或 selfie 截图' })
  }
  if (!hasCredentials(ENV)) {
    return res.json({ data: MOCK_COACH, meta: { mock: true, reason: '未配置 AI 密钥' } })
  }
  try {
    const { data, model } = await coachCompare(tutorial, selfie, plan, step, ENV)
    // 校验/规整
    const num = (v, def) => {
      const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : def
    }
    const arr = (v) => (Array.isArray(v) ? v.map(String).filter(Boolean) : [])
    const r = data.regions || {}
    const clean = {
      completion_percent: num(data.completion_percent, 50),
      similarity_score: num(data.similarity_score, 50),
      regions: {
        底妆: String(r['底妆'] || ''),
        眉毛: String(r['眉毛'] || ''),
        眼妆: String(r['眼妆'] || ''),
        眼线: String(r['眼线'] || ''),
        修容: String(r['修容'] || ''),
        腮红: String(r['腮红'] || ''),
        唇妆: String(r['唇妆'] || '')
      },
      top_issues: arr(data.top_issues).slice(0, 3),
      next_actions: arr(data.next_actions).slice(0, 5),
      summary: String(data.summary || '')
    }
    res.json({ data: clean, meta: { mock: false, model } })
  } catch (e) {
    console.error('[coach] 失败：', e.message)
    res.json({
      data: { ...MOCK_COACH, summary: `AI 调用失败，已返回示例反馈：${e.message}` },
      meta: { mock: true, reason: e.message }
    })
  }
})

app.listen(PORT, () => {
  const mode = hasCredentials(ENV) ? `真实解析 (${ENV.AI_PROVIDER || 'anthropic'})` : 'mock 示例模式'
  console.log(`\n妆coach 解析服务已启动 → http://localhost:${PORT}  [${mode}]\n`)
})
