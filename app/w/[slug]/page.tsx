import { notFound } from "next/navigation";
import type { Metadata } from "next";
import RevealExperience from "@/components/RevealExperience";
import StatusScreen from "@/components/StatusScreen";
import LockedGift from "@/components/LockedGift";
import { getGreeting, isLocked } from "@/lib/greetings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const r = await getGreeting(params.slug);
    if (r.status === "ok") {
      const { sender, receiver } = r.greeting;
      const title = `${sender} sent ${receiver} a New Year surprise 🎁`;
      const description = isLocked(r.greeting)
        ? `${sender} has sealed a New Year surprise for ${receiver}. It opens when the countdown ends.`
        : `A personalised 3D New Year greeting from ${sender} to ${receiver}. Tap to open your surprise.`;
      const image = `/w/${params.slug}/opengraph-image`;
      return {
        title: `A New Year surprise for ${receiver} — WISHORAA`, description, robots: { index: false },
        openGraph: { title, description, type: "website", siteName: "WISHORAA", url: `/w/${params.slug}`, images: [{ url: image, width: 1200, height: 630, alt: title }] },
        twitter: { card: "summary_large_image", title, description, images: [image] },
      };
    }
  } catch { /* fall through to default */ }
  return { title: "WISHORAA", robots: { index: false } };
}

export default async function GreetingPage({ params }: { params: { slug: string } }) {
  const r = await getGreeting(params.slug);
  if (r.status === "missing") notFound();
  if (r.status === "deleted") {
    return <StatusScreen icon="delete" title="This greeting was deleted" text="The person who created it has removed it, so it can’t be opened any more." actions={[{ label: "Create Your Own Wish", href: "/create", primary: true }, { label: "Go Home", href: "/" }]} />;
  }
  const g = r.greeting;
  if (isLocked(g) && g.unlockAt) {
    // Only non-secret fields are passed to the browser while sealed; the message stays on the server.
    return <LockedGift slug={g.slug} sender={g.sender} receiver={g.receiver} template={g.template} unlockAt={g.unlockAt} />;
  }
  return <RevealExperience greeting={g} />;
}
