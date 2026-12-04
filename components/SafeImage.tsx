"use client";

import Image from "next/image";
import { useState } from "react";

/** Optimised remote image (next/image) that disappears gracefully if it fails, revealing the gradient behind it. */
export default function SafeImage({ src, alt = "", sizes, className = "", priority = false }: { src: string; alt?: string; sizes: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
