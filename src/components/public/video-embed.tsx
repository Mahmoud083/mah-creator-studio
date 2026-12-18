import { parseVideoUrl } from "@/lib/video";

/** Embeds a YouTube or Vimeo video. Any other link renders nothing. */
export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const video = parseVideoUrl(url);
  if (!video) return null;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
      <iframe
        src={video.embedUrl}
        title={`${title} (video)`}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="size-full"
      />
    </div>
  );
}
