(function () {
  marked.setOptions({ breaks: true, gfm: true });

  const fileInput = document.getElementById('fileInput');
  const searchInput = document.getElementById('searchInput');
  const resultsDiv = document.getElementById('results');
  const statsDiv = document.getElementById('stats');

  const toggleDateRange = document.getElementById('toggleDateRange');
  const ymGroup = document.getElementById('ymGroup');
  const dateGroup = document.getElementById('dateGroup');

  const filterYear = document.getElementById('filterYear');
  const filterMonth = document.getElementById('filterMonth');
  const filterFrom = document.getElementById('filterFrom');
  const filterTo = document.getElementById('filterTo');

  const toggleSortOrder = document.getElementById('toggleSortOrder');
  const sortLabel = document.getElementById('sortLabel');
  const toolbarDiv = document.getElementById('toolbar');

  const filterState = PBR.filterState;

  let allConversations = [];
  let renderTimeout;

  function performRender(convs, query) {
    const filtered = PBR.filterConversations(convs, query, filterState);

    if (!filtered.length) {
      resultsDiv.innerHTML = `<div class="empty-state">${query ? 'No conversations or messages match your search.' : 'Upload a file to begin.'}</div>`;
      statsDiv.textContent = '';
      return;
    }

    resultsDiv.innerHTML = filtered.map(conv => PBR.renderConversationCard(conv, query)).join('');

    requestAnimationFrame(() => {
      resultsDiv.querySelectorAll('pre code').forEach(block => hljs.highlightElement(block));
    });

    const lowerQ = query.trim().toLowerCase();
    statsDiv.textContent = lowerQ
      ? `Showing ${filtered.length} of ${allConversations.length} conversations`
      : `${filtered.length} conversation(s) • ${filtered.reduce((a, c) => a + c.msgCount, 0)} total turns`;
  }

  function updateFilterVisibility() {
    const isDateMode = toggleDateRange.checked;
    ymGroup.classList.toggle('hidden', isDateMode);
    dateGroup.classList.toggle('hidden', !isDateMode);
    filterState.mode = isDateMode ? 'date' : 'ym';
    performRender(allConversations, searchInput.value.trim());
  }

  function applyLastWeekDefault() {
    const defaults = PBR.computeLastWeekDefault(allConversations);
    if (!defaults) {
      alert('No valid dates found in the data.');
      return;
    }

    filterYear.value = defaults.year;
    filterMonth.value = defaults.month;
    filterFrom.value = defaults.from;
    filterTo.value = defaults.to;

    filterState.year = defaults.year;
    filterState.month = defaults.month;
    filterState.from = defaults.from;
    filterState.to = defaults.to;
    filterState.mode = 'ym';

    performRender(allConversations, '');
  }

  toggleSortOrder.addEventListener('change', () => {
    const isDesc = toggleSortOrder.checked;
    filterState.sortOrder = isDesc ? 'desc' : 'asc';
    sortLabel.textContent = isDesc ? 'Newest First' : 'Oldest First';
    performRender(allConversations, searchInput.value.trim());
  });

  toggleDateRange.addEventListener('change', updateFilterVisibility);

  filterYear.addEventListener('change', e => {
    filterState.year = e.target.value;
    performRender(allConversations, searchInput.value.trim());
  });

  filterMonth.addEventListener('change', e => {
    filterState.month = e.target.value;
    performRender(allConversations, searchInput.value.trim());
  });

  [filterFrom, filterTo].forEach(el => el.addEventListener('change', () => {
    if (!toggleDateRange.checked) return;
    filterState.from = filterFrom.value || null;
    filterState.to = filterTo.value || null;
    performRender(allConversations, searchInput.value.trim());
  }));

  searchInput.addEventListener('input', () => {
    if (!allConversations.length) return;
    clearTimeout(renderTimeout);
    renderTimeout = setTimeout(() => performRender(allConversations, searchInput.value.trim()), 150);
  });

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data.conversations)) throw new Error("Expected a 'conversations' array in the JSON root.");

      allConversations = PBR.normalizeData(data.conversations);
      searchInput.disabled = false;
      searchInput.value = '';

      toolbarDiv.style.display = 'flex';
      PBR.populateFilterDropdowns(allConversations, filterYear, filterMonth);

      toggleDateRange.checked = false;
      updateFilterVisibility();
      applyLastWeekDefault();
    } catch (err) {
      resultsDiv.innerHTML = `<div class="error">⚠️ ${err.message}</div>`;
      statsDiv.textContent = '';
      console.error(err);
    }
  });
})();
