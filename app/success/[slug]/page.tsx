import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ShareActions from "@/components/ShareActions";
import StatusScreen from "@/components/StatusScreen";
import Icon from "@/components/Icon";
import { getGreeting } from "@/lib/greetings";
import { getTemplate } from "@/lib/templates";
import { getTrack } from "@/lib/music";
import { siteUrl } from "@/lib/site";
import { NEW_YEAR } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your wish is ready — WISHORAA", robots: { index: false } };

export default async function SuccessPage({ params }: { params: { slug: string } }) {
  const r = await getGreeting(params.slug);
  if (r.status === "missing") notFound();
  if (r.status === "deleted") return <StatusScreen icon="delete" title="This greeting was deleted" text="It has been permanently removed." actions={[{ label: "Create a New Wish", href: "/create", primary: true }]} />;
  const g = r.greeting;
  const track = g.musicEnabled ? getTrack(g.musicTrackId) : null;
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-[28rem] glow-gold pointer-events-none" />
      <div className="relative max-w-2xl mx-auto px-6 py-14 lg:py-20 flex flex-col items-start gap-6">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high/80 font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed"><Icon name="auto_awesome" className="text-[16px]" /> Celebration Live • NYE {NEW_YEAR - 1}</span>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-display-lg md:text-display-lg text-on-surface">Your Wish is Ready to Share!</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Your personalised 3D New Year greeting for <span className="text-primary">{g.receiver}</span> from <span className="text-primary">{g.sender}</span> {g.unlockAt && Date.parse(g.unlockAt) > Date.now() ? "is sealed and ready to send. Whoever opens the link sees a countdown until it unlocks." : "is live. Anyone with the link can view it."}
        </p>
        <ShareActions slug={g.slug} sender={g.sender} receiver={g.receiver} theme={getTemplate(g.template).name} shareUrl={`${siteUrl()}/w/${g.slug}`} music={track ? track.name : "Silent greeting"} unlockAt={g.unlockAt} views={g.views} />
      </div>
    </section>
  );
}
