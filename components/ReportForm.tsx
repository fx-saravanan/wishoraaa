"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { LIMITS, REPORT_REASONS } from "@/lib/validation";

export default function ReportForm({ slug }: { slug: string }) {
  const [reason, setReason] = useState<string>("");
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit() {
    if (state === "busy") return;
    if (!reason) { setError("Please choose a reason."); return; }
    setError(""); setState("busy");
    try {
      const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, reason, details }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "We couldn’t send your report. Please try again.");
      setState("done");
    } catch (e) {
      setError(e instanceof TypeError ? "We couldn’t reach Wishoraa. Check your connection and try again." : e instanceof Error ? e.message : "Something went wrong.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-xl bg-surface-container p-8 flex flex-col gap-4" role="status">
        <Icon name="check_circle" className="text-primary text-[36px]" />
        <h2 className="font-headline-sm text-headline-sm text-on-surface">Thank you — report received</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">We review reports manually and remove greetings that break our rules.</p>
        <Link href="/" className="text-primary font-label-lg text-label-lg">Back to Wishoraa</Link>
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-surface-container p-6 md:p-8 flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="font-label-lg text-label-lg text-on-surface mb-2">Reason</legend>
        {REPORT_REASONS.map((r) => (
          <label key={r} className="flex items-center gap-3 rounded-lg bg-surface-container-low px-4 py-3 cursor-pointer font-body-md text-body-md text-on-surface">
            <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-[#f2ca50]" /> {r}
          </label>
        ))}
      </fieldset>
      <label className="flex flex-col gap-2 font-label-lg text-label-lg text-on-surface">
        Details (optional)
        <textarea value={details} maxLength={LIMITS.reportDetails} onChange={(e) => setDetails(e.target.value)} className="min-h-[100px] rounded-lg bg-surface-container-high px-4 py-3 font-body-md text-body-md text-on-surface border border-transparent focus:border-primary focus:outline-none" />
      </label>
      {error && <p className="font-body-sm text-body-sm text-error" role="alert">{error}</p>}
      <button type="button" onClick={submit} disabled={state === "busy"} className="self-start rounded-full bg-primary-container text-on-primary-container px-8 py-3 font-label-lg text-label-lg disabled:opacity-60">{state === "busy" ? "Sending…" : "Send report"}</button>
    </div>
  );
}
