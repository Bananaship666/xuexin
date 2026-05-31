import { useEffect, useState } from 'react'

// 抖音商城风格的"商品详情页"demo —— 仅展示，不真实跳转。
// 由 ParseSheet 在用户点击化妆品卡片时弹出，全屏覆盖在 phone 容器内。
//
// 内容由产品对象 + 当前博主信息生成：商品大图占位（emoji + 渐变）、
// 价格/原价/优惠、博主同款标识、服务保障、销量好评、规格、评价预览、
// 底部购物车/立即购买行动栏、左上角 demo 水印（明确告诉用户这是演示）。
export default function ProductPage({ product, author, onClose }) {
  // hooks 必须无条件调用，所以即便 product 为空也照常声明
  const [viewers, setViewers] = useState(247)
  const [countdown, setCountdown] = useState(3 * 3600 + 24 * 60 + 7) // 假秒杀倒计时 3:24:07

  // 实时观看人数小幅波动 + 倒计时每秒减 1
  useEffect(() => {
    const t = setInterval(() => {
      setViewers((v) => Math.max(180, v + Math.round((Math.random() - 0.4) * 8)))
      setCountdown((c) => Math.max(0, c - 1))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  if (!product) return null

  // 倒计时格式
  const cd = {
    h: String(Math.floor(countdown / 3600)).padStart(2, '0'),
    m: String(Math.floor((countdown % 3600) / 60)).padStart(2, '0'),
    s: String(countdown % 60).padStart(2, '0')
  }

  // 由 price（'￥330'）派生原价（虚高）和折扣百分比，纯展示
  const priceNum = parseFloat(String(product.price || '').replace(/[^\d.]/g, '')) || 0
  const originalPrice = priceNum > 0 ? Math.round(priceNum * 1.35) : 0
  const recentlyViewed = 1840 + (product.name?.length || 0) * 23

  // 假数据 —— 让页面看起来真实
  const sales = 2143 + (product.name?.length || 0) * 137  // 伪随机但稳定
  const rating = 4.8 + (priceNum % 2) * 0.05
  const reviewSnippets = [
    { user: '小***红', text: '颜色超好看，跟博主推荐的一样！' },
    { user: '甜***桃', text: '质地很喜欢，回购第三次了～' },
    { user: '糖***豆', text: '上脸效果不错，包装也精致。' }
  ]

  return (
    <div className="product-page">
      <div className="pp-watermark">DEMO · 演示页面</div>

      {/* 顶部 */}
      <div className="pp-top">
        <button className="pp-back" onClick={onClose} aria-label="返回">‹</button>
        <div className="pp-tabs">
          <span className="pp-tab on">商品</span>
          <span className="pp-tab">详情</span>
          <span className="pp-tab">评价</span>
        </div>
        <button className="pp-share" aria-label="分享">⋯</button>
      </div>

      <div className="pp-scroll">
        {/* 商品大图（占位） */}
        <div className="pp-hero">
          <div className="pp-hero-img">🧴</div>
          <div className="pp-hero-tags">
            <span className="pp-tag-hot">🔥 博主同款</span>
            <span className="pp-tag-discount">限时折扣</span>
          </div>
          <div className="pp-live-chip">
            <span className="live-dot" />
            <span>{viewers} 人正在看</span>
          </div>
        </div>

        {/* 价格区 */}
        <div className="pp-price-box">
          <div className="pp-price-row">
            <span className="pp-price-symbol">￥</span>
            <span className="pp-price-num">{priceNum > 0 ? priceNum : '—'}</span>
            {originalPrice > 0 && (
              <span className="pp-price-old">￥{originalPrice}</span>
            )}
            <span className="pp-price-tag">直播价</span>
          </div>
          <div className="pp-price-meta">
            付款立减 ￥10 · 跨店满 300 减 30
          </div>
        </div>

        {/* 秒杀倒计时条 */}
        <div className="pp-flash">
          <span className="pp-flash-label">⚡ 限时秒杀</span>
          <span className="pp-flash-text">距结束</span>
          <span className="pp-flash-time">{cd.h}</span>
          <span className="pp-flash-sep">:</span>
          <span className="pp-flash-time">{cd.m}</span>
          <span className="pp-flash-sep">:</span>
          <span className="pp-flash-time">{cd.s}</span>
          <span className="pp-flash-stock">仅剩 32 件</span>
        </div>

        {/* 商品名 */}
        <div className="pp-name">
          {product.brand && <span className="pp-brand">{product.brand}</span>}
          <span className="pp-title">{product.name}</span>
        </div>
        {product.note && <div className="pp-note">{product.note}</div>}

        {/* 销量/好评 */}
        <div className="pp-stats">
          <div className="pp-stat"><div className="v">{sales.toLocaleString()}</div><div className="k">月销</div></div>
          <div className="pp-stat"><div className="v">{rating.toFixed(1)}</div><div className="k">评分</div></div>
          <div className="pp-stat"><div className="v">98.6%</div><div className="k">好评率</div></div>
        </div>

        <div className="pp-recently">
          👀 近 7 天 <b>{recentlyViewed.toLocaleString()}</b> 人浏览 · 近 1 小时 <b>{Math.round(viewers * 1.6)}</b> 人加购
        </div>

        {/* 服务保障 */}
        <div className="pp-services">
          <span className="pp-svc">✓ 正品保证</span>
          <span className="pp-svc">✓ 7 天无理由</span>
          <span className="pp-svc">✓ 极速退款</span>
          <span className="pp-svc">✓ 顺丰发货</span>
        </div>

        {/* 博主店铺 */}
        <div className="pp-shop">
          <div className="pp-shop-avatar">{(author || '').slice(1, 2) || '✨'}</div>
          <div className="pp-shop-info">
            <div className="pp-shop-name">{author || '@博主'} 推荐 · 同款专属链接</div>
            <div className="pp-shop-meta">认证博主店铺 · 粉丝 286 万 · 进店看更多同款</div>
          </div>
          <button className="pp-shop-btn">进店</button>
        </div>

        {/* 规格选择（禁用展示） */}
        <div className="pp-section-title">已选规格</div>
        <div className="pp-spec">
          <span className="pp-spec-chip on">标准款 · 默认色号</span>
          <span className="pp-spec-chip">替换装</span>
          <span className="pp-spec-chip">套装款</span>
        </div>

        {/* 评价预览 */}
        <div className="pp-section-title">用户评价 · {sales.toLocaleString()}+ 条</div>
        {reviewSnippets.map((r, i) => (
          <div className="pp-review" key={i}>
            <div className="pp-review-head">
              <span className="pp-review-user">{r.user}</span>
              <span className="pp-review-stars">★★★★★</span>
            </div>
            <div className="pp-review-text">{r.text}</div>
          </div>
        ))}

        <div style={{ height: 80 }} />
      </div>

      {/* 底部行动栏 */}
      <div className="pp-bottom">
        <button className="pp-icon-btn" onClick={() => alert('Demo · 客服')}>
          <span>👩‍💼</span><span>客服</span>
        </button>
        <button className="pp-icon-btn" onClick={() => alert('Demo · 收藏')}>
          <span>⭐</span><span>收藏</span>
        </button>
        <button className="pp-cart-btn" onClick={() => alert('Demo · 已加入购物车')}>
          加入购物车
        </button>
        <button className="pp-buy-btn" onClick={() => alert('Demo · 立即购买')}>
          立即购买
        </button>
      </div>
    </div>
  )
}
