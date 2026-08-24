window.PBR = window.PBR || {};

PBR.filterState = { mode: 'ym', year: 'all', month: 'all', from: null, to: null, sortOrder: 'desc' };

PBR.matchesAny = function matchesAny(conv, lowerQuery) {
  if (conv.title.toLowerCase().includes(lowerQuery)) return true;
  return conv.messages.some(m => m.text.toLowerCase().includes(lowerQuery));
};

PBR.populateFilterDropdowns = function populateFilterDropdowns(convs, yearSelect, monthSelect) {
  const years = new Set();
  convs.forEach(c => {
    if (c.rawCreatedAt) {
      const d = new Date(c.rawCreatedAt);
      if (!isNaN(d)) years.add(d.getFullYear());
    }
  });

  const months = [
    { value: '01', name: 'January' }, { value: '02', name: 'February' },
    { value: '03', name: 'March' }, { value: '04', name: 'April' },
    { value: '05', name: 'May' }, { value: '06', name: 'June' },
    { value: '07', name: 'July' }, { value: '08', name: 'August' },
    { value: '09', name: 'September' }, { value: '10', name: 'October' },
    { value: '11', name: 'November' }, { value: '12', name: 'December' }
  ];

  yearSelect.innerHTML = '<option value="all">All</option>';
  Array.from(years).sort((a, b) => b - a).forEach(y =>
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`);

  monthSelect.innerHTML = '<option value="all">All</option>';
  months.forEach(m => {
    monthSelect.innerHTML += `<option value="${m.value}">${m.name}</option>`;
  });
};

// Finds the most recent conversation date and returns the year/month
// and 7-day range around it, for the "default to last week" behavior.
PBR.computeLastWeekDefault = function computeLastWeekDefault(convs) {
  let maxDate = null;
  convs.forEach(c => {
    const d = new Date(c.rawCreatedAt);
    if (!isNaN(d) && (!maxDate || d > maxDate)) maxDate = d;
  });
  if (!maxDate) return null;

  const startDate = new Date(maxDate);
  startDate.setDate(startDate.getDate() - 6);

  return {
    year: maxDate.getFullYear().toString(),
    month: String(maxDate.getMonth() + 1).padStart(2, '0'),
    from: startDate.toISOString().split('T')[0],
    to: maxDate.toISOString().split('T')[0]
  };
};

// Pure filter + sort pipeline: period/date-range, then search query, then sort order.
PBR.filterConversations = function filterConversations(convs, query, filterState) {
  let filtered = convs;

  if (filterState.mode === 'ym') {
    const { year, month } = filterState;
    if (year !== 'all' && month !== 'all') {
      const targetPeriod = `${year}-${month}`;
      filtered = filtered.filter(c => {
        const d = new Date(c.rawCreatedAt);
        if (isNaN(d)) return false;
        const convPeriod = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return convPeriod === targetPeriod;
      });
    } else if (year !== 'all') {
      filtered = filtered.filter(c => new Date(c.rawCreatedAt).getFullYear() === parseInt(year));
    } else if (month !== 'all') {
      filtered = filtered.filter(c => {
        const d = new Date(c.rawCreatedAt);
        return !isNaN(d) && String(d.getMonth() + 1).padStart(2, '0') === month;
      });
    }
  } else {
    const { from, to } = filterState;
    filtered = filtered.filter(c => {
      const d = new Date(c.rawCreatedAt);
      if (isNaN(d)) return false;
      if (from && d.toDateString() < new Date(from).toDateString()) return false;
      if (to && d.toDateString() > new Date(to).toDateString()) return false;
      return true;
    });
  }

  const lowerQ = query.trim().toLowerCase();
  if (lowerQ) {
    filtered = filtered.filter(c => PBR.matchesAny(c, lowerQ));
  }

  return filtered.slice().sort((a, b) => {
    const tA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : 0;
    const tB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : 0;
    return filterState.sortOrder === 'desc' ? tB - tA : tA - tB;
  });
};
