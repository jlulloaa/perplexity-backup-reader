window.PBR = window.PBR || {};

PBR.escapeHtml = function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};
