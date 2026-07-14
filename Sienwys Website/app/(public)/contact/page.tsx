import Link from "next/link";
import { ContactForm } from "@/components/PublicEnquiryForms";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "Contact",
  description:
    "Contact Sienwys to discuss an industrial film, photography, campaign or print brief.",
};

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  return (
    <main className="scene-paper page-opening">
      <div className="grid gap-14 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="eyebrow">Start a conversation</p>
          <h1 className="editorial-title">Begin with the part that matters most.</h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-ash">
            Share the place, audience or challenge. Dates, access and the right production shape can
            be worked through from there.
          </p>
          <dl className="chapter-list mt-10 text-sm">
            <div className="py-5">
              <dt className="font-black text-bone">Email</dt>
              <dd className="mt-2">
                <a className="text-ash hover:text-copper" href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
              </dd>
            </div>
            <div className="py-5">
              <dt className="font-black text-bone">Phone</dt>
              <dd className="mt-2">
                <a
                  className="text-ash hover:text-copper"
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                >
                  {settings.phone}
                </a>
              </dd>
            </div>
            <div className="py-5">
              <dt className="font-black text-bone">WhatsApp</dt>
              <dd className="mt-2">
                <a
                  className="text-ash hover:text-copper"
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                >
                  {settings.whatsapp}
                </a>
              </dd>
            </div>
            <div className="py-5">
              <dt className="font-black text-bone">Where we work</dt>
              <dd className="mt-2 leading-6 text-ash">{settings.address}</dd>
            </div>
            <div className="py-5">
              <dt className="font-black text-bone">Studio hours</dt>
              <dd className="mt-2 text-ash">{settings.businessHours}</dd>
            </div>
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              className="button-secondary"
              href={settings.mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open map
            </a>
            <Link className="text-link" href="/quote">
              Use the detailed quote form
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-5 text-sm leading-6 text-ash">
            Use this form for a first conversation. The detailed quote form is available when the
            service, location and delivery needs are already clear.
          </p>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
