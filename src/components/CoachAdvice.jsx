import { useEffect, useState } from 'react'
import { coachCompare } from '../api.js'

// AI 妆搭子反馈浮层：传两张图 + 上下文，请求后端对比，分 3 tab 展示分析结果
//   总览：完成度 + 相似度 + 教练总结
//   五官：底妆/眉毛/眼妆/眼线/修容/腮红/唇妆 逐项对比
//   行动：top 3 问题 + 具体下一步动作
const TABS = [
  { key: 'overview', label: '总览' },
  { key: 'regions',  label: '五官对比' },
  { key: 'actions',  label: '下一步' }
]

const REGION_ICON = {
  底妆: '🎨', 眉毛: '✏️', 眼妆: '👁', 眼线: '〰️',
  修容: '✨', 腮红: '🌸', 唇妆: '💋'
}

export default function CoachAdvice({ tutorial, selfie, plan, step, onClose }) {
  const [state, setState] = useState('loading') // loading | done | error
  const [data, setData] = useState(null)
  const [meta, setMeta] = useState(null)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState(0)

  useEffect(() => {
    let alive = true
    setState('loading')
    coachCompare({ tutorial, selfie, plan, step })
      .then(({ data, meta }) => {
        if (!alive) return
        setData(data); setMeta(meta); setState('done')
      })
      .catch((e) => {
        if (!alive) return
        setErr(e.message); setState('error')
      })
    return () => { alive = false }
  }, [tutorial, selfie, step?.name])

  return (
    <div className="advice-scrim" onClick={onClose}>
      <div className="advice-box" onClick={(e) => e.stopPropagation()}>
        <div className="advice-head">
          <span className="advice-title">✨ AI 妆搭子点评</span>
          {meta?.mock && <span className="badge badge-cache">示例</span>}
          <button className="advice-close" onClick={onClose}>×</button>
        </div>

        {state === 'loading' && (
          <div className="advice-loading">
            <div className="spinner" />
            <div>对比博主妆容与你的当前妆面…</div>
            <div style={{ fontSize: 11, opacity: .55, marginTop: 8 }}>分析约 15-30 秒</div>
          </div>
        )}

        {state === 'error' && (
          <div className="advice-loading"><div className="advice-err">分析失败：{err}</div></div>
        )}

        {state === 'done' && data && (
          <>
            <div className="page-tabs" style={{ margin: '12px 18px 0' }}>
              {TABS.map((t, idx) => (
                <button
                  key={t.key}
                  className={`page-tab ${idx === tab ? 'on' : ''}`}
                  onClick={() => setTab(idx)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="advice-body">
              {tab === 0 && (
                <div className="page-pane">
                  <div className="score-grid">
                    <ScoreRing label="完成度" value={data.completion_percent} color="#4cd964" />
                    <ScoreRing label="相似度" value={data.similarity_score} color="#ff5c7c" />
                  </div>

                  {data.summary && (
                    <>
                      <div className="advice-label tip">💬 教练总结</div>
                      <div className="advice-next">{data.summary}</div>
                    </>
                  )}
                </div>
              )}

              {tab === 1 && (
                <div className="page-pane">
                  {Object.entries(data.regions || {}).map(([key, val]) => (
                    val ? (
                      <div className="region-row" key={key}>
                        <div className="region-key">
                          <span className="region-ico">{REGION_ICON[key] || '•'}</span>
                          <span>{key}</span>
                        </div>
                        <div className="region-val">{val}</div>
                      </div>
                    ) : null
                  ))}
                </div>
              )}

              {tab === 2 && (
                <div className="page-pane">
                  {data.top_issues?.length > 0 && (
                    <>
                      <div className="advice-label warn">⚠️ 主要差距（按影响排序）</div>
                      <ul className="advice-list warn">
                        {data.top_issues.map((t, i) => (
                          <li key={i}><span className="rank">{i + 1}</span>{t}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {data.next_actions?.length > 0 && (
                    <>
                      <div className="advice-label good">✓ 下一步具体动作</div>
                      <ul className="advice-list good">
                        {data.next_actions.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="advice-foot">
              <button className="primary-btn" onClick={onClose}>知道了，继续画</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// 圆环分数小组件（纯 SVG）
function ScoreRing({ label, value, color }) {
  const r = 32, c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  const offset = c * (1 - v / 100)
  return (
    <div className="score-ring">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6" />
        <circle
          cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={c} strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
          style={{ transition: 'stroke-dashoffset .8s ease-out' }}
        />
        <text x="40" y="46" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">{v}</text>
      </svg>
      <div className="score-label">{label}</div>
    </div>
  )
}
