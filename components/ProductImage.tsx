"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK = "/products/placeholder.svg";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

export default function ProductImage({ src, alt, sizes, className, priority }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Empty address, or one that already failed to load: show the placeholder
  const useFallback = !src || failedSrc === src;

  return (
    <Image
      src={useFallback ? FALLBACK : src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}