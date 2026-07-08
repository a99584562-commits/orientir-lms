import { VideoCamera } from '@phosphor-icons/react'
import { videoEmbed } from '../lib/utils'

/** Renders a video URL (YouTube / Vimeo / direct .mp4) inside a 16:9 frame. */
export function VideoFrame({ url }: { url?: string }) {
  const v = videoEmbed(url)
  if (v.type === 'none') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-white/45">
        <VideoCamera size={28} weight="light" />
        <span className="text-[13px]">Видео не задано</span>
      </div>
    )
  }
  if (v.type === 'file') {
    return <video src={v.src} controls playsInline className="h-full w-full bg-black object-contain" />
  }
  return (
    <iframe
      src={v.src}
      title="Видео"
      className="h-full w-full"
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  )
}
