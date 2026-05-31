import { useEffect, useRef, useState } from 'react'

// 纯前端摄像头镜子组件 —— 没有镜子时给用户当镜子用。
//   - active=true 调起前置摄像头并预览，false 立即停止 track 释放硬件
//   - 镜像翻转，符合自拍/照镜子习惯
//   - 不截图、不上传、不存储，纯本地预览
//   - 权限拒绝、不支持等情况给出清晰提示
export default function CameraView({ active }) {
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
}
