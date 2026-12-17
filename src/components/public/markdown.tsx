import ReactMarkdown, { type Components } from "react-markdown";

// Markdown becomes React elements (never raw HTML), and unsafe link protocols such as javascript:
// are removed by react-markdown. Images are not rendered.
const components: Components = {
  h1: ({ children }) => <h2 className="mt-10 text-2xl font-semibold tracking-tight">{children}</h2>,
  h2: ({ children }) => <h2 className="mt-10 text-2xl font-semibold tracking-tight">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 text-xl font-semibold tracking-tight">{children}</h3>,
  p: ({ children }) => <p>{children}</p>,
  ul: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary/60 pl-4 text-muted-foreground">{children}</blockquote>
  ),
  hr: () => <hr className="border-border" />,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="underline underline-offset-4 hover:text-primary"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm">{children}</pre>
  ),
  img: () => null,
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-4 leading-7 text-foreground/90">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}
