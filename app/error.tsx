"use client";

import StatusScreen from "@/components/StatusScreen";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <StatusScreen icon="error" title="Something went wrong" text="We couldn’t load this page. Please check your connection and try again." actions={[{ label: "Try again", onClick: reset, primary: true }, { label: "Go Home", href: "/" }]} />;
}
