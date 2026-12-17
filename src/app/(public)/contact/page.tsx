import type { Metadata } from "next";
import { connection } from "next/server";
import { SocialLinks } from "@/components/public/social-links";
import { getBrands, getSiteSettings, getSocialLinks } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  await connection();
  const db = createPublicClient();
  const [{ contact }, brandsRes, socialRes] = await Promise.all([
    getSiteSettings(db),
    getBrands(db),
    getSocialLinks(db),
  ]);

  const groups = brandsRes.brands
    .map((b) => ({ brand: b, links: socialRes.links.filter((l) => l.brand_id === b.id) }))
    .filter((g) => g.links.length > 0);
  const empty = !contact.intro && !contact.email && groups.length === 0;

  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="text-4xl font-semibold tracking-tight">Contact</h1>

      {empty && (
        <p className="text-muted-foreground">Contact details haven&apos;t been added yet.</p>
      )}

      {contact.intro && <p className="whitespace-pre-line text-muted-foreground">{contact.intro}</p>}

      {contact.email && (
        <p>
          <a
            href={`mailto:${contact.email}`}
            className="underline underline-offset-4 hover:text-primary"
          >
            {contact.email}
          </a>
        </p>
      )}

      {groups.length > 0 && (
        <section aria-labelledby="social-heading" className="space-y-5">
          <h2 id="social-heading" className="text-lg font-semibold">
            Find me online
          </h2>
          {groups.map(({ brand, links }) => (
            <div key={brand.id} className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">{brand.name}</h3>
              <SocialLinks links={links} />
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
