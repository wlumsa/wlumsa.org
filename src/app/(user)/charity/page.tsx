import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  HandHeart,
  HeartHandshake,
  Camera,
  Mail,
} from "lucide-react";

import {
  fetchCharityCampaigns,
  fetchCharityHubData,
} from "@/Utils/datafetcher";
import {
  CHARITY_INSTAGRAM,
  formatCharityDateTime,
  formatMoney,
  getCurrentTimestamp,
  getUpcomingCharityEvents,
  getMedia,
  getMediaURL,
  safeExternalURL,
} from "@/components/Charity/charity-utils";
import CharityHeader from "@/components/Charity/CharityHeader";
import styles from "@/components/Charity/charity.module.css";

const description =
  "Meet the WLU MSA charity team, explore student-led fundraising campaigns, and find ways to take part.";

export const metadata: Metadata = {
  title: "Charity | WLU MSA",
  description,
  alternates: { canonical: "/charity" },
  openGraph: {
    title: "WLU MSA Charity",
    description,
    url: "/charity",
    type: "website",
  },
};

export default async function CharityPage() {
  const [hub, campaigns] = await Promise.all([
    fetchCharityHubData().catch(() => null),
    fetchCharityCampaigns().catch(() => []),
  ]);
  const heroMedia = getMedia(hub?.heroImage);
  const heroURL = getMediaURL(heroMedia);
  const instagramURL = safeExternalURL(hub?.instagramURL) || CHARITY_INSTAGRAM;
  const volunteerURL = safeExternalURL(hub?.volunteerURL);
  const contactURL = hub?.contactEmail
    ? "mailto:" + hub.contactEmail
    : "/contact";

  const featured =
    campaigns.find((campaign) => campaign.phase === "active") ||
    campaigns.find((campaign) => campaign.phase === "completed");
  const [nextEvent] = getUpcomingCharityEvents(
    campaigns,
    getCurrentTimestamp()
  );

  return (
    <div className={styles.hubPage}>
      <div className={styles.pageShell}>
        <CharityHeader page="overview" name={hub?.eyebrow} />

        <section className={styles.mission} aria-labelledby="mission-title">
          <h2 id="mission-title">{hub?.title || "Charity at Laurier"}</h2>
          <p>
            {hub?.introduction ||
              "Our students bring the Laurier community together through bake sales, Auction Night and Charity Week to raise funds for people in need."}
          </p>
          <Image
            src={
              heroURL ||
              "https://mrucujpvbprmpznsgmfr.supabase.co/storage/v1/object/public/msa_public/Photos/bakesale.png"
            }
            alt={
              heroURL
                ? heroMedia?.alt || ""
                : "A bake sale table at WLU MSA Charity Week"
            }
            width={960}
            height={450}
            sizes="(max-width: 43rem) calc(100vw - 2rem), 41rem"
            className={styles.missionPhoto}
          />
        </section>

        {featured ? (
          <section className={styles.campaign} aria-labelledby="campaign-title">
            <p>
              {featured.phase === "active"
                ? "Current campaign"
                : "Past campaign"}
            </p>
            <h2 id="campaign-title">{featured.title}</h2>
            <p>{featured.summary}</p>
            {featured.fundraising.amountState === "verified" &&
            typeof featured.fundraising.amountRaised === "number" ? (
              <strong>
                {formatMoney(
                  featured.fundraising.amountRaised,
                  featured.fundraising.currency
                )}{" "}
                raised
              </strong>
            ) : null}
            {featured.campaignType === "charity-week" && featured.year ? (
              <Link href={"/charityweek/" + featured.year}>
                {featured.phase === "completed"
                  ? "Read the campaign recap"
                  : "Explore the campaign"}{" "}
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : null}
          </section>
        ) : null}

        <section className={styles.mission} aria-labelledby="get-involved">
          <h2 id="get-involved">{hub?.volunteerHeading || "Get involved"}</h2>
          {hub?.volunteerText ? <p>{hub.volunteerText}</p> : null}
          {hub?.collaborationText ? <p>{hub.collaborationText}</p> : null}
          <nav className={styles.resourceLinks} aria-labelledby="get-involved">
            <Link href="/charityweek#events" className={styles.eventLink}>
              <CalendarDays aria-hidden="true" />
              <span>
                <strong>
                  {nextEvent ? nextEvent.event.name : "Charity events"}
                </strong>
                <small>
                  {nextEvent ? (
                    <>
                      Next event ·{" "}
                      <time dateTime={nextEvent.event.date}>
                        {formatCharityDateTime(nextEvent.event.date)}
                      </time>
                    </>
                  ) : (
                    "Charity Week, Auction Night and more"
                  )}
                </small>
              </span>
              <ArrowRight aria-hidden="true" />
            </Link>
            {campaigns.map((campaign) => {
              const donationURL = safeExternalURL(
                campaign.fundraising.donationURL
              );
              if (campaign.phase !== "active" || !donationURL) return null;
              return (
                <a
                  key={campaign.id}
                  href={donationURL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HandHeart aria-hidden="true" />
                  <span>
                    <strong>Donate to {campaign.title}</strong>
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              );
            })}
            {volunteerURL ? (
              <a href={volunteerURL} target="_blank" rel="noopener noreferrer">
                <HeartHandshake aria-hidden="true" />
                <span>
                  <strong>Apply to volunteer</strong>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ) : null}
            <a href={contactURL}>
              <Mail aria-hidden="true" />
              <span>
                <strong>Contact the team</strong>
                <small>
                  {volunteerURL
                    ? "Questions and collaborations"
                    : "Volunteering, questions and collaborations"}
                </small>
              </span>
              <ArrowRight aria-hidden="true" />
            </a>
            <a href={instagramURL} target="_blank" rel="noopener noreferrer">
              <Camera aria-hidden="true" />
              <span>
                <strong>Instagram</strong>
                <small>Updates from the charity team</small>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </nav>
        </section>
      </div>
    </div>
  );
}
