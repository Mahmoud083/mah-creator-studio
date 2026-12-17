"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveSiteContent } from "@/lib/actions/site";
import type { About, Contact, Hero } from "@/lib/validators/site";

const areaClass =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function Section({
  section,
  title,
  description,
  viewHref,
  children,
}: {
  section: "hero" | "about" | "contact";
  title: string;
  description: string;
  viewHref: string;
  children: React.ReactNode;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveSiteContent(section, fd);
      if (result.error) setError(result.error);
      else setNotice("Saved.");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="text-sm text-muted-foreground">
              {notice}
            </p>
          )}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
            <Link href={viewHref} className="text-sm text-muted-foreground hover:text-foreground">
              View on the site
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function SiteForms({ hero, about, contact }: { hero: Hero; about: About; contact: Contact }) {
  return (
    <div className="space-y-6">
      <Section
        section="hero"
        title="Home page"
        description="The headline and introduction at the top of the home page."
        viewHref="/"
      >
        <div className="space-y-2">
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" name="headline" defaultValue={hero.headline} required maxLength={80} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subheadline">Introduction</Label>
          <textarea
            id="subheadline"
            name="subheadline"
            defaultValue={hero.subheadline}
            rows={3}
            maxLength={240}
            className={areaClass}
          />
        </div>
      </Section>

      <Section
        section="about"
        title="About page"
        description="Your personal introduction. Markdown is supported."
        viewHref="/about"
      >
        <div className="space-y-2">
          <Label htmlFor="about-title">Title</Label>
          <Input id="about-title" name="title" defaultValue={about.title} required maxLength={80} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="about-body">Text</Label>
          <textarea
            id="about-body"
            name="body"
            defaultValue={about.body}
            rows={14}
            maxLength={10000}
            className={areaClass}
          />
          <p className="text-xs text-muted-foreground">
            Use a blank line between paragraphs, **bold**, *italic*, - lists, ## headings and
            [links](https://example.com). Images are not shown.
          </p>
        </div>
      </Section>

      <Section
        section="contact"
        title="Contact page"
        description="Nothing is shown unless you fill it in. Social links come from each brand."
        viewHref="/contact"
      >
        <div className="space-y-2">
          <Label htmlFor="contact-intro">Introduction</Label>
          <textarea
            id="contact-intro"
            name="intro"
            defaultValue={contact.intro}
            rows={3}
            maxLength={500}
            className={areaClass}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Public email (optional)</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            defaultValue={contact.email}
            maxLength={254}
            placeholder="Leave empty to keep your email private"
          />
          <p className="text-xs text-muted-foreground">
            If you fill this in, it is shown to everyone and can be collected by spam bots. Consider
            a separate address for public use.
          </p>
        </div>
      </Section>
    </div>
  );
}
