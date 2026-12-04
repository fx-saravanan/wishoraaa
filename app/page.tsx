import Link from "next/link";
import Icon from "@/components/Icon";
import HeroGift from "@/components/HeroGift";
import SafeImage from "@/components/SafeImage";
import { ASSETS } from "@/lib/assets";
import NewYearCountdown from "@/components/NewYearCountdown";
import { NEW_YEAR } from "@/lib/utils";

const FEATURED = [
  { id: "midnight-gala", tag: "Midnight Toast", name: "Champagne & Starlight", img: ASSETS.champagne, text: "A luminous nocturnal keepsake with floating gold embers and an intimate midnight countdown reveal." },
  { id: "golden-hour", tag: "Golden Hour", name: "Gilded Keepsake", img: ASSETS.envelope, text: "Inspired by bespoke letterpress stationery, paired with a 3D unfolding ribbon and warm glow." },
  { id: "starlight-minimal", tag: "Minimalist", name: "Celestial Horizon", img: ASSETS.celestial, text: "Quiet, expansive starlight typography with a gentle glow that frames your personal message." },
];
const STEPS = [
  { n: "01", icon: "edit_note", title: "Personalise", text: "Write your heartfelt New Year toast, add the recipient’s name, and select a nocturnal color palette that matches your sentiment." },
  { n: "02", icon: "deployed_code", title: "Choose 3D Magic", text: "Pair your message with an interactive golden gift box, fireworks, and optional music that matches your template." },
  { n: "03", icon: "send", title: "Share Link", text: "Generate a private, instant link formatted for WhatsApp, iMessage, or email—no app downloads required for your recipient." },
];

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <section className="relative w-full overflow-hidden py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col items-start gap-6 z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high/80 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">{NEW_YEAR} Midnight Edition</span>
            </div>
            <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-on-surface">
              Make Their New Year <span className="italic text-primary">Unforgettable.</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Craft bespoke digital New Year keepsakes that unfold with interactive 3D surprises, ambient starlight, and your personal toast—designed to feel as tactile and ceremonial as a midnight champagne pour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-8 py-4 font-label-lg text-label-lg hover:bg-primary hover:text-on-primary transition-all shadow-[0_0_28px_rgba(212,175,55,0.3)]">
                Create Your Wish <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
              <Link href="/templates" className="inline-flex items-center gap-2 rounded-full bg-surface-container-high text-on-surface px-8 py-4 font-label-lg text-label-lg hover:bg-surface-bright transition-all">
                <Icon name="auto_awesome" className="text-primary text-[18px]" /> Explore Designs
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 font-body-sm text-body-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5"><Icon name="verified" className="text-primary text-[18px]" /> Instant WhatsApp Link</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="view_in_ar" className="text-primary text-[18px]" /> Interactive 3D Keepsake</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="lock_clock" className="text-primary text-[18px]" /> Timed Midnight Reveal</span>
            </div>
          </div>
          <div className="lg:col-span-6"><HeroGift /></div>
        </div>
      </section>

      <section className="py-10 bg-surface-container-low" aria-label="New Year countdown">
        <div className="max-w-7xl mx-auto px-6 lg:px-12"><NewYearCountdown /></div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">01 / Curated Editions</div>
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">Featured Greeting Templates</h2>
            </div>
            <Link href="/templates" className="hidden sm:inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary whitespace-nowrap">View All Templates <Icon name="north_east" className="text-[18px]" /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {FEATURED.map((f) => (
              <article key={f.id} className="rounded-xl bg-surface-container overflow-hidden flex flex-col">
                <div className="relative h-44 overflow-hidden">
                  <SafeImage src={f.img} sizes="(max-width:768px) 100vw, 400px" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-container-lowest/80 backdrop-blur-md font-label-sm text-label-sm uppercase text-primary-fixed">{f.tag}</span>
                </div>
                <div className="p-6 flex flex-col gap-2 flex-1">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">{f.name}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{f.text}</p>
                  <Link href={`/create?template=${f.id}`} className="mt-auto pt-3 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary">Use This Design <Icon name="arrow_forward" className="text-[18px]" /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">New in Wishoraa</div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-10">More ways to make it unforgettable.</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {[
              { icon: "lock_clock", t: "Seal it until midnight", d: "Schedule the reveal for New Year’s midnight or any date. Recipients see a live countdown while the message stays hidden." },
              { icon: "visibility", t: "Know when it’s opened", d: "See how many times your greeting was opened, right from your share page." },
              { icon: "reply", t: "Send a wish back", d: "Recipients can reply with their own greeting in one tap, with names already filled in." },
              { icon: "collections_bookmark", t: "My Wishes", d: "Every greeting you create is listed on your device, ready to copy, share or delete." },
            ].map((f) => (
              <div key={f.t} className="rounded-xl bg-surface-container p-6 flex flex-col gap-3">
                <span className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center"><Icon name={f.icon} className="text-primary text-[20px]" /></span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">{f.t}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">02 / The Ceremony</div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-10">Three steps to a lasting impression.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-xl bg-surface-container p-8 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-headline-md text-headline-md text-primary">{s.n}</span>
                  <span className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center"><Icon name={s.icon} className="text-primary text-[20px]" /></span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">{s.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-6">
            <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">03 / Craft &amp; Care</div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">Designed for every screen, respectful of every preference.</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">Every WISHORAA keepsake is engineered to open effortlessly from a WhatsApp chat while honoring system-level reduced-motion settings.</p>
            {[
              { icon: "smartphone", t: "WhatsApp-Ready Mobile Experience", d: "Fast loading over mobile networks, with a 3D scene tuned for thumb-friendly portrait viewing." },
              { icon: "accessibility_new", t: "Reduced-Motion Accessibility", d: "Recipients with reduced-motion enabled get a calm, minimal unboxing—no spinning, no fireworks." },
            ].map((f) => (
              <div key={f.t} className="flex gap-4 rounded-xl bg-surface-container p-5">
                <span className="w-10 h-10 shrink-0 rounded-lg bg-surface-container-high flex items-center justify-center"><Icon name={f.icon} className="text-primary text-[20px]" /></span>
                <div><div className="font-title-md text-title-md text-on-surface">{f.t}</div><p className="font-body-sm text-body-sm text-on-surface-variant">{f.d}</p></div>
              </div>
            ))}
          </div>
          <div className="relative rounded-xl overflow-hidden aspect-[4/3]">
            <SafeImage src={ASSETS.phone} alt="A phone showing a New Year greeting on a midnight navy velvet cloth" sizes="(max-width:1024px) 100vw, 600px" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div><div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">Instant Delivery</div><div className="font-headline-sm text-headline-sm text-on-surface">Ready to share in under 2 minutes</div></div>
              <Link href="/create" aria-label="Create your wish" className="w-12 h-12 shrink-0 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center"><Icon name="arrow_forward" /></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
