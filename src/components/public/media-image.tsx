/* eslint-disable @next/next/no-img-element */

/** A plain image for public media. Kept in one place so the lint exception lives here only. */
export function MediaImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />;
}
