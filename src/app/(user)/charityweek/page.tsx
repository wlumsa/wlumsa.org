import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin } from "lucide-react";

import {
  fetchCharityCampaigns,
  fetchCharityHubData,
} from "@/Utils/datafetcher";
import {
  CHARITY_INSTAGRAM,
  getCurrentTimestamp,
  getUpcomingCharityEvents,
  safeExternalURL,
} from "@/components/Charity/charity-utils";
import CharityHeader from "@/components/Charity/CharityHeader";
import styles from "@/components/Charity/charity.module.css";

const description =
  "Find upcoming WLU MSA charity events, registration links, and past Charity Week and Auction Night highlights.";

export const metadata: Metadata = {
  title: "Charity Events | WLU MSA",
  description,
  alternates: { canonical: "/charityweek" },
  openGraph: {
    title: "WLU MSA Charity Events",
    description,
    url: "/charityweek",
    type: "website",
  },
};

const photos = [
  {
    title: "Auction Night",
    src: "https://mrucujpvbprmpznsgmfr.supabase.co/storage/v1/object/public/msa_public/Photos/auctionnight.png",
    alt: "Students at a past WLU MSA Charity Week auction night",
  },
  {
    title: "Charity Week booth",
    src: "https://mrucujpvbprmpznsgmfr.supabase.co/storage/v1/object/public/msa_public/Photos/bakesale.png",
    alt: "A bake sale table at a past WLU MSA Charity Week",
  },
];

const eventDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto",
  month: "short",
  year: "numeric",
});
const eventDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto",
  day: "numeric",
});
const eventTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

export default async function CharityEventsPage() {
  const [campaigns, hub] = await Promise.all([
    fetchCharityCampaigns().catch(() => null),
    fetchCharityHubData().catch(() => null),
  ]);
  const instagramURL = safeExternalURL(hub?.instagramURL) || CHARITY_INSTAGRAM;
  const now = getCurrentTimestamp();
  const schedule = getUpcomingCharityEvents(campaigns || [], now);
  const campaignRecords = (campaigns || []).filter(
    (campaign) =>
      (campaign.campaignType === "charity-week" && campaign.year) ||
      campaign.phase === "completed"
  );

  return (
    <div className={styles.hubPage}>
      <div className={styles.eventsShell}>
        <CharityHeader page="events" name={hub?.eyebrow} />

        <section
          className={`${styles.eventsSection} ${styles.agenda}`}
          id="events"
          aria-labelledby="upcoming-title"
        >
          <h2 id="upcoming-title">Upcoming events</h2>
          {schedule.length ? (
            <ul className={styles.schedule}>
              {schedule.map(({ event, time, campaignTitle }) => {
                const registrationURL = safeExternalURL(event.link);
                return (
                  <li key={event.id}>
                    <time dateTime={event.date}>
                      <span>{eventDate.format(time)}</span>
                      <strong>{eventDay.format(time)}</strong>
                      <span>{eventTime.format(time)}</span>
                    </time>
                    <div>
                      <p className={styles.label}>{campaignTitle}</p>
                      <h3>{event.name}</h3>
                      {event.description ? <p>{event.description}</p> : null}
                      {event.location ? (
                        <p className={styles.location}>
                          <MapPin aria-hidden="true" />
                          {event.location}
                        </p>
                      ) : null}
                    </div>
                    {registrationURL ? (
                      <a
                        href={registrationURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={"Register for " + event.name}
                      >
                        Register <ExternalLink aria-hidden="true" />
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={styles.emptySchedule}>
              <p>
                {campaigns
                  ? "No events scheduled."
                  : "The event schedule is temporarily unavailable."}
              </p>
              <a href={instagramURL} target="_blank" rel="noopener noreferrer">
                Updates on Instagram <ExternalLink aria-hidden="true" />
              </a>
            </div>
          )}
        </section>

        <section
          className={styles.eventsSection}
          aria-labelledby="highlights-title"
        >
          <h2 id="highlights-title">Past events</h2>
          <div className={styles.photoGrid}>
            {photos.map((photo) => (
              <figure key={photo.title}>
                <div>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 460px) 45vw, 360px"
                  />
                </div>
                <figcaption>{photo.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {campaignRecords.length ? (
          <section
            className={styles.eventsSection}
            aria-labelledby="campaigns-title"
          >
            <h2 id="campaigns-title">Campaigns and results</h2>
            <ul className={styles.records}>
              {campaignRecords.map((campaign) => (
                <li key={campaign.id}>
                  <h3>{campaign.title}</h3>
                  <p>
                    {(campaign.phase === "completed" &&
                      campaign.resultsSummary) ||
                      campaign.summary}
                  </p>
                  {campaign.campaignType === "charity-week" && campaign.year ? (
                    <Link href={"/charityweek/" + campaign.year}>
                      {campaign.phase === "completed"
                        ? "View recap"
                        : "View campaign details"}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
