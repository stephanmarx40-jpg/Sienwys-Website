import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "Quote Request Received" };

export default function ConfirmationPage() {
  return (
    <main className="relative min-h-[92svh] overflow-hidden bg-coal">
      <Image
        src="/images/industrial-hero.png"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-black/75" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-transparent" />
      <div className="container-page relative flex min-h-[92svh] items-center py-32">
        <div className="max-w-4xl image-reveal">
          <p className="eyebrow">Brief received</p>
          <h1 className="editorial-title">The first frame is in place.</h1>
          <p className="intro-copy mt-6">
            Thank you. Your enquiry and the context you shared have been received for follow-up.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="button-primary" href="/">
              Return home
            </Link>
            <Link className="button-secondary" href="/portfolio">
              Explore the stories
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
