import { SelectorBundle, SelectorBundleSchema } from '../types';

const encoder = new TextEncoder();

export const toSelectors = (range: Range): SelectorBundle => {
  const { exact, prefix, suffix } = extractTextQuote(range);
  const { start, end } = extractTextPosition(range);
  const css = { type: 'CssSelector' as const, value: cssPath(range.startContainer) };
  const doc = range.commonAncestorContainer.ownerDocument || document;
  const title = (doc as Document).title || undefined;
  const url = (doc as Document).location?.href || '';
  const bundle: SelectorBundle = {
    url,
    title,
    quote: { type: 'TextQuoteSelector', exact, prefix, suffix },
    position: { type: 'TextPositionSelector', start, end },
    css
  };
  return SelectorBundleSchema.parse(bundle);
};

export const resolveOnPage = (bundle: SelectorBundle): { node: Node; rect: DOMRect } | null => {
  // Try CSS path first
  const cssNode = queryCss(bundle.css.value);
  if (cssNode) {
    const byPosition = rangeFromPosition(cssNode, bundle.position.start, bundle.position.end);
    if (byPosition) return { node: byPosition, rect: getRect(byPosition) };
  }
  // Fallback by quote search
  const res = findByQuote(bundle.quote.exact, bundle.quote.prefix, bundle.quote.suffix);
  if (res) return { node: res, rect: getRect(res) };
  return null;
};

const extractTextQuote = (range: Range) => {
  const exact = range.toString();
  const ctx = getContextText(range, 32);
  return { exact, prefix: ctx.prefix, suffix: ctx.suffix };
};

const getContextText = (range: Range, context: number) => {
  const startText = getAllText(range.startContainer);
  const endText = getAllText(range.endContainer);
  const prefix = startText.slice(Math.max(0, range.startOffset - context), range.startOffset);
  const suffix = endText.slice(range.endOffset, range.endOffset + context);
  return { prefix, suffix };
};

const extractTextPosition = (range: Range) => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let start = 0;
  let end = 0;
  let foundStart = false;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node === range.startContainer) {
      start = pos + range.startOffset;
      foundStart = true;
    }
    if (node === range.endContainer) {
      end = pos + range.endOffset;
      break;
    }
    pos += node.data.length;
  }
  if (!foundStart) {
    start = 0;
  }
  if (end < start) end = start + (range.toString()?.length ?? 0);
  return { start, end };
};

const cssPath = (node: Node): string => {
  let el: Element | null = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!el) return 'body';
  const parts: string[] = [];
  while (el && el.nodeType === Node.ELEMENT_NODE && el !== document.body) {
    const name = el.nodeName.toLowerCase();
    const id = el.id ? `#${cssEscape(el.id)}` : '';
    const classes = el.classList.length
      ? '.' + Array.from(el.classList)
          .map(cssEscape)
          .join('.')
      : '';
    let nth = '';
    if (!id) {
      const siblings = Array.from(el.parentElement?.children || []).filter((s) => s.nodeName === el!.nodeName);
      const index = siblings.indexOf(el) + 1;
      nth = siblings.length > 1 ? `:nth-of-type(${index})` : '';
    }
    parts.unshift(`${name}${id}${classes}${nth}`);
    if (id) break;
    el = el.parentElement;
  }
  return parts.length ? parts.join('>') : 'body';
};

const queryCss = (selector: string): Element | null => {
  try {
    return document.querySelector(selector);
  } catch {
    return null;
  }
};

const rangeFromPosition = (root: Node, start: number, end: number): Range | null => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0;
  const r = document.createRange();
  let started = false;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const next = pos + node.data.length;
    if (!started && start <= next) {
      r.setStart(node, Math.max(0, start - pos));
      started = true;
    }
    if (started && end <= next) {
      r.setEnd(node, Math.max(0, end - pos));
      return r;
    }
    pos = next;
  }
  return null;
};

const getRect = (range: Range): DOMRect => {
  const rect = range.getBoundingClientRect();
  return rect;
};

const findByQuote = (exact: string, prefix?: string, suffix?: string): Range | null => {
  const text = document.body.innerText;
  const idx = locateQuote(text, exact, prefix, suffix);
  if (idx < 0) return null;
  return rangeFromPosition(document.body, idx, idx + exact.length);
};

const locateQuote = (text: string, exact: string, prefix?: string, suffix?: string): number => {
  // naive: prefer match with prefix/suffix context if available
  const candidates: number[] = [];
  let i = text.indexOf(exact);
  while (i >= 0) {
    candidates.push(i);
    i = text.indexOf(exact, i + 1);
  }
  if (candidates.length === 0) return -1;
  if (!prefix && !suffix) return candidates[0];
  const score = (idx: number) => {
    let s = 0;
    if (prefix) {
      const pre = text.slice(Math.max(0, idx - prefix.length), idx);
      if (pre.endsWith(prefix)) s += prefix.length;
    }
    if (suffix) {
      const suf = text.slice(idx + exact.length, idx + exact.length + suffix.length);
      if (suf.startsWith(suffix)) s += suffix.length;
    }
    return s;
  };
  candidates.sort((a, b) => score(b) - score(a));
  return candidates[0];
};

const getAllText = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) return (node as Text).data;
  let s = '';
  node.childNodes.forEach((n) => (s += getAllText(n)));
  return s;
};

const cssEscape = (s: string): string =>
  s.replace(/([!"#$%&'()*+,./:;<=>?@\[\]^`{|}~])/g, '\\$1').replace(/\s+/g, '.');


