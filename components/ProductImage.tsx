"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK = "/products/placeholder.svg";

type Props = { src: string; alt: string; sizes: string; className?: string };

export default function ProductImage({ src, alt, sizes, className }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <Image
      src={failedSrc === src ? FALLBACK : src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}