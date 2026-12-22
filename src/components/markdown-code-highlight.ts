import { aceForFenceName } from './code-language-keys';

const FENCE_PREFIX = 'language-';

function fenceName(code: Element): string | null {
  const fence = [...code.classList].find((name) => name.startsWith(FENCE_PREFIX));
  return fence ? fence.slice(FENCE_PREFIX.length) : null;
}

/** Each block is parsed on the main thread: past this many in one render the rest stay plain. */
export const MAX_HIGHLIGHTED_BLOCKS = 50;

/** The fenced blocks under `root` that have a parser, with the parser's ace mode. Cheap: no editor code is involved. */
function codeBlocksWithParser(root: ParentNode) {
  const found: { code: HTMLElement; ace: string }[] = [];
  for (const code of root.querySelectorAll<HTMLElement>('pre > code[class*="language-"]')) {
    const name = fenceName(code);
    const ace = name === null ? null : aceForFenceName(name);
    if (ace !== null) found.push({ code, ace });
  }
  return found.slice(0, MAX_HIGHLIGHTED_BLOCKS);
}

/**
 * Colours the fenced code blocks under `root` that have a known language.
 * The highlighter chunk is large (about 260 kB), so it loads only when there is such a block.
 */
export async function highlightMarkdownBlocks(root: ParentNode) {
  const blocks = codeBlocksWithParser(root);
  if (blocks.length === 0) return;
  try {
    const { showCode } = await import('./code-highlight');
    for (const { code, ace } of blocks) void showCode(code, code.textContent ?? '', ace);
  } catch (error) {
    console.warn('code highlighter failed to load', error);
  }
}
