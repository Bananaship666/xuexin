import { useEffect, useRef, useState } from 'react'
import { fmtTime } from '../api.js'
import CameraView from './CameraView.jsx'
import CoachAdvice from './CoachAdvice.jsx'

// 跟学模式：把视频按步骤切片，逐步播放对应区间并循环。
// 当前步骤 i 对应 steps[i] 的 [start,end)，播放到 end 自动回到 start 循环，
// 让学员可以反复观摩这一步的手法。点「下一步」推进，最后一步后显示完成态。
//
// 分屏自拍（镜子）：用户可点 📷 打开前置摄像头当镜子用，下半屏镜像预览。
//
// AI 妆搭子：镜子打开后可点「AI 妆搭子」按钮，同时截教学视频帧 + 自拍帧
// 发后端 /api/coach 让大模型对比，弹浮层展示完成度/相似度/区域对比/下一步动作。
export default function CoachMode({ video, plan, onExit }) {
  const steps = plan.steps || []
  const [i, setI] = useState(0)
  const [done, setDone] = useState(false)
  const [progress, setProgress] = useState(0) // 当前步骤内的播放进度 0~1
  const [muted, setMuted] = useState(false)    // 跟学默认开声音
  const [camOn, setCamOn] = useState(false)    // 摄像头镜子开关
  const [paused, setPaused] = useState(false)  // 用户主动暂停状态
  const [advice, setAdvice] = useState(null)   // { tutorial, selfie, step } 触发浮层
  const videoRef = useRef(null)
  const camRef = useRef(null)
  const step = steps[i]

  // 切换到某一步：定位到 start 并播放
  useEffect(() => {
    if (done) return
    const v = videoRef.current
    if (!v || !step) return
    const seek = () => {
      try { v.currentTime = step.start } catch (_) {}
      // 优先带声音播放；若被浏览器拦截，则自动静音重试，保证画面不卡住
      v.play().catch(() => {
        v.muted = true
        setMuted(true)
        v.play().catch(() => {})
      })
    }
    if (v.readyState >= 1) seek()
    else v.addEventListener('loadedmetadata', seek, { once: true })
  }, [i, done, step])

  // 在区间内循环 + 更新进度
  useEffect(() => {
    const v = videoRef.current
    if (!v || !step) return
    const onTime = () => {
      const span = Math.max(0.1, step.end - step.start)
      const p = (v.currentTime - step.start) / span
      setProgress(Math.min(1, Math.max(0, p)))
      if (v.currentTime >= step.end) {
        v.currentTime = step.start // 回到本步起点，循环观摩
      }
    }
    v.addEventListener('timeupdate', onTime)
    return () => v.removeEventListener('timeupdate', onTime)
  }, [step])

  // 跟踪播放/暂停状态：用户主动点击或浏览器拦截都会触发
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onPlay = () => setPaused(false)
    const onPause = () => setPaused(true)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    return () => {
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
    }
  }, [])

  // 点击视频或中央按钮切换播放/暂停
  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  // 截教学视频当前帧成 base64 JPEG（不含 data: 前缀）
  const captureTutorial = () => {
    const v = videoRef.current
    if (!v || v.readyState < 2) return null
    const w = v.videoWidth || 720
    const h = v.videoHeight || 1280
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    c.getContext('2d').drawImage(v, 0, 0, w, h)
    return c.toDataURL('image/jpeg', 0.85).replace(/^data:image\/jpeg;base64,/, '')
  }

  // 点 AI 妆搭子：同时截教学视频和自拍 → 弹浮层
  const askMakeupBuddy = () => {
    const tutorial = captureTutorial()
    const selfie = camRef.current?.snapshot()
    if (!tutorial) return alert('教学视频还没就绪，请等一下再试')
    if (!selfie) return alert('摄像头还没就绪，请确保镜子已打开并允许权限')
    setAdvice({ tutorial, selfie, step })
  }

  const goPrev = () => { if (i > 0) setI(i - 1) }
  const goNext = () => {
    if (i < steps.length - 1) setI(i + 1)
    else setDone(true)
  }
  const replay = () => {
    const v = videoRef.current
    if (v && step) { v.currentTime = step.start; v.play().catch(() => {}) }
  }

  return (
    <div className={`coach ${camOn ? 'split' : ''}`}>
      <div className="coach-video-wrap">
        {video.videoUrl ? (
          <video
            ref={videoRef}
            src={video.videoUrl}
            muted={muted}
            playsInline
            loop={false}
            onClick={togglePlay}
          />
        ) : (
          <div className="coach-poster" onClick={togglePlay}>{video.cover}</div>
        )}

        {/* 中央播放/暂停指示：暂停时常驻显示，提示可点击恢复 */}
        {paused && !done && (
          <div className="play-indicator" onClick={togglePlay} aria-hidden="true">
            <span className="pi-icon">▶</span>
            <span className="pi-text">点击继续</span>
          </div>
        )}

        <div className="coach-top">
          <button className="close" onClick={onExit} aria-label="退出跟学">×</button>
          <div className="ctitle">{plan.name}</div>

          {/* 顶部显眼的镜子入口 */}
          {!done && (
            <button
              className={`mirror-fab ${camOn ? 'on' : ''}`}
              onClick={() => setCamOn(!camOn)}
              aria-label={camOn ? '关闭镜子' : '打开摄像头当镜子用'}
              title={camOn ? '关闭镜子' : '没镜子？打开手机当镜子'}
            >
              <span className="mf-ico">{camOn ? '✕' : '🪞'}</span>
              <span className="mf-text">{camOn ? '镜子已开' : '镜子'}</span>
            </button>
          )}

          <button
            className="sound-toggle"
            onClick={() => {
              const v = videoRef.current
              const next = !muted
              setMuted(next)
              if (v) { v.muted = next; if (!next) v.play().catch(() => {}) }
            }}
            aria-label={muted ? '开启声音' : '静音'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          {!done && <div className="counter">{i + 1} / {steps.length}</div>}
        </div>

        {/* 旧的浮出位置已移到 toolbar，这里留空 */}

        {!done && (
          <>
            <div className="seg-bar">
              {steps.map((_, idx) => (
                <div className={`seg ${idx < i ? 'done' : ''}`} key={idx}>
                  <span
                    className="fill"
                    style={{ width: idx === i ? `${progress * 100}%` : idx < i ? '100%' : '0%' }}
                  />
                </div>
              ))}
            </div>
            <div className="loop-badge">🔁 本步循环中</div>
          </>
        )}
      </div>

      {/* 摄像头分屏（镜子）：camOn 时占下半部分 */}
      {camOn && (
        <div className="coach-cam-wrap">
          <CameraView ref={camRef} active={camOn} />
          <div className="cam-hint">📷 镜子模式 · 镜像预览</div>

          {/* AI 妆搭子触发按钮：仅镜子打开时显示 */}
          {!done && (
            <button
              className="buddy-fab"
              onClick={askMakeupBuddy}
              aria-label="AI 妆搭子分析当前妆容"
            >
              <span className="b-ico">✨</span>
              <span className="b-text">AI 妆搭子</span>
              <span className="b-sub">我画得怎么样？</span>
            </button>
          )}
        </div>
      )}

      {!done ? (
        <div className="coach-bottom">
          <div className="coach-step-name">
            <span className="n">{i + 1}</span>
            {step?.name}
          </div>
          <div className="coach-step-desc">{step?.desc}</div>
          <div style={{ fontSize: 11, opacity: .5, marginBottom: 12 }}>
            ⏱ 片段 {fmtTime(step?.start || 0)} – {fmtTime(step?.end || 0)}
          </div>
          <div className="coach-controls">
            <button className="nav" onClick={goPrev} disabled={i === 0}>‹ 上一步</button>
            <button className="replay" onClick={replay}>🔁 重看</button>
            <button className="next-main" onClick={goNext}>
              {i < steps.length - 1 ? '下一步 ›' : '完成 ✓'}
            </button>
          </div>
        </div>
      ) : (
        <div className="coach-bottom">
          <div className="coach-done">
            <div className="big">🎉</div>
            <div className="dt">{plan.name} · 跟学完成</div>
            <div className="dd">你已经走完全部 {steps.length} 步，去镜子前试试吧！</div>
            <button className="primary-btn" onClick={() => { setDone(false); setI(0) }}>
              再练一遍
            </button>
            <button className="ghost-btn" onClick={onExit}>返回视频</button>
          </div>
        </div>
      )}

      {advice && (
        <CoachAdvice
          tutorial={advice.tutorial}
          selfie={advice.selfie}
          plan={plan}
          step={advice.step}
          onClose={() => setAdvice(null)}
        />
      )}
    </div>
  )
}
