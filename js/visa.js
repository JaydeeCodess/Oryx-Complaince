// ═══════════════════════════════════════════════════════════════
// VISA TRACKER
// ═══════════════════════════════════════════════════════════════

// Helper: days from today to a date string
function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0);
  const exp = new Date(dateStr); exp.setHours(0,0,0,0);
  return Math.round((exp - today) / 86400000);
}

function visaUrgency(days) {
  if (days < 0)  return 'expired';
  if (days <= 15) return 'critical';
  if (days <= 30) return 'warning';
  if (days <= 60) return 'notice';
  return 'safe';
}

function getVisaBadge(days) {
  if (days < 0)   return '<span class="badge badge-red">Expired</span>';
  if (days <= 15)  return `<span class="badge badge-red">⚠ Critical</span>`;
  if (days <= 30)  return `<span class="badge badge-yellow">⚠ Warning</span>`;
  if (days <= 60)  return `<span class="badge badge-blue">Notice</span>`;
  return '<span class="badge badge-green">Active</span>';
}

function getDaysPill(days) {
  if (days < 0)   return `<span class="visa-days-pill pill-red">Expired ${Math.abs(days)}d ago</span>`;
  if (days <= 15)  return `<span class="visa-days-pill pill-red">⚠ ${days} days left</span>`;
  if (days <= 30)  return `<span class="visa-days-pill pill-yellow">⚠ ${days} days left</span>`;
  if (days <= 60)  return `<span class="visa-days-pill pill-blue">${days} days left</span>`;
  return `<span class="visa-days-pill" style="background:rgba(62,207,142,.15);color:var(--green)">${days} days</span>`;
}

function getVisaTypeClass(type) {
  const map = {'Work Visa':'vt-work','Residence Permit':'vt-residence','Business Visa':'vt-business','Dependent Visa':'vt-dependent','Student Visa':'vt-student'};
  return map[type] || 'vt-work';
}

function countryFlag(country) {
  const flags = {'UAE':'🇦🇪','Saudi Arabia':'🇸🇦','Qatar':'🇶🇦','Kuwait':'🇰🇼','Bahrain':'🇧🇭','Oman':'🇴🇲','UK':'🇬🇧','USA':'🇺🇸','Canada':'🇨🇦','Germany':'🇩🇪'};
  return flags[country] || '🌍';
}

// ── Render dashboard visa alerts ──
function renderVisaAlerts() {
  const critical = db.visas.filter(v => { const d = daysUntil(v.expiry); return d >= 0 && d <= 15; });
  const warning  = db.visas.filter(v => { const d = daysUntil(v.expiry); return d > 15 && d <= 30; });
  const notice   = db.visas.filter(v => { const d = daysUntil(v.expiry); return d > 30 && d <= 60; });
  const expired  = db.visas.filter(v => daysUntil(v.expiry) < 0);

  const section = document.getElementById('visa-alerts-section');
  let html = '';

  if (expired.length > 0)  html += buildAlertBanner('🚫 EXPIRED VISAS', expired, 'red', true);
  if (critical.length > 0) html += buildAlertBanner('🚨 Critical — Expiring Within 15 Days', critical, 'red', true);
  if (warning.length > 0)  html += buildAlertBanner('⚠️ Warning — Expiring Within 30 Days', warning, 'warn', false);
  if (notice.length > 0)   html += buildAlertBanner('📋 Notice — Expiring Within 60 Days', notice, 'notice', false);

  section.innerHTML = html;

  const urgentCount = critical.length + expired.length;
  const badge = document.getElementById('visa-nav-badge');
  badge.textContent = urgentCount;
  badge.style.display = urgentCount > 0 ? '' : 'none';
}

function buildAlertBanner(title, visas, cls, expanded) {
  const rows = visas.map(v => {
    const days = daysUntil(v.expiry);
    return `<div class="visa-row">
      <div class="visa-row-left">
        <div class="avatar" style="background:${avatarColor(v.empId)};width:32px;height:32px;font-size:12px">${initials(v.emp)}</div>
        <div>
          <div style="font-weight:600;font-size:14px">${v.emp}</div>
          <div style="font-size:12px;color:var(--text3)">${v.type} · ${v.country} · #${v.visaNum}</div>
          ${v.notes ? `<div style="font-size:11px;color:var(--orange);margin-top:2px">📌 ${v.notes}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        ${getDaysPill(days)}
        <span style="font-size:12px;color:var(--text3)">Expires: ${v.expiry}</span>
        <button class="btn btn-secondary btn-sm" onclick="openVisaNotifModal(${v.id})">📧 Remind</button>
        <button class="btn btn-primary btn-sm" onclick="nav('visas',null);setTimeout(()=>showVisaDetail(${v.id}),200)">View</button>
      </div>
    </div>`;
  }).join('');

  return `<div class="visa-alert-banner ${cls}">
    <div class="visa-alert-header" onclick="toggleAlert(this)">
      <div class="visa-alert-title">
        ${title}
        <span class="visa-alert-count">${visas.length}</span>
      </div>
      <span style="color:var(--text3);font-size:12px;transition:transform .2s" class="alert-chevron">${expanded ? '▲' : '▼'}</span>
    </div>
    <div class="visa-alert-body ${expanded ? 'open' : ''}">${rows}</div>
  </div>`;
}

function toggleAlert(header) {
  const body = header.nextElementSibling;
  const chev = header.querySelector('.alert-chevron');
  body.classList.toggle('open');
  chev.textContent = body.classList.contains('open') ? '▲' : '▼';
}

// ── Notifications ──
function buildNotifications() {
  const notifs = [];
  db.visas.forEach(v => {
    const days = daysUntil(v.expiry);
    if (days < 0) {
      notifs.push({type:'red', title:`${v.emp}'s visa has EXPIRED`, body:`${v.type} (${v.country}) expired ${Math.abs(days)} days ago. Immediate action required.`, time:'Urgent', vid:v.id});
    } else if (days <= 15) {
      notifs.push({type:'red', title:`${v.emp}'s visa expires in ${days} days`, body:`${v.type} for ${v.country} — Visa #${v.visaNum}. Begin renewal immediately.`, time:`${days}d left`, vid:v.id});
    } else if (days <= 30) {
      notifs.push({type:'warn', title:`${v.emp}'s visa expiring soon`, body:`${v.type} (${v.country}) expires in ${days} days. Schedule renewal.`, time:`${days}d left`, vid:v.id});
    } else if (days <= 60) {
      notifs.push({type:'notice', title:`Upcoming visa expiry — ${v.emp}`, body:`${v.type} (${v.country}) expires in ${days} days. Plan ahead.`, time:`${days}d left`, vid:v.id});
    }
  });
  return notifs;
}

function renderNotifPanel() {
  const notifs = buildNotifications();
  const list = document.getElementById('notif-list');
  if (notifs.length === 0) {
    list.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text3);font-size:14px">No urgent notifications</div>';
    document.getElementById('notif-dot').style.display = 'none';
    return;
  }
  list.innerHTML = notifs.map(n => `
    <div class="notif-item notif-unread ${n.type}" onclick="closeNotifPanel();nav('visas',null);setTimeout(()=>showVisaDetail(${n.vid}),200)">
      <div class="notif-item-title">${n.type==='red'?'🚨':n.type==='warn'?'⚠️':'📋'} ${n.title}</div>
      <div class="notif-item-body">${n.body}</div>
      <div class="notif-item-time">${n.time}</div>
    </div>`).join('');
  document.getElementById('notif-dot').style.display = '';
}

let notifOpen = false;
function toggleNotifPanel() {
  notifOpen = !notifOpen;
  document.getElementById('notif-panel').classList.toggle('open', notifOpen);
  if (notifOpen) renderNotifPanel();
}
function closeNotifPanel() {
  notifOpen = false;
  document.getElementById('notif-panel').classList.remove('open');
}
function markAllRead() {
  document.getElementById('notif-dot').style.display = 'none';
  document.querySelectorAll('.notif-unread').forEach(n => n.classList.remove('notif-unread'));
  toast('All notifications marked as read', 'info');
}

// ── Visa Tab navigation ──
function visaTab(tab, btn) {
  ['all','expiring','add','history'].forEach(t => {
    const el = document.getElementById('visa-'+t);
    if (el) el.style.display = 'none';
  });
  document.getElementById('visa-'+tab).style.display = '';
  document.querySelectorAll('#page-visas .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const idx = ['all','expiring','add','history'].indexOf(tab);
    document.querySelectorAll('#page-visas .tab')[idx]?.classList.add('active');
  }
  if (tab === 'all') renderVisaTable();
  if (tab === 'expiring') renderExpiringVisas();
  if (tab === 'history') renderVisaHistory();
  if (tab === 'add') {
    const sel = document.getElementById('va-emp');
    sel.innerHTML = db.employees.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
  }
}

function renderVisaTable(list) {
  list = list || filteredVisas;
  document.getElementById('visa-count-label').textContent = `${list.length} visa records`;
  const tbody = document.getElementById('visa-tbody');
  tbody.innerHTML = list.map(v => {
    const days = daysUntil(v.expiry);
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:9px">
          <div class="avatar" style="background:${avatarColor(v.empId)}">${initials(v.emp)}</div>
          <div>
            <div style="font-weight:600;font-size:14px">${v.emp}</div>
            <div style="font-size:11px;color:var(--text3)">${v.nationality}</div>
          </div>
        </div>
      </td>
      <td class="td-muted">${v.nationality}</td>
      <td><span class="visa-type-badge ${getVisaTypeClass(v.type)}">${v.type}</span></td>
      <td class="font-mono" style="font-size:12px">${v.visaNum}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-size:18px">${countryFlag(v.country)}</span>
          <span class="td-muted">${v.country}</span>
        </div>
      </td>
      <td class="td-muted">${v.issue}</td>
      <td style="font-weight:600">${v.expiry}</td>
      <td>${getDaysPill(days)}</td>
      <td>${getVisaBadge(days)}</td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-secondary btn-sm" onclick="showVisaDetail(${v.id})">👁</button>
          <button class="btn btn-primary btn-sm" onclick="openVisaNotifModal(${v.id})">📧</button>
          <button class="btn btn-success btn-sm" onclick="renewVisa(${v.id})">↻</button>
        </div>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="10" style="text-align:center;color:var(--text3);padding:24px">No records found</td></tr>';
}

function renderExpiringVisas() {
  const critical = db.visas.filter(v => daysUntil(v.expiry) <= 15);
  const warning  = db.visas.filter(v => { const d=daysUntil(v.expiry); return d>15&&d<=30; });
  const notice   = db.visas.filter(v => { const d=daysUntil(v.expiry); return d>30&&d<=60; });
  const safe     = db.visas.filter(v => daysUntil(v.expiry) > 60);

  document.getElementById('vs-critical').textContent = critical.length;
  document.getElementById('vs-warning').textContent  = warning.length;
  document.getElementById('vs-notice').textContent   = notice.length;
  document.getElementById('vs-safe').textContent     = safe.length;

  const container = document.getElementById('expiring-list');
  let html = '';

  const makeSection = (title, visas, cls) => {
    if (!visas.length) return '';
    return `<div class="visa-alert-banner ${cls}" style="margin-bottom:16px">
      <div class="visa-alert-header" onclick="toggleAlert(this)" style="cursor:pointer">
        <div class="visa-alert-title">${title} <span class="visa-alert-count">${visas.length}</span></div>
        <span class="alert-chevron">▲</span>
      </div>
      <div class="visa-alert-body open">
        ${visas.map(v => {
          const days = daysUntil(v.expiry);
          const emp = db.employees.find(e=>e.id===v.empId);
          return `<div class="visa-row">
            <div class="visa-row-left">
              <div class="avatar" style="background:${avatarColor(v.empId)};width:36px;height:36px;font-size:13px">${initials(v.emp)}</div>
              <div>
                <div style="font-weight:600">${v.emp}</div>
                <div style="font-size:12px;color:var(--text3)">${v.type} · ${v.country} · ${emp ? emp.dept : ''}</div>
                <div style="font-size:12px;color:var(--text3)">Visa #${v.visaNum} · Passport: ${v.passportNum}</div>
                ${v.notes ? `<div style="font-size:11px;color:var(--orange);margin-top:3px">📌 ${v.notes}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              ${getDaysPill(days)}
              <div style="font-size:12px;color:var(--text3);text-align:right">
                <div>Expires: <strong>${v.expiry}</strong></div>
                <div>Passport exp: ${v.passportExp}</div>
              </div>
              <div style="display:flex;gap:6px">
                <button class="btn btn-secondary btn-sm" onclick="showVisaDetail(${v.id})">Details</button>
                <button class="btn btn-primary btn-sm" onclick="openVisaNotifModal(${v.id})">📧 Remind</button>
                <button class="btn btn-success btn-sm" onclick="renewVisa(${v.id})">↻ Renew</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  };

  html += makeSection('🚨 Critical — Expiring in ≤15 days', critical, 'red');
  html += makeSection('⚠️ Warning — Expiring in ≤30 days', warning, 'warn');
  html += makeSection('📋 Notice — Expiring in ≤60 days', notice, 'notice');

  if (!html) html = `<div class="card" style="text-align:center;padding:40px;color:var(--green)">
    <div style="font-size:48px;margin-bottom:12px">✅</div>
    <div style="font-size:18px;font-weight:700">All visas are current!</div>
    <div style="font-size:14px;color:var(--text3);margin-top:6px">No visas expiring in the next 60 days.</div>
  </div>`;

  container.innerHTML = html;
}

function renderVisaHistory() {
  document.getElementById('visa-history-tbody').innerHTML = db.visaHistory.map(h => `
    <tr>
      <td style="font-weight:600">${h.emp}</td>
      <td><span class="visa-type-badge ${getVisaTypeClass(h.type)}">${h.type}</span></td>
      <td class="td-muted">${h.oldExpiry}</td>
      <td style="color:var(--green);font-weight:600">${h.newExpiry}</td>
      <td class="td-muted">${h.renewedOn}</td>
      <td class="td-muted">${h.renewedBy}</td>
      <td class="td-muted" style="font-size:12px">${h.notes}</td>
    </tr>`).join('');
}

function filterVisas(val, type) {
  if (type === 'type') {
    filteredVisas = val ? db.visas.filter(v => v.type === val) : [...db.visas];
  } else if (type === 'status') {
    filteredVisas = db.visas.filter(v => {
      const d = daysUntil(v.expiry);
      if (val === 'active')   return d > 60;
      if (val === 'expiring') return d >= 0 && d <= 60;
      if (val === 'expired')  return d < 0;
      return true;
    });
  } else if (type === 'search') {
    filteredVisas = val ? db.visas.filter(v => v.emp.toLowerCase().includes(val.toLowerCase()) || v.visaNum.toLowerCase().includes(val.toLowerCase())) : [...db.visas];
  }
  renderVisaTable();
}

function showVisaDetail(id) {
  const v = db.visas.find(x => x.id === id);
  if (!v) return;
  activeVisaId = id;
  const days = daysUntil(v.expiry);
  const emp = db.employees.find(e => e.id === v.empId);

  document.getElementById('visa-detail-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:24px">
      <div class="avatar" style="background:${avatarColor(v.empId)};width:60px;height:60px;font-size:22px;flex-shrink:0">${initials(v.emp)}</div>
      <div>
        <div style="font-size:20px;font-weight:700;font-family:'DM Serif Display',serif">${v.emp}</div>
        <div style="color:var(--text3);font-size:13px">${v.nationality} · ${emp ? emp.dept + ' · ' + emp.title : ''}</div>
        <div style="margin-top:6px;display:flex;gap:6px">${getVisaBadge(days)} ${getDaysPill(days)}</div>
      </div>
      <div style="margin-left:auto;font-size:32px">${countryFlag(v.country)}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px">
      ${[
        ['Visa Type', `<span class="visa-type-badge ${getVisaTypeClass(v.type)}">${v.type}</span>`],
        ['Host Country', v.country],
        ['Visa Number', `<span class="font-mono">${v.visaNum}</span>`],
        ['Passport Number', `<span class="font-mono">${v.passportNum}</span>`],
        ['Issue Date', v.issue],
        ['Expiry Date', `<strong style="color:${days<=15?'var(--red)':days<=30?'var(--yellow)':'var(--text)'}">${v.expiry}</strong>`],
        ['Passport Expiry', v.passportExp],
        ['Sponsor / Company', v.sponsor],
        ['Days Remaining', `<strong style="color:${days<=15?'var(--red)':days<=30?'var(--yellow)':'var(--green)'}">${days >= 0 ? days + ' days' : 'EXPIRED'}</strong>`],
        ['Email', emp ? emp.email : '—'],
      ].map(([l,v2]) => `<div style="background:var(--bg3);border-radius:var(--radius2);padding:12px">
        <div style="font-size:11px;color:var(--text3);font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px">${l}</div>
        <div>${v2}</div>
      </div>`).join('')}
    </div>
    ${v.notes ? `<div style="margin-top:14px;background:rgba(240,128,96,.08);border:1px solid rgba(240,128,96,.2);border-radius:var(--radius2);padding:12px;font-size:13px">
      <span style="color:var(--orange);font-weight:600">📌 Notes: </span>${v.notes}
    </div>` : ''}
    <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" onclick="openVisaNotifModal(${v.id});closeModal('visa-detail-modal')">📧 Send Reminder</button>
      <button class="btn btn-success btn-sm" onclick="renewVisa(${v.id});closeModal('visa-detail-modal')">↻ Mark Renewed</button>
    </div>`;

  document.getElementById('visa-renew-btn').onclick = () => { renewVisa(id); closeModal('visa-detail-modal'); };
  openModal('visa-detail-modal');
}

function renewVisa(id) {
  const v = db.visas.find(x => x.id === id);
  if (!v) return;
  const oldExpiry = v.expiry;
  const newExp = new Date(v.expiry);
  newExp.setFullYear(newExp.getFullYear() + 2);
  const newExpStr = newExp.toISOString().split('T')[0];
  v.expiry = newExpStr;
  v.issue = new Date().toISOString().split('T')[0];
  v.renewed = true;

  db.visaHistory.push({
    id: db.visaHistory.length+1,
    emp: v.emp, type: v.type,
    oldExpiry, newExpiry: newExpStr,
    renewedOn: new Date().toISOString().split('T')[0],
    renewedBy: 'Admin',
    notes: 'Manually marked as renewed'
  });

  renderVisaAlerts();
  renderNotifPanel();
  if (currentPage === 'visas') visaTab('expiring', null);
  toast(`${v.emp}'s visa renewed until ${newExpStr}`, 'success');
}

function openVisaNotifModal(id) {
  const v = db.visas.find(x => x.id === id);
  if (!v) return;
  activeVisaId = id;
  const days = daysUntil(v.expiry);

  const urgencyLine = days < 0
    ? `⚠️ URGENT: Your visa has already EXPIRED ${Math.abs(days)} days ago.`
    : days <= 15
    ? `🚨 CRITICAL: Your visa expires in only ${days} days.`
    : days <= 30
    ? `⚠️ WARNING: Your visa will expire in ${days} days.`
    : `📋 NOTICE: Your visa will expire in ${days} days.`;

  document.getElementById('notif-preview').textContent =
`Dear ${v.emp},

${urgencyLine}

Visa Details:
• Type: ${v.type}
• Country: ${v.country}
• Visa Number: ${v.visaNum}
• Expiry Date: ${v.expiry}
• Passport Number: ${v.passportNum}

Please contact the HR department immediately to initiate the renewal process. Failure to renew your visa in time may affect your employment and right to work.

Best regards,
HR Department — Acme Corporation`;

  openModal('visa-notif-modal');
}

function sendVisaNotif() {
  const v = db.visas.find(x => x.id === activeVisaId);
  const toEmp = document.getElementById('notif-to-emp').checked;
  const toHr  = document.getElementById('notif-to-hr').checked;
  const toMgr = document.getElementById('notif-to-mgr').checked;
  const targets = [toEmp?v.emp:'', toHr?'HR Dept':'', toMgr?'Manager':''].filter(Boolean).join(', ');
  closeModal('visa-notif-modal');
  toast(`✅ Reminder sent to: ${targets}`, 'success');
}

function addVisaRecord() {
  const empId = parseInt(document.getElementById('va-emp').value);
  const emp = db.employees.find(e => e.id === empId);
  const expiry = document.getElementById('va-expiry').value;
  const issue  = document.getElementById('va-issue').value;
  if (!emp || !expiry || !issue) { toast('Please fill required fields','error'); return; }

  db.visas.push({
    id: db.visas.length+1,
    empId, emp: emp.name,
    nationality: document.getElementById('va-nationality').value || '—',
    type: document.getElementById('va-type').value,
    visaNum: document.getElementById('va-num').value,
    country: document.getElementById('va-country').value,
    issue, expiry,
    passportNum: document.getElementById('va-passport').value,
    passportExp: document.getElementById('va-passport-exp').value,
    sponsor: document.getElementById('va-sponsor').value,
    notes: document.getElementById('va-notes').value,
    renewed: false,
  });

  filteredVisas = [...db.visas];
  renderVisaAlerts();
  renderNotifPanel();
  toast(`Visa record added for ${emp.name}!`, 'success');
  visaTab('all', null);
}

function previewDaysLeft() {
  const expiry = document.getElementById('va-expiry').value;
  if (!expiry) return;
  const days = daysUntil(expiry);
  const preview = document.getElementById('va-preview');
  preview.style.display = '';
  preview.innerHTML = `Days until expiry: ${getDaysPill(days)} &nbsp; Status: ${getVisaBadge(days)}`;
}
