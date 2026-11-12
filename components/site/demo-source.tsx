import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { highlightCode } from "@/lib/highlighter";

/** The demo's own source, read at build time and highlighted on the server. */
export async function DemoSource({ id }: { id: string }) {
  "use cache";
  const file = `components/patterns/${id}-demo.tsx`;
  const code = await readFile(path.join(process.cwd(), file), "utf8");
  const lines = (await highlightCode(code, "tsx")) ?? code.split("\n");

  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>{file}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        lineNumbers
        aria-label={`Source of ${file}`}
        className="max-h-96"
      >
        {lines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: lines of a static file never reorder
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
