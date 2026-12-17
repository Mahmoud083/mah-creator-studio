import Link from "next/link";
import type { PublicBrand } from "@/lib/queries/public";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { MediaImage } from "./media-image";

export function BrandCard({ brand }: { brand: PublicBrand }) {
  const cover = publicMediaUrl(brand.cover_path);
  const logo = publicMediaUrl(brand.logo_path);

  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/20"
    >
      <div className="aspect-[3/1] w-full" style={{ backgroundColor: `${brand.accent_color}26` }}>
        {cover && <MediaImage src={cover} alt="" className="size-full object-cover" />}
      </div>
      <div className="flex items-start gap-4 p-5">
        {logo ? (
          <MediaImage
            src={logo}
            alt={`${brand.name} logo`}
            className="-mt-10 size-14 shrink-0 rounded-xl border-2 border-card bg-card object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="-mt-10 flex size-14 shrink-0 items-center justify-center rounded-xl border-2 border-card text-lg font-semibold text-white"
            style={{ backgroundColor: brand.accent_color }}
          >
            {brand.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0 space-y-1">
          <h3 className="font-semibold leading-tight group-hover:underline group-hover:underline-offset-4">
            {brand.name}
          </h3>
          {brand.username && <p className="text-xs text-muted-foreground">@{brand.username}</p>}
          {brand.description && (
            <p className="line-clamp-3 text-sm text-muted-foreground">{brand.description}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
