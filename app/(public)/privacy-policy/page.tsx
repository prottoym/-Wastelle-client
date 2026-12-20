import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

const sections = [
  { t: "Information we collect", d: "We collect your name, email, phone number, pickup addresses and the details of your collection requests so we can provide the service." },
  { t: "How we use it", d: "Your information is used to approve and schedule pickups, calculate fees, process payments, send in-app notifications and show you recycling results." },
  { t: "Payments", d: "Card and mobile-banking details are handled by our payment gateway. We store only the transaction reference, amount and status." },
  { t: "Sharing", d: "Your name, phone and pickup address are shared only with the operator assigned to your request. We do not sell personal data." },
  { t: "Your choices", d: "You can update your profile at any time. To delete your account or data, contact us using the details in the footer." },
];

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl py-14 md:py-20">
      <h1 className="text-4xl font-bold">Privacy Policy</h1>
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
