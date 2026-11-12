import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { demos } from "@/components/patterns";
import { DemoSource } from "@/components/site/demo-source";
import { Kbd } from "@/components/ui/kbd";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getPattern, patterns } from "@/content/patterns";
import { SECTIONS } from "@/lib/patterns";

export function generateStaticParams() {
  return patterns.map((pattern) => ({ slug: pattern.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/patterns/[slug]">): Promise<Metadata> {
  const pattern = getPattern((await params).slug);
  return pattern ? { title: pattern.name, description: pattern.summary } : {};
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2
        id={id}
        className="scroll-mt-20 font-heading text-xl font-semibold tracking-tight"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function DefinitionRows({
  rows,
}: {
  rows: { term: string; detail: string }[];
}) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[minmax(8rem,auto)_1fr]">
      {rows.map((row) => (
        <div key={row.term} className="contents">
          <dt className="font-medium">{row.term}</dt>
          <dd className="text-pretty text-muted-foreground">{row.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-pretty text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function PatternPage({
  params,
}: PageProps<"/patterns/[slug]">) {
  const { slug } = await params;
  const pattern = getPattern(slug);
  const Demo = demos[slug];
  if (!pattern || !Demo) notFound();

  const section = SECTIONS.find((item) => item.id === pattern.section);
  const related = pattern.related
    .map((id) => getPattern(id))
    .filter((item) => item !== undefined);

  return (
    <article className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{section?.name}</p>
        <h1 className="font-heading text-4xl font-semibold tracking-tight">
          {pattern.name}
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          {pattern.summary}
        </p>
      </header>

      <Section id="demo" title="Demo">
        <Demo />
      </Section>

      <Section id="anatomy" title="Anatomy">
        <DefinitionRows
          rows={pattern.anatomy.map((item) => ({
            term: item.part,
            detail: item.description,
          }))}
        />
      </Section>

      <Section id="states" title="States">
        <DefinitionRows
          rows={pattern.states.map((item) => ({
            term: item.name,
            detail: item.description,
          }))}
        />
      </Section>

      <Section id="interaction" title="Interaction">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/3">Key</TableHead>
              <TableHead>What it does</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pattern.keyboard.map((row) => (
              <TableRow key={row.keys}>
                <TableCell className="align-top">
                  <Kbd>{row.keys}</Kbd>
                </TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">
                  {row.action}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <BulletList items={pattern.behaviors} />
      </Section>

      <Section id="accessibility" title="Accessibility">
        <DefinitionRows
          rows={pattern.accessibility.map((item) => ({
            term: item.topic,
            detail: item.detail,
          }))}
        />
      </Section>

      <Section id="guidance" title="Guidance">
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Do</h3>
            <BulletList items={pattern.dos} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Don't</h3>
            <BulletList items={pattern.donts} />
          </div>
        </div>
      </Section>

      <Section id="code" title="Code">
        <DemoSource id={pattern.id} />
      </Section>

      <Section id="further-reading" title="Further reading">
        <div className="grid gap-8 text-sm sm:grid-cols-2">
          {related.length > 0 ? (
            <div className="flex flex-col gap-3">
              <h3 className="font-medium">Related patterns</h3>
              <ul className="flex flex-col gap-2">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/patterns/${item.id}`}
                      className="underline underline-offset-3"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="flex flex-col gap-3">
            <h3 className="font-medium">Sources</h3>
            <ul className="flex flex-col gap-2">
              {pattern.sources.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    className="underline underline-offset-3"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </article>
  );
}
