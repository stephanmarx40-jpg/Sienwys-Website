export type VideoProvider = "YouTube" | "Vimeo";

export function detectVideoProvider(url: string): VideoProvider | null {
  if (/youtube\.com|youtu\.be/.test(url)) return "YouTube";
  if (/vimeo\.com/.test(url)) return "Vimeo";
  return null;
}

export function parseVideoId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) return parsed.pathname.replace("/", "") || null;
    if (parsed.hostname.includes("youtube.com")) return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop() || null;
    if (parsed.hostname.includes("vimeo.com")) return parsed.pathname.split("/").filter(Boolean).pop() || null;
    return null;
  } catch {
    return null;
  }
}

export function thumbnailForVideo(url: string) {
  const provider = detectVideoProvider(url);
  const id = parseVideoId(url);
  if (!provider || !id) return null;
  if (provider === "YouTube") return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  return null;
}
