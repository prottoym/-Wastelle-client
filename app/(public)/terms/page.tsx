import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

const sections = [
  { t: "Using the service", d: "You must provide accurate pickup details and make the waste available at the agreed time and place." },
  { t: "Pricing", d: "The fee shown when you submit is an estimate. The final fee is calculated from the actual weight recorded by the operator and the price per kg saved on your request." },
  { t: "Cancellations", d: "You can cancel a request while it is Requested, Approved or Scheduled. After collection has started, a request cannot be cancelled directly." },
  { t: "Payments", d: "Payment is due after collection once the final fee is shown. A request is marked paid only after the payment has been verified with the payment gateway." },
  { t: "Accepted waste", d: "We collect only the categories listed on the website. Hazardous or prohibited items may be refused by the operator." },
];

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-14 md:py-20">
      <h1 className="text-4xl font-bold">Terms &amp; Conditions</h1>
      <p className="mt-3 text-muted-foreground">
        This is a general template. Have it reviewed before using it in production.
      </p>
      <div className="mt-10 space-y-8">
        {sections.map((s) => (
          <section key={s.t}>
            <h2 className="text-xl font-bold">{s.t}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{s.d}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
