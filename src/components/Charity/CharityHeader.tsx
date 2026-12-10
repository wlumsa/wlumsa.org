import Link from "next/link";

import styles from "./charity.module.css";

export default function CharityHeader({
  page,
  name,
}: {
  page: "resources" | "events";
  name?: string | null;
}) {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <p>{name || "WLU MSA Charity"}</p>
        <h1>{page === "resources" ? "Charity resources" : "Charity events"}</h1>
      </div>
      <nav className={styles.sectionNav} aria-label="Charity pages">
        <Link
          href="/charity"
          aria-current={page === "resources" ? "page" : undefined}
        >
          Resources
        </Link>
        <Link
          href="/charityweek"
          aria-current={page === "events" ? "page" : undefined}
        >
          Events
        </Link>
      </nav>
    </header>
  );
}
