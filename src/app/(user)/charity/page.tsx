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
  getCurrentTimestamp,
  getUpcomingCharityEvents,
  getMedia,
  getMediaURL,
  safeExternalURL,
} from "@/components/Charity/charity-utils";
import CharityHeader from "@/components/Charity/CharityHeader";
import styles from "@/components/Charity/charity.module.css";

const description =
  "Find WLU MSA Charity events, donation links, volunteer opportunities, and ways to contact the team.";

export const metadata: Metadata = {
  title: "Charity Resources | WLU MSA",
  description,
  alternates: { canonical: "/charity" },
  openGraph: {
    title: "WLU MSA Charity Resources",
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

  const [nextEvent] = getUpcomingCharityEvents(
    campaigns,
    getCurrentTimestamp()
  );

  return (
    <div className={styles.hubPage}>
      <div className={styles.resourceShell}>
        <CharityHeader page="resources" name={hub?.eyebrow} />

        <nav className={styles.resourceLinks} aria-label="Charity resources">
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

        {hub ? (
          <section className={styles.about} aria-labelledby="about-charity">
            {heroMedia && heroURL ? (
              <Image
                src={heroURL}
                alt={heroMedia.alt}
                width={96}
                height={96}
                className={styles.resourcePhoto}
              />
            ) : null}
            <div>
              <h2 id="about-charity">{hub.title}</h2>
              <p>{hub.introduction}</p>
              {hub.volunteerText || hub.collaborationText ? (
                <div>
                  <h3>{hub.volunteerHeading || "Get involved"}</h3>
                  {hub.volunteerText ? <p>{hub.volunteerText}</p> : null}
                  {hub.collaborationText ? (
                    <p>{hub.collaborationText}</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
