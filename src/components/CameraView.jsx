import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

// 前置摄像头镜子组件。
// active=true 启用、false 关闭并释放硬件。镜像预览符合自拍习惯。
// 通过 ref 暴露 snapshot() 截当前帧成 base64 JPEG（不带 data: 前缀），供 AI 妆搭子对比使用。
const CameraView = forwardRef(function CameraView({ active }, ref) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | starting | ready | denied | unsupported | error
  const [errMsg, setErrMsg] = useState('')

  useEffect(() => {
    let cancelled = false

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unsupported')
        setErrMsg('当前浏览器不支持摄像头 API')
        return
      }
      setStatus('starting')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
          audio: false
        })
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
        setStatus('ready')
      } catch (e) {
        if (e?.name === 'NotAllowedError') {
          setStatus('denied'); setErrMsg('已拒绝摄像头权限')
        } else {
          setStatus('error'); setErrMsg(e?.message || '摄像头打开失败')
        }
      }
    }

    function stop() {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
      if (videoRef.current) videoRef.current.srcObject = null
      setStatus('idle')
    }

    if (active) start()
    else stop()
    return () => { cancelled = true; stop() }
  }, [active])

  // 截当前帧成 base64 JPEG。注意：预览镜像但截图保留原方向，更符合 AI 视觉判断习惯。
  useImperativeHandle(ref, () => ({
    snapshot() {
      const v = videoRef.current
      if (!v || v.readyState < 2) return null
      const w = v.videoWidth || 480
      const h = v.videoHeight || 480
      const c = document.createElement('canvas')
      c.width = w; c.height = h
      const ctx = c.getContext('2d')
      ctx.drawImage(v, 0, 0, w, h)
      return c.toDataURL('image/jpeg', 0.85).replace(/^data:image\/jpeg;base64,/, '')
    },
    isReady: () => status === 'ready'
  }), [status])

  return (
    <div className="cam-view">
      <video ref={videoRef} className="cam-feed" playsInline muted autoPlay />
      {status !== 'ready' && (
        <div className="cam-overlay">
          {status === 'starting' && '📷 正在打开前置摄像头…'}
          {status === 'denied' && '🚫 ' + errMsg + '\n请在浏览器地址栏左侧重新允许'}
          {status === 'unsupported' && '⚠️ ' + errMsg}
          {status === 'error' && '⚠️ ' + errMsg}
          {status === 'idle' && '📷 摄像头未打开'}
        </div>
      )}
    </div>
  )
})

export default CameraView
