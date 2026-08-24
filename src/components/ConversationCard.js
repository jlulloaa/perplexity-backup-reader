window.PBR = window.PBR || {};

PBR.renderConversationCard = function renderConversationCard(conv, query) {
  return `
    <div class="conv-card" data-id="${conv.id}">
      <div class="conv-header" onclick="PBR.toggleConv(this)">
        <span class="conv-title">${PBR.escapeHtml(conv.title)}</span>
        <div class="conv-meta">
          <span>${conv.date}</span>
          <span>•</span>
          <span>${conv.msgCount} turns</span>
          <span class="toggle-icon">▼</span>
        </div>
      </div>
      <div class="conv-body">
        ${conv.messages.map(msg => {
          if (msg.role === 'user') {
            return `<div class="message user"><span class="msg-label">👤 You</span><div class="content">${PBR.renderContent(msg.text, query)}</div></div>`;
          }
          return `<details class="reply-wrapper"><summary class="reply-summary">🤖 Assistant</summary><div class="reply-content">${PBR.renderContent(msg.text, query)}</div></details>`;
        }).join('')}
      </div>
    </div>
  `;
};

PBR.toggleConv = function toggleConv(headerEl) {
  const card = headerEl.closest('.conv-card');
  const icon = headerEl.querySelector('.toggle-icon');
  const isExpanded = card.classList.contains('expanded');

  if (isExpanded) {
    card.classList.remove('expanded');
    icon.textContent = '▶';
  } else {
    card.classList.add('expanded');
    icon.textContent = '▼';
  }
};
