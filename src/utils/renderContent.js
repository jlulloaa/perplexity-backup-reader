window.PBR = window.PBR || {};

// Renders markdown (via marked) and, when a search query is active,
// wraps matches in <mark> without disturbing the parsed markup.
PBR.renderContent = function renderContent(rawText, query) {
  const html = marked.parse(rawText || '');
  if (!query) return html;

  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${safeQuery})`, 'gi');

  const temp = document.createElement('div');
  temp.innerHTML = html;

  const walker = document.createTreeWalker(temp, NodeFilter.SHOW_TEXT);
  let node;
  while (node = walker.nextNode()) {
    if (!regex.test(node.textContent)) continue;
    regex.lastIndex = 0;

    const parts = node.textContent.split(regex);
    const frag = document.createDocumentFragment();
    const lowerQ = query.toLowerCase();

    for (const part of parts) {
      if (part && part.toLowerCase().includes(lowerQ)) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        frag.appendChild(mark);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    }
    node.parentNode.replaceChild(frag, node);
  }
  return temp.innerHTML;
};
