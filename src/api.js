// 前端调用后端解析接口的封装。
// 后端在没有配置大模型密钥时会返回 mock 数据（mock:true）。

export function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

// 调用后端解析视频，得到结构化简介（妆名/特点/步骤切片）。
// video: feed 里的单条数据。refresh=true 会跳过缓存强制重新解析。
// 返回 { data, meta }，失败时抛错。
export async function parseMakeupVideo(video, { refresh = false } = {}) {
  const res = await fetch('/api/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: video.id,
      videoUrl: video.videoUrl,
      desc: video.desc,
      duration: video.duration,
      refresh,
      // 把前端预置的兜底数据也带上，后端在 mock / 失败时可直接复用，
      // 保证 demo 始终能跑通完整体验。
      fallback: video.fallbackParse || null
    })
  })
  if (!res.ok) {
    const t = await res.text().catch(() => '')
    throw new Error(`解析服务返回 ${res.status}. ${t}`)
  }
  return res.json() // { data: {...}, meta: { mock, model, cached, ... } }
}
