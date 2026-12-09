import { marked, Renderer } from 'marked';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import plaintext from 'highlight.js/lib/languages/plaintext';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';

hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);
import flashheadDeepDive from './flashhead-deep-dive.md?raw';
import howToPruneAttention from './how-to-prune-attention.md?raw';
import crossEntropyLoss from './cross-entropy-loss.md?raw';
import pi05StrixHalo from './pi05-strix-halo.md?raw';
import opencodeOnAndroid from './opencode-on-android.md?raw';

export interface CardFrontmatter {
  title: string;
  tags: string[];
  description?: string;
  keywords?: string[];
  updated?: string;
  image?: string;
  imageAlt?: string;
  quote?: string;
  hook?: string;
  link?: string;
  kind: 'blog' | 'award' | 'case-study' | 'deep-dive';
  sourceLabel?: string;
  ctaLabel?: string;
  link2?: string;
  ctaLabel2?: string;
  keyPoints?: string[];
  related?: string[];
}

export interface CardContent {
  frontmatter: CardFrontmatter;
  body: string;
}

const cardRegistry: Record<string, string> = {
  'flashhead-deep-dive': flashheadDeepDive,
  'how-to-prune-attention': howToPruneAttention,
  'cross-entropy-loss': crossEntropyLoss,
  'pi05-strix-halo': pi05StrixHalo,
  'opencode-on-android': opencodeOnAndroid,
};

export function loadCard(slug: string): CardContent | null {
  const raw = cardRegistry[slug];
  if (!raw) return null;

  // Markdown files may be checked out with CRLF on Windows.
  const normalized = raw.replace(/\r\n/g, '\n');

  // Parse frontmatter
  const frontmatterMatch = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatterMatch) return null;
  
  const frontmatterText = frontmatterMatch[1];
  const frontmatter: Record<string, unknown> = {};
  
  frontmatterText.split('\n').forEach(line => {
    const match = line.match(/^(\w+):\s*(.*)$/);
    if (match) {
      const [, key, value] = match;
      if (value.startsWith('"') && value.endsWith('"')) {
        frontmatter[key] = value.slice(1, -1);
      } else if (value.startsWith('[') && value.endsWith(']')) {
        // Handle array format: either inline ["item1", "item2"] or multiline
        const inner = value.slice(1, -1).trim();
        if (inner.startsWith('-')) {
          // Multiline format with dashes
          const items: string[] = [];
          const dashMatch = inner.match(/- "([^"]+)"/g);
          if (dashMatch) {
            dashMatch.forEach(m => {
              const itemMatch = m.match(/- "([^"]+)"/);
              if (itemMatch) items.push(itemMatch[1]);
            });
          }
          frontmatter[key] = items;
        } else {
          // Inline format ["item1", "item2"]
          const items = inner.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
          frontmatter[key] = items;
        }
      } else {
        frontmatter[key] = value.trim();
      }
    }
  });
  
  const body = normalized.slice(normalized.indexOf('---', 3) + 3).trim();
  
  return {
    frontmatter: frontmatter as unknown as CardFrontmatter,
    body,
  };
}

function processLatex(markdown: string): string {
  let result = markdown;
  
  result = result.replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `\\[${tex}\\]`;
    }
  });
  
  result = result.replace(/\$\$([^$]+)\$\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `$$${tex}$$`;
    }
  });
  
  result = result.replace(/\\\(([^)]+)\\\)/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `\\(${tex}\\)`;
    }
  });
  
  result = result.replace(/\$([^$\n]+)\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `$${tex}$`;
    }
  });
  
  return result;
}

export function parseMarkdown(markdown: string): string {
  const processed = processLatex(markdown);
  
  const renderer = new Renderer();
  renderer.code = ({ text, lang }) => {
    const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
    const highlighted = hljs.highlight(text, { language }).value;
    return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
  };
  
  marked.setOptions({ renderer, async: false });
  return marked.parse(processed) as string;
}