import Link from "next/link";
import NavBarWithAuth from "../components/NavBar/NavBarWithAuth";
import styles from "./page.module.css";

const FEATURES = [
  {
    icon: "🤖",
    title: "AI Text Analysis",
    description:
      "Detects urgency tactics, wire-transfer requests, fake landlords, and copy-paste scam patterns in listing descriptions.",
  },
  {
    icon: "📸",
    title: "Photo & EXIF Checks",
    description:
      "Upload listing photos to verify metadata, spot stock images, and flag pictures that don't match the property.",
  },
  {
    icon: "💰",
    title: "Market Price Comparison",
    description:
      "Compares the listed rent against local averages to catch suspiciously low prices — a classic scam signal.",
  },
  {
    icon: "🚩",
    title: "Red Flag Highlighting",
    description:
      "Every warning is mapped back to the exact phrase or photo that triggered it, so you know what to investigate.",
  },
  {
    icon: "📊",
    title: "Risk Score",
    description:
      "Get a clear 0–100 scam score with low, medium, or high risk labels to help you decide fast.",
  },
  {
    icon: "✅",
    title: "Actionable Next Steps",
    description:
      "Receive tailored recommendations — what to ask the landlord, what to verify, and when to walk away.",
  },
];

const STEPS = [
  {
    title: "Paste the listing",
    description:
      "Copy the full rental ad — title, description, price, and contact details — into the analyzer.",
  },
  {
    title: "Add photos",
    description:
      "Optionally upload property images. Our AI cross-references them with the text and checks EXIF data.",
  },
  {
    title: "Review your report",
    description:
      "Get an instant scam score, highlighted red flags, and recommended actions before you send a deposit.",
  },
];

export default function HomePage() {
  return (
    <>
      <div className="grain" />
      <NavBarWithAuth />

      <main className={styles.page}>
        <section className={`${styles.hero} fade-in`}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              AI-Powered Protection
            </span>

            <h1 className={styles.heroTitle}>
              Spot rental scams{" "}
              <span className={styles.heroTitleAccent}>before you pay</span>
            </h1>

            <p className={styles.heroSubtitle}>
              Paste any rental listing and let ScamGuard analyze the text, photos,
              and pricing for fraud signals — in seconds, not hours of research.
            </p>

            <div className={styles.heroActions}>
              <Link href="/Product" className={styles.btnPrimary}>
                Analyze a Listing →
              </Link>
              <a href="#how-it-works" className={styles.btnSecondary}>
                See How It Works
              </a>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>6+</span>
                <span className={styles.statLabel}>Scam signals checked</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>&lt;30s</span>
                <span className={styles.statLabel}>Average analysis time</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>Free</span>
                <span className={styles.statLabel}>Free tier available</span>
              </div>
            </div>
          </div>

          <div className={styles.previewCard}>
            <div className={styles.previewGlow} />
            <div className={styles.previewHeader}>
              <span className={styles.previewTitle}>Sample Analysis</span>
              <span className={styles.riskBadge}>High Risk</span>
            </div>

            <div className={styles.scoreRow}>
              <div className={styles.scoreMeter}>
                <div className={styles.scoreFill} />
              </div>
              <span className={styles.scoreNum}>78/100</span>
            </div>

            <p className={styles.previewLabel}>Red Flags Detected</p>
            <div className={styles.previewFlags}>
              <div className={styles.previewFlag}>
                <div className={styles.previewFlagType}>🚩 Wire transfer requested</div>
                <div className={styles.previewFlagMatch}>
                  &ldquo;Send deposit via Western Union before viewing&rdquo;
                </div>
              </div>
              <div className={styles.previewFlag}>
                <div className={styles.previewFlagType}>🚩 Price below market</div>
                <div className={styles.previewFlagMatch}>
                  &ldquo;€650/mo for 2BR in city center — 40% under average&rdquo;
                </div>
              </div>
              <div className={styles.previewFlag}>
                <div className={styles.previewFlagType}>🚩 Urgency pressure</div>
                <div className={styles.previewFlagMatch}>
                  &ldquo;Must pay today or I have other tenants waiting&rdquo;
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className={styles.section}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>What we check</p>
            <h2 className={styles.sectionTitle}>Every angle of a rental scam</h2>
            <p className={styles.sectionSubtitle}>
              ScamGuard combines AI language analysis, photo verification, and
              market data to catch fraud that&apos;s easy to miss on your own.
            </p>
          </div>

          <div className={styles.featuresGrid}>
            {FEATURES.map((feature) => (
              <article key={feature.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>{feature.icon}</div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className={styles.section}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>How it works</p>
            <h2 className={styles.sectionTitle}>Three steps to peace of mind</h2>
            <p className={styles.sectionSubtitle}>
              Sign in, paste your listing, and get your report instantly.
            </p>
          </div>

          <div className={styles.steps}>
            {STEPS.map((step, i) => (
              <article key={step.title} className={styles.step}>
                <div className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.ctaBanner}>
          <div className={styles.ctaInner}>
            <h2 className={styles.ctaTitle}>Don&apos;t send money blind</h2>
            <p className={styles.ctaSubtitle}>
              Rental scams cost victims thousands every year. Check any listing
              before you wire a deposit or share personal documents.
            </p>
            <Link href="/Product" className={styles.btnPrimary}>
              Start Free Analysis →
            </Link>
          </div>
        </section>

        <footer className={styles.footer}>
          <span className={styles.footerBrand}>ScamGuard</span>
          <span className={styles.footerNote}>
            AI rental scam detector · For informational use only
          </span>
        </footer>
      </main>
    </>
  );
}
