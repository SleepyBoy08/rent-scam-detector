import Link from "next/link";
import NavBarWithAuth from "../components/NavBar/NavBarWithAuth";
import styles from "./page.module.css";

const USECASES = [
  {
    icon: "🎓",
    title: "International students",
    scenario: "Renting from abroad before arrival",
    description:
      "You found a flat online but can't visit in person. Scammers target students who need housing fast and will pay deposits remotely.",
    signals: [
      "Landlord refuses video call or in-person viewing",
      "Asks for full deposit before lease signing",
      "Listing price well below campus-area averages",
    ],
  },
  {
    icon: "🏙️",
    title: "City movers",
    scenario: "Relocating for a new job",
    description:
      "Tight timelines make it tempting to skip due diligence. Fraudsters know you're desperate to secure something before your start date.",
    signals: [
      "Copy-pasted description across multiple listings",
      "Contact only via WhatsApp or email, no phone",
      "Professional photos that don't match the address",
    ],
  },
  {
    icon: "📱",
    title: "Marketplace hunters",
    scenario: "Facebook, Craigslist & classified ads",
    description:
      "Informal platforms have less verification than major rental sites. ScamGuard helps you vet listings that slip through platform moderation.",
    signals: [
      "Account created recently with few posts",
      "Wire transfer or crypto payment requested",
      "Landlord claims to be out of country",
    ],
  },
  {
    icon: "🔑",
    title: "Sublet & roommate ads",
    scenario: "Taking over someone else's lease",
    description:
      "Sublet scams often involve fake tenants who don't actually live at the property. Verify the listing before sending holding fees.",
    signals: [
      "Original tenant can't provide lease documentation",
      "Rent significantly under market for the area",
      "Pressure to decide before meeting roommates",
    ],
  },
  {
    icon: "👨‍👩‍👧",
    title: "Parents helping out",
    scenario: "Paying deposit on a child's behalf",
    description:
      "Parents often wire money quickly to help their kids secure housing. ScamGuard gives you an independent check before transferring funds.",
    signals: [
      "Listing sent via link, not a verified platform",
      "Urgent deadline to pay today",
      "No verifiable property management company",
    ],
  },
  {
    icon: "✈️",
    title: "Short-term & furnished lets",
    scenario: "Airbnb-style or monthly rentals",
    description:
      "Fraudulent short-term listings use stolen photos and fake reviews. Cross-check photos and pricing against local short-term market rates.",
    signals: [
      "Photos with inconsistent lighting or furniture",
      "EXIF data missing or from a different location",
      "Weekly rate that converts to unusually cheap monthly rent",
    ],
  },
];

export default function UsecasesPage() {
  return (
    <>
      <div className="grain" />
      <NavBarWithAuth />

      <main className={styles.page}>
        <section className={`${styles.hero} fade-in`}>
          <p className={styles.eyebrow}>Real-world scenarios</p>
          <h1 className={styles.heroTitle}>
            Who uses <span className={styles.heroTitleAccent}>ScamGuard</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Rental scams look different depending on your situation. Here are
            the most common cases where a quick AI check saves people from losing
            their deposit.
          </p>
        </section>

        <section className={styles.section}>
          <div className={styles.usecaseGrid}>
            {USECASES.map((usecase) => (
              <article key={usecase.title} className={styles.usecaseCard}>
                <div className={styles.usecaseHeader}>
                  <span className={styles.usecaseIcon}>{usecase.icon}</span>
                  <div>
                    <h2 className={styles.usecaseTitle}>{usecase.title}</h2>
                    <p className={styles.usecaseScenario}>{usecase.scenario}</p>
                  </div>
                </div>

                <p className={styles.usecaseDesc}>{usecase.description}</p>

                <p className={styles.signalsLabel}>Common red flags</p>
                <ul className={styles.signalsList}>
                  {usecase.signals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.ctaBanner}>
          <div className={styles.ctaInner}>
            <h2 className={styles.ctaTitle}>Sound familiar?</h2>
            <p className={styles.ctaSubtitle}>
              Paste the listing you&apos;re unsure about and get a full scam
              analysis in under 30 seconds.
            </p>
            <Link href="/Product" className={styles.btnPrimary}>
              Check a Listing →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
