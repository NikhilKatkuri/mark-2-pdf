/** Add visual page separators without changing the printable document flow. */
export function paginatePreview(article: HTMLElement, size: string, landscape: boolean) {
  article.querySelectorAll('.preview-break').forEach(n => n.remove());
  const rect = article.getBoundingClientRect();
  if (!rect.width) return;
  const ratio = size === 'Letter' ? 11 / 8.5 : Math.SQRT2;
  const height = rect.width * (landscape ? 1 / ratio : ratio);
  const padding = parseFloat(getComputedStyle(article).paddingTop) || 32;
  const blocks = Array.from(article.children) as HTMLElement[];
  let pageTop = rect.top, count = 0, hasContent = false;
  for (const block of blocks) {
    const bounds = block.getBoundingClientRect();
    if (hasContent && bounds.bottom > pageTop + height - padding) {
      const spacer = document.createElement('div');
      spacer.className = 'preview-break'; spacer.setAttribute('aria-hidden', 'true');
      const gap = Math.max(0, pageTop + height - bounds.top);
      spacer.style.height = (gap + 20) + 'px';
      spacer.dataset.page = 'Page ' + (++count);
      article.insertBefore(spacer, block);
      pageTop = block.getBoundingClientRect().top - padding;
      hasContent = false;
    }
    hasContent = true;
  }
}
export function previewContent(article: HTMLElement | null, fallback: string) {
  if (!article) return fallback;
  const copy = article.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('.preview-break').forEach(n => n.remove());
  return copy.innerHTML;
}
