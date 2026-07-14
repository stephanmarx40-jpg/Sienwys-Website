function embedUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be")
      return `https://www.youtube.com/embed/${url.pathname.slice(1)}`;
    if (url.hostname.includes("youtube.com") && url.pathname === "/watch")
      return `https://www.youtube.com/embed/${url.searchParams.get("v") ?? ""}`;
    if (url.hostname.includes("vimeo.com") && !url.hostname.startsWith("player."))
      return `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean).pop() ?? ""}`;
    return value;
  } catch {
    return value;
  }
}

export function VideoEmbed({
  title,
  url,
  poster,
}: {
  title: string;
  url: string;
  poster?: string | null;
}) {
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return (
      <div className="overflow-hidden rounded-sm bg-black">
        <video
          className="aspect-video w-full"
          src={url}
          poster={poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          aria-label={title}
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm bg-black">
      <iframe
        className="aspect-video w-full"
        src={embedUrl(url)}
        title={title}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
