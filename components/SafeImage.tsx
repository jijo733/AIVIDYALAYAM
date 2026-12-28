"use client";

import { useState, type ReactNode } from "react";

/** <img> that disappears (or shows a fallback) if the file is missing - so a missing logo never breaks the page. */
export function SafeImage({
  src,
  alt,
  className,
  fallback = null,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback}</>;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
