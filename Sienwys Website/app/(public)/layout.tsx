import { Footer } from "@/components/Footer";
import { PublicNav } from "@/components/PublicNav";
import { getPublicSiteSettings } from "@/lib/site-settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSiteSettings();
  return (
    <div className="public-site cinematic-bg min-h-screen">
      <PublicNav settings={settings} />
      <div id="main-content">{children}</div>
      <Footer settings={settings} />
    </div>
  );
}
