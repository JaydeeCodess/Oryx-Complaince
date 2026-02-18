// ═══════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════
let mySignIn = null, mySignOut = null;

function initDashboard() {
  const now = new Date();
  document.getElementById('today-date').textContent = now.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

  renderVisaAlerts();
  renderNotifPanel();

  // Weekly chart
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const data = [130,135,128,138,126,0,0];
  const chart = document.getElementById('weekly-chart');
  chart.innerHTML = data.map((d,i) => `
    <div class="bar-col">
      <div class="bar" style="height:${d ? (d/142*100)+'%' : '4px'};background:${d>0?'var(--accent)':'var(--bg4)'}"></div>
      <div class="bar-label">${days[i]}</div>
    </div>`).join('');

  // Dash leaves
  const pending = db.leaves.filter(l => l.status === 'pending');
  const leaveEl = document.getElementById('dash-leaves');
  if (pending.length === 0) {
    leaveEl.innerHTML = '<div style="color:var(--text3);font-size:14px;padding:10px 0">No pending requests</div>';
  } else {
    leaveEl.innerHTML = pending.map(l => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
        <div>
          <div style="font-size:14px;font-weight:600">${l.emp}</div>
          <div style="font-size:12px;color:var(--text3)">${l.type} · ${l.days} day${l.days>1?'s':''} · ${l.from}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-success btn-sm" onclick="approveLeave(${l.id})">✓</button>
          <button class="btn btn-danger btn-sm" onclick="rejectLeave(${l.id})">✕</button>
        </div>
      </div>`).join('');
  }

  // Upcoming events
  const evEl = document.getElementById('dash-events');
  evEl.innerHTML = db.events.map(e => {
    const colors = {holiday:'red',meeting:'blue',event:'green',other:'gray'};
    return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
      <span class="badge badge-${colors[e.type]||'gray'}">${e.type}</span>
      <div>
        <div style="font-size:14px;font-weight:600">${e.title}</div>
        <div style="font-size:12px;color:var(--text3)">${e.start}${e.end && e.end!==e.start ? ' → '+e.end : ''}</div>
      </div>
    </div>`;
  }).join('');

  // Dept breakdown
  const deptEl = document.getElementById('dept-breakdown');
  deptEl.innerHTML = db.departments.map((d,i) => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
        <span>${d.name}</span><span style="color:var(--text3)">${d.count} emp</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${(d.count/142*100)}%;background:${avatarColor(i)}"></div></div>
    </div>`).join('');

  // Set today's date input for attendance
  document.getElementById('att-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('rep-from').value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  document.getElementById('rep-to').value = now.toISOString().split('T')[0];

  populateEmpSelects();
}

function selfSignIn() {
  if (mySignIn) return;
  mySignIn = new Date();
  document.getElementById('signin-time').textContent = mySignIn.toTimeString().slice(0,5);
  document.getElementById('sign-in-btn').disabled = true;
  document.getElementById('sign-out-btn').disabled = false;
  document.getElementById('my-status').innerHTML = '<span class="badge badge-green">Present</span>';
  toast('Signed in at ' + mySignIn.toTimeString().slice(0,5), 'success');
}

function selfSignOut() {
  if (!mySignIn || mySignOut) return;
  mySignOut = new Date();
  document.getElementById('signout-time').textContent = mySignOut.toTimeString().slice(0,5);
  document.getElementById('sign-out-btn').disabled = true;
  const diff = Math.round((mySignOut - mySignIn) / 60000);
  const h = Math.floor(diff/60), m = diff%60;
  document.getElementById('duration-disp').textContent = `${h}h ${m}m`;
  toast('Signed out. Duration: ' + h + 'h ' + m + 'm', 'info');
}

function populateEmpSelects() {
  const selects = ['nd-mgr','nb-mgr','lr-emp','slip-emp-sel'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const base = id === 'slip-emp-sel' ? '<option value="">Select Employee…</option>' : '<option value="">None</option>';
    el.innerHTML = base + db.employees.map(e => `<option>${e.name}</option>`).join('');
  });
  const lrEmp = document.getElementById('lr-emp');
  if (lrEmp) lrEmp.innerHTML = db.employees.map(e => `<option>${e.name}</option>`).join('');
  const repEmp = document.getElementById('rep-emp');
  if (repEmp) repEmp.innerHTML = '<option value="">All Employees</option>' + db.employees.map(e => `<option>${e.name}</option>`).join('');
  // Visa add employee select
  const vaEmp = document.getElementById('va-emp');
  if (vaEmp) vaEmp.innerHTML = db.employees.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
}
