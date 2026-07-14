export function safeMedia(value?: string | null, fallback = "/images/industrial-hero.png") {
  return value?.trim() || fallback;
}

export function serviceOutcome(title: string, fallback?: string | null) {
  const value = title.toLowerCase();
  if (value.includes("mining"))
    return "Show the scale, skill and people behind work that is difficult to explain from outside the site.";
  if (value.includes("drone"))
    return "Give audiences the wider view: geography, movement and operational scale in a single visual language.";
  if (value.includes("corporate"))
    return "Help people understand who the organisation is, how it works and why its work matters.";
  if (value.includes("marketing"))
    return "Build a coherent library of film and stills that can carry a campaign beyond one release.";
  if (value.includes("print") || value.includes("canvas") || value.includes("framed"))
    return "Turn industrial detail and landscape into physical work for spaces where decisions are made.";
  if (value.includes("photo"))
    return "Hold onto the detail, texture and human moments that motion can pass in an instant.";
  return (
    fallback?.trim() ||
    "A focused visual story shaped around the audience, environment and purpose of the brief."
  );
}
