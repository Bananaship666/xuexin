// ffmpeg 抽帧工具：从视频 URL 均匀抽取 N 帧，返回 base64 JPEG 数组。
// 需要系统安装 ffmpeg；若不可用则抛错，由调用方降级到 mock。
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const execFileP = promisify(execFile)

export async function ffmpegAvailable() {
  try {
    await execFileP('ffmpeg', ['-version'])
    return true
  } catch {
    return false
  }
}

// 均匀抽取 count 帧。videoUrl 可为远程 http(s) 地址，ffmpeg 直接读取。
// duration 用于计算抽帧间隔；缺省时用 ffmpeg 的 fps 滤镜兜底。
export async function extractFrames(videoUrl, { count = 8, duration = 60 } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'frames-'))
  try {
    // 每隔 step 秒取一帧，scale 压到 512 宽控制体积
    const fps = count / Math.max(1, duration)
    const args = [
      '-y',
      '-i', videoUrl,
      '-vf', `fps=${fps.toFixed(4)},scale=512:-1`,
      '-frames:v', String(count),
      '-q:v', '4',
      join(dir, 'f-%03d.jpg')
    ]
    await execFileP('ffmpeg', args, { timeout: 60_000 })

    const files = (await readdir(dir)).filter((f) => f.endsWith('.jpg')).sort()
    const frames = []
    for (const f of files) {
      const buf = await readFile(join(dir, f))
      frames.push(buf.toString('base64'))
    }
    return frames
  } finally {
    rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}
