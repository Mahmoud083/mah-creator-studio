import {
  aboutSchema,
  contactSchema,
  heroSchema,
  type About,
  type Contact,
  type Hero,
} from "@/lib/validators/site";

export const DEFAULT_HERO: Hero = {
  headline: "Mah Creator Studio",
  subheadline: "Self-improvement, art, 3D and gaming content, all in one place.",
};
export const DEFAULT_ABOUT: About = { title: "About", body: "" };
export const DEFAULT_CONTACT: Contact = { intro: "", email: "" };

/** Turns raw site_settings rows into typed content, falling back to defaults if a row is missing or malformed. */
export function parseSiteSettings(rows: { key: string; value: unknown }[]) {
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const hero = heroSchema.safeParse(byKey.get("hero"));
  const about = aboutSchema.safeParse(byKey.get("about"));
  const contact = contactSchema.safeParse(byKey.get("contact"));
  return {
    hero: hero.success ? hero.data : DEFAULT_HERO,
    about: about.success ? about.data : DEFAULT_ABOUT,
    contact: contact.success ? contact.data : DEFAULT_CONTACT,
  };
}
