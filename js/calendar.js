// ═══════════════════════════════════════════════════════════════
// CALENDAR
// ═══════════════════════════════════════════════════════════════
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function calMonth(dir) {
  calMonthIdx += dir;
  if (calMonthIdx > 11) { calMonthIdx = 0; calYear++; }
  if (calMonthIdx < 0) { calMonthIdx = 11; calYear--; }
  renderCalendar();
}

function renderCalendar() {
  document.getElementById('cal-month-label').textContent = MONTHS[calMonthIdx] + ' ' + calYear;
  const grid = document.getElementById('cal-grid');
  const firstDay = new Date(calYear, calMonthIdx, 1).getDay();
  const daysInMonth = new Date(calYear, calMonthIdx+1, 0).getDate();
  const daysInPrev = new Date(calYear, calMonthIdx, 0).getDate();
  const today = new Date();
  const isToday = (y,m,d) => y===today.getFullYear() && m===today.getMonth() && d===today.getDate();

  const eventDays = db.events
    .filter(e => {
      const d = new Date(e.start);
      return d.getFullYear()===calYear && d.getMonth()===calMonthIdx;
    })
    .map(e => new Date(e.start).getDate());

  let cells = '';
  for (let i = firstDay-1; i >= 0; i--) {
    cells += `<div class="cal-day other-month">${daysInPrev - i}</div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = (firstDay + d - 1) % 7;
    const isWeekend = dow === 0 || dow === 6;
    const hasEv = eventDays.includes(d);
    const cls = ['cal-day', isToday(calYear, calMonthIdx, d) ? 'today' : '', isWeekend ? 'weekend' : '', hasEv ? 'has-event' : ''].filter(Boolean).join(' ');
    cells += `<div class="${cls}" onclick="calDayClick(${d})">${d}</div>`;
  }
  const total = firstDay + daysInMonth;
  const remaining = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let d = 1; d <= remaining; d++) {
    cells += `<div class="cal-day other-month">${d}</div>`;
  }
  grid.innerHTML = cells;

  // Events list
  const evList = document.getElementById('cal-events-list');
  const monthEvents = db.events.filter(e => {
    const d = new Date(e.start);
    return d.getFullYear()===calYear && d.getMonth()===calMonthIdx;
  });
  const typeColors = {holiday:'red',meeting:'blue',event:'green',other:'gray'};
  evList.innerHTML = monthEvents.length > 0 ? monthEvents.map(e => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:8px">
        <span class="badge badge-${typeColors[e.type]||'gray'}">${e.type}</span>
        <span style="font-size:14px">${e.title}</span>
      </div>
      <span style="font-size:12px;color:var(--text3)">${e.start.split('-')[2]}</span>
    </div>`).join('')
    : '<div style="color:var(--text3);font-size:13px">No events this month</div>';

  // Leave list
  const leaveList = document.getElementById('cal-leaves-list');
  const approvedLeaves = db.leaves.filter(l => {
    if (l.status !== 'approved') return false;
    const d = new Date(l.from);
    return d.getFullYear()===calYear && d.getMonth()===calMonthIdx;
  });
  leaveList.innerHTML = approvedLeaves.length > 0 ? approvedLeaves.map(l => `
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
      <span style="font-weight:500">${l.emp}</span>
      <span style="color:var(--text3)">${l.from} → ${l.to}</span>
    </div>`).join('')
    : '<div style="color:var(--text3);font-size:13px">No approved leaves this month</div>';
}

function calDayClick(d) {
  const dateStr = `${calYear}-${String(calMonthIdx+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const ev = db.events.filter(e => e.start === dateStr);
  if (ev.length > 0) {
    toast(ev.map(e=>e.title).join(', '), 'info');
  } else {
    document.getElementById('ne-start').value = dateStr;
    document.getElementById('ne-end').value = dateStr;
    openModal('event-modal');
  }
}

function addEvent() {
  const title = document.getElementById('ne-title-ev').value.trim();
  if (!title) { toast('Event title required','error'); return; }
  db.events.push({
    id: db.events.length+1,
    title,
    type: document.getElementById('ne-type').value,
    start: document.getElementById('ne-start').value,
    end: document.getElementById('ne-end').value || document.getElementById('ne-start').value,
    notes: document.getElementById('ne-notes').value,
  });
  closeModal('event-modal');
  renderCalendar();
  toast(title + ' added!','success');
  document.getElementById('ne-title-ev').value = '';
  document.getElementById('ne-notes').value = '';
}
