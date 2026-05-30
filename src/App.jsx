import { useState } from 'react'
import Feed from './components/Feed.jsx'
import ParseSheet from './components/ParseSheet.jsx'
import CoachMode from './components/CoachMode.jsx'
import { FEED } from './data/feed.js'

// 顶层状态机：
//   feed  -> 刷视频
//   parse -> 解析卡弹出中（仍在 feed 之上）
//   coach -> 全屏跟学模式
export default function App() {
  const [activeVideo, setActiveVideo] = useState(null) // 被解析/跟学的视频
  const [phase, setPhase] = useState('feed')           // feed | parse | coach
  const [plan, setPlan] = useState(null)               // 确认后的解析方案

  const openParse = (video) => { setActiveVideo(video); setPhase('parse') }
  const closeParse = () => { setPhase('feed') }
  const startCoach = (parsed) => { setPlan(parsed); setPhase('coach') }
  const exitCoach = () => { setPhase('feed'); setPlan(null) }

  return (
    <div className="phone">
      <div className="topbar">
        <span className="tab">关注</span>
        <span className="tab on">推荐</span>
        <span className="tab">妆容</span>
      </div>

      <Feed items={FEED} onCoach={openParse} />

      <div className="tabbar">
        <div className="item on"><span className="ico">🏠</span>首页</div>
        <div className="item"><span className="ico">🔍</span>发现</div>
        <div className="item"><span className="ico">✨</span>跟学</div>
        <div className="item"><span className="ico">📥</span>收藏</div>
        <div className="item"><span className="ico">👤</span>我的</div>
      </div>

      {phase === 'parse' && activeVideo && (
        <ParseSheet video={activeVideo} onConfirm={startCoach} onClose={closeParse} />
      )}

      {phase === 'coach' && activeVideo && plan && (
        <CoachMode video={activeVideo} plan={plan} onExit={exitCoach} />
      )}
    </div>
  )
}
