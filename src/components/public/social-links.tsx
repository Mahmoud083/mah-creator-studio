import type { SocialLink } from "@/lib/queries/public";

export function SocialLinks({ links }: { links: SocialLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((l, i) => {
        const text = l.handle ? `${l.platform} · ${l.handle}` : l.platform;
        return (
          <li key={`${l.platform}-${i}`}>
            {l.url ? (
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-border px-3 py-1 text-sm transition-colors hover:bg-accent/60"
              >
                {text}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
                {text}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
