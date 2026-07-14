import { QuoteForm } from "@/components/PublicEnquiryForms";

export const metadata = {
  title: "Request a Quote",
  description:
    "Share the context, location, timing and delivery needs for a Sienwys production or print enquiry.",
};

export default function QuotePage({ searchParams }: { searchParams: { source?: string } }) {
  return (
    <main className="scene-paper page-opening">
      <div className="page-opening-grid">
        <div>
          <p className="eyebrow">Shape the brief</p>
          <h1 className="editorial-title">Tell us what needs to be seen and why.</h1>
        </div>
        <div className="lg:justify-self-end">
          <p className="max-w-xl text-lg leading-8 text-ash">
            A useful starting brief includes the audience, location, timing and the change the
            finished work should create. Add what you know; the rest can be resolved together.
          </p>
          <p className="mt-5 max-w-xl text-sm leading-6 text-ash">
            Required fields are kept to the essentials. Your entered values remain in place if
            anything needs attention.
          </p>
        </div>
      </div>
      <QuoteForm source={searchParams.source ?? "quote-page"} />
    </main>
  );
}
