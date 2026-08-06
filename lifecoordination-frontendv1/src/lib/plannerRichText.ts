/** Plain text helpers for planner segments that may store lightweight HTML. */

export function plainTextFromHtml(html: string): string {
  if (!html) return "";
  if (!/[<&]/.test(html)) return html;
  const el = document.createElement("div");
  el.innerHTML = html;
  return el.textContent ?? "";
}

export function plainTextLength(html: string): number {
  return plainTextFromHtml(html).length;
}

export function splitHtmlAtPlainOffset(html: string, offset: number): [string, string] {
  const plain = plainTextFromHtml(html);
  const safeOffset = Math.max(0, Math.min(offset, plain.length));
  if (!html || !/[<&]/.test(html)) {
    return [html.slice(0, safeOffset), html.slice(safeOffset)];
  }

  const root = document.createElement("div");
  root.innerHTML = html;

  const range = document.createRange();
  let count = 0;
  let placed = false;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode() as Text | null;

  while (textNode) {
    const len = textNode.textContent?.length ?? 0;
    if (count + len >= safeOffset) {
      range.setStart(textNode, safeOffset - count);
      placed = true;
      break;
    }
    count += len;
    textNode = walker.nextNode() as Text | null;
  }

  if (!placed) {
    range.selectNodeContents(root);
    range.collapse(false);
  }

  const beforeRange = document.createRange();
  beforeRange.setStart(root, 0);
  beforeRange.setEnd(range.startContainer, range.startOffset);

  const afterRange = document.createRange();
  afterRange.setStart(range.startContainer, range.startOffset);
  afterRange.setEnd(root, root.childNodes.length);

  const beforeDiv = document.createElement("div");
  beforeDiv.appendChild(beforeRange.cloneContents());
  const afterDiv = document.createElement("div");
  afterDiv.appendChild(afterRange.cloneContents());

  const before = beforeDiv.innerHTML;
  const after = afterDiv.innerHTML;

  // Range splits on pasted block HTML can drop characters — fall back to plain split.
  if (plainTextFromHtml(before).length + plainTextFromHtml(after).length < plain.length) {
    return [plain.slice(0, safeOffset), plain.slice(safeOffset)];
  }

  return [before, after];
}

/** Zero-width space used as a caret/click target inside empty inline text spans. */
export const PLANNER_CARET_ANCHOR = "\u200B";

export function stripPlannerCaretAnchors(content: string): string {
  return content.replace(/\u200B/g, "");
}

export function setCaretAtPlainOffset(root: HTMLElement, offset: number) {
  const range = document.createRange();
  let count = 0;
  let placed = false;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode() as Text | null;
  const rawText = root.textContent ?? "";
  const onlyAnchor =
    rawText.length > 0 && stripPlannerCaretAnchors(rawText).length === 0;

  // Empty (or anchor-only) spans: put caret at the end so it sits after inline tools.
  if (onlyAnchor || (!rawText && offset <= 0)) {
    if (textNode) {
      range.setStart(textNode, textNode.textContent?.length ?? 0);
      range.collapse(true);
    } else {
      range.selectNodeContents(root);
      range.collapse(false);
    }
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    return;
  }

  while (textNode) {
    const len = textNode.textContent?.length ?? 0;
    // Skip empty text nodes — browsers cannot reliably place a caret in them.
    if (len === 0) {
      textNode = walker.nextNode() as Text | null;
      continue;
    }
    if (count + len >= offset) {
      range.setStart(textNode, offset - count);
      placed = true;
      break;
    }
    count += len;
    textNode = walker.nextNode() as Text | null;
  }

  if (!placed) {
    range.selectNodeContents(root);
    range.collapse(false);
  } else {
    range.collapse(true);
  }

  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function getPlainOffsetInElement(root: HTMLElement, range: Range): number {
  const pre = document.createRange();
  pre.selectNodeContents(root);
  pre.setEnd(range.startContainer, range.startOffset);
  return pre.toString().length;
}

export const PLANNER_TEXT_SEGMENT_ATTR = "data-text-segment-id";
