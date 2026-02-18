// ═══════════════════════════════════════════════════════════════
// ATTENDANCE
// ═══════════════════════════════════════════════════════════════
function attTab(tab, btn) {
  ['overview','daily','report'].forEach(t => document.getElementById('att-'+t).style.display = 'none');
  document.getElementById('att-'+tab).style.display = '';
  document.querySelectorAll('#page-attendance .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelectorAll('#page-attendance .tab')[['overview','daily','report'].indexOf(tab)]?.classList.add('active');
}

function renderAttendance() {
  const tbody = document.getElementById('att-tbody');
  tbody.innerHTML = db.attendance.map(a => `
    <tr>
      <td>${a.date}</td>
      <td><strong>${a.attended}</strong> / 142</td>
      <td style="color:var(--green)">${a.on_time}</td>
      <td style="color:var(--yellow)">${a.late}</td>
      <td style="color:var(--red)">${a.missed}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="progress-bar" style="width:80px"><div class="progress-fill" style="width:${(a.attended/142*100).toFixed(0)}%;background:var(--green)"></div></div>
          <span style="font-size:12px;color:var(--text3)">${(a.attended/142*100).toFixed(0)}%</span>
        </div>
      </td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="viewDayAtt('${a.date}')">View</button>
      </td>
    </tr>`).join('');
}

function loadDailyAtt() {
  const date = document.getElementById('att-date').value;
  const container = document.getElementById('daily-att-table');
  container.innerHTML = `
    <table><thead><tr><th>Employee</th><th>Department</th><th>Status</th><th>Sign In</th><th>Notes</th></tr></thead>
    <tbody>${db.employees.slice(0,20).map(e => `
      <tr>
        <td>${e.name}</td>
        <td class="td-muted">${e.dept}</td>
        <td>
          <select class="form-select" style="width:120px;padding:6px 10px;font-size:13px" id="status-${e.id}">
            <option value="on_time">On Time</option>
            <option value="late">Late</option>
            <option value="missed">Absent</option>
            <option value="leave">On Leave</option>
          </select>
        </td>
        <td><input type="time" class="form-input" style="width:110px;padding:6px 10px;font-size:13px" id="signin-${e.id}" value="09:${Math.floor(Math.random()*15).toString().padStart(2,'0')}"></td>
        <td><input class="form-input" style="font-size:13px;padding:6px 10px" placeholder="Notes…" id="notes-${e.id}"></td>
      </tr>`).join('')}
    </tbody></table>`;
}

function saveDailyAtt() {
  const date = document.getElementById('att-date').value;
  if (!date) { toast('Select a date first','error'); return; }
  toast('Attendance saved for ' + date, 'success');
  db.attendance.unshift({date, attended:138, on_time:125, late:13, missed:4});
  renderAttendance();
}

function viewDayAtt(date) {
  toast('Viewing attendance for ' + date, 'info');
  attTab('daily', null);
  document.getElementById('att-date').value = date;
  loadDailyAtt();
}

function genReport() {
  const from = document.getElementById('rep-from').value;
  const to = document.getElementById('rep-to').value;
  const dept = document.getElementById('rep-dept').value;
  const out = document.getElementById('report-output');
  out.innerHTML = `
    <div class="card">
      <div class="section-title mb-4">Attendance Report: ${from} → ${to} ${dept ? '· '+dept : ''}</div>
      <div class="stat-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
        <div class="stat-card green" style="padding:16px"><div class="stat-label">Total Days</div><div class="stat-value" style="font-size:24px">${Math.round((new Date(to)-new Date(from))/(86400000))+1}</div></div>
        <div class="stat-card blue" style="padding:16px"><div class="stat-label">Avg Present</div><div class="stat-value" style="font-size:24px">131</div></div>
        <div class="stat-card yellow" style="padding:16px"><div class="stat-label">Avg Late</div><div class="stat-value" style="font-size:24px">11</div></div>
        <div class="stat-card red" style="padding:16px"><div class="stat-label">Avg Absent</div><div class="stat-value" style="font-size:24px">9</div></div>
      </div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Employee</th><th>Present</th><th>Late</th><th>Absent</th><th>On Leave</th><th>Rate</th></tr></thead>
          <tbody>${db.employees.slice(0,10).map(e => {
            const p = 18+Math.floor(Math.random()*4);
            const l = Math.floor(Math.random()*3);
            const a = Math.floor(Math.random()*2);
            return `<tr><td>${e.name}</td><td style="color:var(--green)">${p}</td><td style="color:var(--yellow)">${l}</td><td style="color:var(--red)">${a}</td><td>0</td><td>${Math.round(p/(p+l+a)*100)}%</td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <div style="margin-top:16px">
        <button class="btn btn-secondary btn-sm" onclick="toast('Report exported to CSV','success')">⬇ Export CSV</button>
      </div>
    </div>`;
}
