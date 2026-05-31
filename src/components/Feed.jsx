import { useEffect, useRef, useState, useCallback } from 'react'

// 抖音式竖向全屏视频流。
// 用 IntersectionObserver 判断当前哪条进入视口 -> 自动播放该条、暂停其它。
// isMakeup 的视频会浮出「跟学」按钮，点击触发 onCoach(video)。
export default function Feed({ items, onCoach }) {
  const [activeId, setActiveId] = useState(items[0]?.id)
  const [muted, setMuted] = useState(true) // 自动播放要求静音；用户可点喇叭开声音
  const videoRefs = useRef({})
  const containerRef = useRef(null)

  // 观察每个 slide，可见度最高的设为 active
  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.6) {
            setActiveId(e.target.dataset.id)
          }
        })
      },
      { root, threshold: [0.6] }
    )
    root.querySelectorAll('.slide').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  // active 变化时播放对应视频、暂停其余
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (!el) return
      if (id === activeId) {
        el.muted = muted
        el.play().catch(() => {
          // 带声音被拦截时，回退静音再播，并同步喇叭状态
          el.muted = true
          setMuted(true)
          el.play().catch(() => {})
        })
      } else {
        el.pause()
        el.currentTime = 0
      }
    })
  }, [activeId, muted])

  // 点喇叭切换整条流的声音
  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    const el = videoRefs.current[activeId]
    if (el) { el.muted = next; if (!next) el.play().catch(() => {}) }
  }

  const setRef = useCallback((id) => (el) => { videoRefs.current[id] = el }, [])

  return (
    <div className="feed" ref={containerRef}>
      {items.map((item) => (
        <section className="slide" data-id={item.id} key={item.id}>
          {item.videoUrl ? (
            <video
              ref={setRef(item.id)}
              src={item.videoUrl}
              loop
              muted={muted}
              playsInline
              preload="metadata"
              onClick={(e) => {
                const v = e.currentTarget
                v.paused ? v.play().catch(() => {}) : v.pause()
              }}
            />
          ) : (
            <div className="poster">{item.cover}</div>
          )}

          {/* 右侧操作栏 - 抽音风 */}
          <div className="rail">
            <div className="avatar-wrap">
              <div className="avatar">{item.cover}</div>
              <span className="avatar-plus">+</span>
            </div>
            <button
              className="act sound-btn"
              onClick={toggleSound}
              aria-label={muted ? '开启声音' : '静音'}
            >
              <span className="ico">{muted ? '🔇' : '🔊'}</span>
            </button>
            <div className="act act-like">
              <span className="ico heart">♥</span>
              <span className="num">2.3w</span>
            </div>
            <div className="act">
              <span className="ico bubble">💬</span>
              <span className="num">891</span>
            </div>
            <div className="act">
              <span className="ico star">⭐</span>
              <span className="num">收藏</span>
            </div>
            <div className="act">
              <span className="ico arrow">↪</span>
              <span className="num">分享</span>
            </div>
            <div className="disc">{item.cover}</div>
          </div>

          {/* 左下信息 */}
          <div className="slide-meta">
            <div className="author">{item.author}</div>
            <div className="desc">{item.desc}</div>
            <div className="tags">{item.tags}</div>
            <div className="music-row">
              <span className="music-ico">🎵</span>
              <span className="music-text">原声 - {item.author}</span>
            </div>
          </div>

          {/* 化妆视频：浮出跟学按钮 */}
          {item.isMakeup && activeId === item.id && (
            <button className="coach-fab" onClick={() => onCoach(item)}>
              <span className="ico">✨</span>
              跟学这个妆容
            </button>
          )}
        </section>
      ))}
    </div>
  )
}
