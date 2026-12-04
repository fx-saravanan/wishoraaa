"use client";

import dynamic from "next/dynamic";

/** Lazy-loads three.js so it never blocks first paint or server rendering. */
const GiftBox3D = dynamic(() => import("./GiftBox3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
      <span className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
    </div>
  ),
});
export default GiftBox3D;
