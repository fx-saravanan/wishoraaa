import type { Metadata } from "next";
import ReportForm from "@/components/ReportForm";
import { notFound } from "next/navigation";
import { SLUG_RE } from "@/lib/validation";

export const metadata: Metadata = { title: "Report a greeting — WISHORAA", robots: { index: false } };

export default function ReportPage({ params }: { params: { slug: string } }) {
  if (!SLUG_RE.test(params.slug)) notFound();
  return (
    <section className="max-w-xl mx-auto px-6 py-14 flex flex-col gap-6">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">Report this greeting</h1>
      <p className="font-body-md text-body-md text-on-surface-variant">Tell us what’s wrong. We don’t share your report with the greeting’s creator.</p>
      <ReportForm slug={params.slug} />
    </section>
  );
}
