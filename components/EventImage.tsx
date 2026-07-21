"use client";

import { useState } from "react";
import Image from "next/image";
import DefaultEventImage from "./DefaultEventImage";

export default function EventImage({
  src,
  alt,
  categorySlug,
  sizes,
  imgClassName = "",
}: {
  src: string | null;
  alt: string;
  categorySlug?: string | null;
  sizes: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <DefaultEventImage categorySlug={categorySlug} className="absolute inset-0" />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={imgClassName}
      unoptimized
      onError={() => setFailed(true)}
    />
  );
}
