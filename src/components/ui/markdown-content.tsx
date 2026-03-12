import React from "react";

function inlineFormat(text: string): string {
  return text
    .replace(
      /\*\*(.+?)\*\*/g,
      '<strong class="text-text font-medium">$1</strong>'
    )
    .replace(
      /\*(.+?)\*/g,
      '<em class="text-text-secondary italic">$1</em>'
    )
    .replace(
      /`([^`]+)`/g,
      '<code class="px-1.5 py-0.5 text-sm font-mono bg-black/5 dark:bg-white/5 rounded text-accent">$1</code>'
    )
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-accent hover:text-accent-hover underline underline-offset-4 transition-colors duration-200">$1</a>'
    );
}

export function MarkdownContent({ content }: { content: string }) {
  const lines = content.trim().split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={i}
          className="font-display text-2xl font-bold tracking-tight mt-10 mb-4"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={i}
          className="font-display text-xl font-semibold tracking-tight mt-8 mb-3"
        >
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-2 my-4 ml-1">
          {items.map((item, j) => (
            <li
              key={j}
              className="flex gap-2 text-text-secondary leading-relaxed"
            >
              <span className="text-accent mt-1.5 shrink-0">&#8226;</span>
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    } else if (line.match(/^\d+\. /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="space-y-2 my-4 ml-1 list-none">
          {items.map((item, j) => (
            <li
              key={j}
              className="flex gap-3 text-text-secondary leading-relaxed"
            >
              <span className="font-mono text-accent text-sm mt-0.5 shrink-0">
                {String(j + 1).padStart(2, "0")}
              </span>
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ol>
      );
      continue;
    } else if (line.trim() === "") {
      // skip empty lines
    } else {
      elements.push(
        <p
          key={i}
          className="text-text-secondary leading-relaxed my-4"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line) }}
        />
      );
    }
    i++;
  }

  return <div>{elements}</div>;
}
