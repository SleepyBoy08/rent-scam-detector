import Link from "next/link";
import NavBarWithAuth from "../components/NavBar/NavBarWithAuth";
import styles from "./page.module.css";

const PLANS = [
  {
    name: "Free",
    price: "€0",
    period: "forever",
    description: "Everything you need to check a listing before you commit.",
    features: [
      "Unlimited listing analysis",
      "AI text & red flag detection",
      "Photo upload & EXIF checks",
      "Market price comparison",
      "Risk score & recommended actions",
    ],
    cta: "Sign up free",
    href: "/Signup",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "Coming soon",
    period: "",
    description: "Advanced tools for agents, landlords, and property teams.",
    features: [
      "Bulk listing analysis",
      "API access for integrations",
      "Team dashboards & reports",
      "Priority support",
      "Custom scam rule sets",
    ],
    cta: "Join waitlist",
    href: "#",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <div className="grain" />
      <NavBarWithAuth />

      <main className={styles.page}>
        <section className={`${styles.hero} fade-in`}>
          <p className={styles.eyebrow}>Simple pricing</p>
          <h1 className={styles.heroTitle}>
            Simple plans,{" "}
            <span className={styles.heroTitleAccent}>built for renters</span>
          </h1>
          <p className={styles.heroSubtitle}>
            ScamGuard is free while we&apos;re in early access. Create an
            account and run as many analyses as you need.
          </p>
        </section>

        <section className={styles.section}>
          <div className={styles.plansGrid}>
            {PLANS.map((plan) => (
              <article
                key={plan.name}
                className={`${styles.planCard} ${plan.highlighted ? styles.planHighlighted : ""}`}
              >
                {plan.highlighted && (
                  <span className={styles.planBadge}>Current plan</span>
                )}

                <h2 className={styles.planName}>{plan.name}</h2>

                <div className={styles.planPriceRow}>
                  <span className={styles.planPrice}>{plan.price}</span>
                  {plan.period && (
                    <span className={styles.planPeriod}>/{plan.period}</span>
                  )}
                </div>

                <p className={styles.planDesc}>{plan.description}</p>

                <ul className={styles.featureList}>
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={
                    plan.highlighted ? styles.btnPrimary : styles.btnSecondary
                  }
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.faq}>
          <h2 className={styles.faqTitle}>Common questions</h2>
          <div className={styles.faqGrid}>
            <article className={styles.faqItem}>
              <h3>Is ScamGuard really free?</h3>
              <p>
                Yes. During early access, all core features are free once you
                create an account — no credit card required.
              </p>
            </article>
            <article className={styles.faqItem}>
              <h3>Do I need an OpenAI key?</h3>
              <p>
                No — analysis runs on our servers. You just paste a listing and
                get results.
              </p>
            </article>
            <article className={styles.faqItem}>
              <h3>Is this legal advice?</h3>
              <p>
                No. ScamGuard provides informational analysis to help you spot
                warning signs. Always verify independently before paying.
              </p>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}
