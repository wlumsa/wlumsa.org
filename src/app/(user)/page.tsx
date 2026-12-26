import { Suspense } from "react";
import News from "@/components/UI/News";
import Hero from "@/components/UI/Hero";
import PrayerSection from "@/components/UI/PrayerSection";
import MemberSignup from "@/components/UI/MemberSignup";

// Data fetching functions
import {
  fetchInstagramPosts,
  getJummahTimings,
  getPrayerRooms,
  getPrayerTimings,
  getMedia,
  fetchSocialData,
  getWeeklyPrayerTimetable,
} from "@/Utils/datafetcher";
import { CheckCircle } from "lucide-react";
/*
 * Revalidate every 24 hours so prayer timings (and other data) stay fresh after cron updates.
 * https://nextjs.org/docs/app/building-your-application/data-fetching/fetching-caching-and-revalidating
 */
export const revalidate = 86400; // 24 hours

async function HomeHero() {
  const [mediaDocs, socialLinks] = await Promise.all([
    getMedia("hero"),
    fetchSocialData(),
  ]);
  return <Hero mediaDocs={mediaDocs} socialLinks={socialLinks} />;
}

async function HomeUpdates() {
  const [
    prayerRoomsData,
    jummahInfo,
    timingsData,
    weeklyTimetable,
    instagramPosts,
  ] = await Promise.all([
    getPrayerRooms(),
    getJummahTimings(),
    getPrayerTimings(),
    getWeeklyPrayerTimetable(),
    fetchInstagramPosts(),
  ]);

  return (
    <>
      <PrayerSection
        prayerRoomsData={prayerRoomsData}
        jummahInfo={jummahInfo}
        timingsData={timingsData}
        weeklyTimetable={weeklyTimetable}
      />
      <News instagramPosts={instagramPosts} />
    </>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-base-100">
      <HomeHero />
      <Suspense fallback={null}>
        <HomeUpdates />
        {/* Signup */}
        <div className="flex w-full items-center justify-center py-8 sm:py-12">
          <div className="max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className="pb-4 text-center text-3xl font-bold text-primary">
                Join Our Community!
              </h2>
              <p className="mx-auto mb-4 max-w-2xl text-base leading-relaxed text-base-content/80 sm:text-lg lg:text-xl">
                Stay connected with the latest MSA events, prayer times, and
                exclusive resources. Plus, get your free MSA Resource Guide!
              </p>

              {/* Social Proof */}
              <div className="inline-flex items-center gap-2 text-sm text-base-content/70">
                <CheckCircle
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary/70"
                />
                <span>Trusted by 200+ WLU students</span>
              </div>
            </div>
            <MemberSignup />
          </div>
        </div>
      </Suspense>
    </div>
  );
}
