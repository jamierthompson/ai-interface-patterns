import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { patterns, patternsBySection } from "@/content/patterns";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <div className="flex flex-col gap-14">
      <header className="flex flex-col gap-4">
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance">
          {site.title}
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          Patterns for finished AI-interfaces: every state, the keyboard
          behavior, what a screen reader hears, and the mistakes to avoid.
        </p>
        <p className="text-sm text-muted-foreground">
          {patterns.length} patterns
        </p>
        <nav aria-label="Sections">
          <ul className="flex flex-wrap gap-2">
            {patternsBySection.map((section) => (
              <li key={section.id}>
                <Badge
                  variant="outline"
                  render={<a href={`#section-${section.id}`} />}
                >
                  {section.name} · {section.patterns.length}
                </Badge>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {patternsBySection.map((section) => (
        <section
          key={section.id}
          aria-labelledby={`section-${section.id}`}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2
              id={`section-${section.id}`}
              className="scroll-mt-20 font-heading text-xl font-semibold tracking-tight"
            >
              {section.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {section.description}
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {section.patterns.map((pattern) => (
              <li key={pattern.id}>
                <Link
                  href={`/patterns/${pattern.id}`}
                  className="flex h-full flex-col gap-2 rounded-xl border p-4 transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="font-medium">{pattern.name}</span>
                  <span className="text-sm text-pretty text-muted-foreground">
                    {pattern.summary}
                  </span>
                  <span className="mt-auto flex flex-wrap gap-1 pt-2">
                    <Badge variant="outline">
                      {pattern.states.length} states
                    </Badge>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
