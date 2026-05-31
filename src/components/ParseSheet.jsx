import { useEffect, useState, useRef } from 'react'
import { parseMakeupVideo, fmtTime } from '../api.js'
import ProductPage from './ProductPage.jsx'

const PAGES = [
  { key: 'overview', label: '概览' },
  { key: 'prep', label: '准备' },
  { key: 'study', label: '跟学' }
]

const PARSING_HINTS = [
  '正在抽取视频关键帧…',
  '识别妆容风格与配色…',
  '拆解每一步上妆手法…',
  '切分步骤时间轴…',
  '生成跟学方案…'
]

// 点击「跟学」后弹出的底部解析卡。
// 先 loading（真实调用后端多模态解析），完成后展示妆名/特点/步骤，
// 用户点「开始跟学」-> onConfirm(parsed)；点关闭 -> onClose()。
export default function ParseSheet({ video, onConfirm, onClose, onJumpVideo }) {
  const [state, setState] = useState('loading') // loading | done | error
  const [parsed, setParsed] = useState(null)
  const [meta, setMeta] = useState(null)
  const [err, setErr] = useState('')
  const [hint, setHint] = useState(0)
  const [productVideo, setProductVideo] = useState(null) // 正在看介绍的产品
  const [productPage, setProductPage] = useState(null)   // 正在浏览的商品页
  const [page, setPage] = useState(0)                    // 当前页 0/1/2
  const touchStartX = useRef(null)

  // 切换分页时把内容滚动条复位到顶部
  const scrollRef = useRef(null)
  useEffect(() => { scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' }) }, [page])

  // 触摸滑动切页
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(dx) < 50) return
    if (dx < 0 && page < PAGES.length - 1) setPage(page + 1)
    if (dx > 0 && page > 0) setPage(page - 1)
  }

  // 跳转看产品介绍视频：交给外部处理则用外部，否则用内置浮层播放
  const jumpProduct = (prod) => {
    if (onJumpVideo) onJumpVideo(prod)
    else setProductVideo(prod)
  }

  // loading 文案轮播
  useEffect(() => {
    if (state !== 'loading') return
    const t = setInterval(() => setHint((h) => (h + 1) % PARSING_HINTS.length), 1100)
    return () => clearInterval(t)
  }, [state])

  // 触发解析；refresh=true 跳过缓存
  const runParse = (refresh = false) => {
    let alive = true
    setState('loading')
    parseMakeupVideo(video, { refresh })
      .then(({ data, meta }) => {
        if (!alive) return
        setParsed(data)
        setMeta(meta)
        setState('done')
      })
      .catch((e) => {
        if (!alive) return
        if (video.fallbackParse) {
          setParsed(video.fallbackParse)
          setMeta({ mock: true, fallbackReason: e.message })
          setState('done')
        } else {
          setErr(e.message)
          setState('error')
        }
      })
    return () => { alive = false }
  }

  // 首次：触发解析（命中缓存秒出，否则真实调用）
  useEffect(() => {
    return runParse(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video])

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label="妆容解析">
        <div className="grip" />

        {state === 'loading' && (
          <div className="parsing">
            <div className="spinner" />
            <div className="ptitle">AI 正在解析这支妆容视频</div>
            <div className="pstep">{PARSING_HINTS[hint]}</div>
          </div>
        )}

        {state === 'error' && (
          <div className="parsing">
            <div className="ptitle">解析没成功 😢</div>
            <div className="err">{err}</div>
            <button className="ghost-btn" onClick={onClose}>关闭</button>
          </div>
        )}

        {state === 'done' && parsed && (
          <div className="parse-done" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {/* 静态头部：徽标 + 妆名 + 风格 + 一句话 */}
            <div className="parse-static">
              <div className="parse-head">
                <span className="badge">{meta?.mock ? '示例解析' : 'AI 解析'}</span>
                {meta?.cached && (
                  <>
                    <span className="badge badge-cache" title="来自缓存，秒出">⚡ 已缓存</span>
                    <button className="link-refresh" onClick={() => runParse(true)} title="重新调用 AI 解析">
                      重新解析
                    </button>
                  </>
                )}
                <span style={{ fontSize: 12, opacity: .6, marginLeft: 'auto' }}>
                  {parsed.difficulty} · {parsed.durationText}
                </span>
              </div>

              <div className="parse-title">{parsed.name}</div>
              <div className="parse-sub">{parsed.style}</div>

              {/* 顶部 tab 切换 */}
              <div className="page-tabs">
                {PAGES.map((p, idx) => (
                  <button
                    key={p.key}
                    className={`page-tab ${idx === page ? 'on' : ''}`}
                    onClick={() => setPage(idx)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 分页内容（左右滑动切换） */}
            <div className="parse-scroll" ref={scrollRef}>
              {page === 0 && (
                <div className="page-pane">
                  {parsed.summary && (
                    <p className="block-text" style={{ marginBottom: 6 }}>{parsed.summary}</p>
                  )}

                  {parsed.finalLook && (
                    <>
                      <div className="section-label">✨ 最终妆效</div>
                      <p className="block-text">{parsed.finalLook}</p>
                    </>
                  )}

                  {parsed.audience && (
                    <>
                      <div className="section-label">👤 适合人群</div>
                      <div className="aud-grid">
                        {parsed.audience.level && <div className="aud-row"><span className="k">化妆水平</span><span className="v">{parsed.audience.level}</span></div>}
                        {parsed.audience.skin && <div className="aud-row"><span className="k">肤质</span><span className="v">{parsed.audience.skin}</span></div>}
                        {parsed.audience.face && <div className="aud-row"><span className="k">脸型</span><span className="v">{parsed.audience.face}</span></div>}
                        {parsed.audience.eye && <div className="aud-row"><span className="k">眼型</span><span className="v">{parsed.audience.eye}</span></div>}
                        {parsed.audience.scene && <div className="aud-row"><span className="k">适用场景</span><span className="v">{parsed.audience.scene}</span></div>}
                      </div>
                    </>
                  )}

                  <div className="section-label">📊 学习难度</div>
                  <div className="diff-box">
                    <span className={`diff-tag d-${parsed.difficulty}`}>{parsed.difficulty}</span>
                    {parsed.difficultyReason && <span className="diff-reason">{parsed.difficultyReason}</span>}
                  </div>
                </div>
              )}

              {page === 1 && (
                <div className="page-pane">
                  {parsed.features?.length > 0 && (
                    <>
                      <div className="section-label">妆容特点</div>
                      <div className="chips">
                        {parsed.features.map((f, i) => <span className="chip" key={i}>{f}</span>)}
                      </div>
                    </>
                  )}

                  {parsed.products?.length > 0 && (
                    <>
                      <div className="section-label">🧴 所需化妆品</div>
                      <div className="product-hint">点击卡片打开抖音商城商品页 · 点「看介绍」播放视频</div>
                      {parsed.products.map((p, i) => {
                        const prod = typeof p === 'string' ? { name: p } : p
                        const clickable = !!prod.name && prod.name !== '（接入 AI 后自动识别）'
                        return (
                          <div
                            className={`product-card ${clickable ? 'clickable' : ''}`}
                            key={i}
                            onClick={clickable ? () => setProductPage(prod) : undefined}
                            role={clickable ? 'button' : undefined}
                            tabIndex={clickable ? 0 : undefined}
                          >
                            <div className="product-main">
                              <div className="product-name">
                                {prod.name}
                                {clickable && <span className="buy-arrow" aria-hidden="true">🛒</span>}
                              </div>
                              {(prod.brand || prod.price) && (
                                <div className="product-meta">
                                  {prod.brand && <span className="brand">{prod.brand}</span>}
                                  {prod.price && <span className="price">{prod.price}</span>}
                                </div>
                              )}
                              {prod.note && <div className="product-note">{prod.note}</div>}
                            </div>
                            {prod.videoUrl && (
                              <button
                                className="product-link"
                                onClick={(e) => { e.stopPropagation(); jumpProduct(prod) }}
                              >
                                看介绍 ›
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </>
                  )}

                  {parsed.tools?.length > 0 && (
                    <>
                      <div className="section-label">🛠 工具清单</div>
                      <div className="chips">
                        {parsed.tools.map((t, i) => <span className="chip" key={i}>{t}</span>)}
                      </div>
                    </>
                  )}
                </div>
              )}

              {page === 2 && (
                <div className="page-pane">
                  <div className="section-label">📝 核心步骤（共 {parsed.steps?.length || 0} 步）</div>
                  {parsed.steps?.map((s, i) => (
                    <div className="step-row" key={i}>
                      <div className="step-num">{i + 1}</div>
                      <div className="step-body">
                        <div className="step-name">{s.name}</div>
                        <div className="step-desc">{s.desc}</div>
                        <div className="step-time">⏱ {fmtTime(s.start)} – {fmtTime(s.end)}</div>
                      </div>
                    </div>
                  ))}

                  <div className="section-label">⏱ 时长 & 跟学时间</div>
                  <div className="time-compare">
                    <div className="tc-item"><div className="tc-num">{parsed.durationText}</div><div className="tc-label">视频时长</div></div>
                    {parsed.practiceText && (
                      <div className="tc-item"><div className="tc-num">{parsed.practiceText.replace('预计跟学', '').trim()}</div><div className="tc-label">预计跟学</div></div>
                    )}
                  </div>

                  {parsed.keyTips?.length > 0 && (
                    <>
                      <div className="section-label">💡 最值得学的关键技巧</div>
                      <ul className="tip-list">
                        {parsed.keyTips.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </>
                  )}

                  {parsed.pitfalls?.length > 0 && (
                    <>
                      <div className="section-label">⚠️ 避坑提醒</div>
                      <ul className="pitfall-list">
                        {parsed.pitfalls.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </>
                  )}

                  {parsed.gains?.length > 0 && (
                    <>
                      <div className="section-label">🎯 学完你将掌握</div>
                      <ul className="gain-list">
                        {parsed.gains.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* 底部固定栏：圆点指示 + 主行动 */}
            <div className="parse-foot">
              <div className="page-dots">
                {PAGES.map((_, i) => (
                  <span key={i} className={`dot ${i === page ? 'on' : ''}`} onClick={() => setPage(i)} />
                ))}
              </div>
              <div className="foot-actions">
                {page < PAGES.length - 1 ? (
                  <button className="primary-btn" onClick={() => setPage(page + 1)}>
                    下一页 ›
                  </button>
                ) : (
                  <button className="primary-btn" onClick={() => onConfirm(parsed)}>
                    确认并开始跟学 ✨
                  </button>
                )}
                <button className="ghost-btn" onClick={onClose}>再看看视频</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 产品介绍视频浮层 */}
      {productVideo && (
        <div className="product-video-overlay" onClick={() => setProductVideo(null)}>
          <div className="pv-box" onClick={(e) => e.stopPropagation()}>
            <div className="pv-head">
              <span>{productVideo.brand} {productVideo.name}</span>
              <button className="pv-close" onClick={() => setProductVideo(null)}>×</button>
            </div>
            <video src={productVideo.videoUrl} controls autoPlay playsInline className="pv-video" />
            {productVideo.price && <div className="pv-price">参考价 {productVideo.price}</div>}
          </div>
        </div>
      )}

      {/* 抖音商城商品页 demo（全屏覆盖） */}
      {productPage && (
        <ProductPage
          product={productPage}
          author={video?.author}
          onClose={() => setProductPage(null)}
        />
      )}
    </>
  )
}
