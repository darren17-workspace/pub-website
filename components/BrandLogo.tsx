"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  name: string;
  sizes: string;
  mono?: boolean;
  padding?: string;
  className?: string;
};

// The parent must be `relative` and have a size.
export default function BrandLogo({
  src,
  name,
  sizes,
  mono = false,
  padding = "p-6",
  className = "",
}: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Logo file missing: show the brand name instead of a broken image
  if (failedSrc === src) {
    return (
      <span className="absolute inset-0 flex items-center justify-center px-4 text-center font-serif text-2xl font-bold text-gold">
        {name}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} logo`}
      fill
      sizes={sizes}
      onError={() => setFailedSrc(src)}
      className={`object-contain ${padding} ${mono ? "brightness-0 invert" : ""} ${className}`}
    />
  );
}