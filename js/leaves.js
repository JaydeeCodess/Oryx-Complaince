// ═══════════════════════════════════════════════════════════════
// LEAVES
// ═══════════════════════════════════════════════════════════════
function leaveTab(tab, btn) {
  ['pending','all','apply','types'].forEach(t => document.getElementById('leave-'+t).style.display = 'none');
  document.getElementById('leave-'+tab).style.display = '';
  document.querySelectorAll('#page-leaves .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelectorAll('#page-leaves .tab')[['pending','all','apply','types'].indexOf(tab)]?.classList.add('active');
  if (tab === 'types') renderLeaveTypes();
}

function renderLeaves() {
  const pending = db.leaves.filter(l => l.status === 'pending');
  document.getElementById('leave-pending-tbody').innerHTML = pending.map(l => `
    <tr>
      <td><div style="font-weight:600">${l.emp}</div></td>
      <td><span class="badge badge-blue">${l.type}</span></td>
      <td>${l.from}</td><td>${l.to}</td>
      <td>${l.days} day${l.days>1?'s':''}</td>
      <td class="td-muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.reason}</td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="btn btn-success btn-sm" onclick="approveLeave(${l.id})">✓ Approve</button>
          <button class="btn btn-danger btn-sm" onclick="rejectLeave(${l.id})">✕ Reject</button>
        </div>
      </td>
    </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:24px">No pending requests</td></tr>';

  const statusMap = {pending:'yellow', approved:'green', rejected:'red'};
  document.getElementById('leave-all-tbody').innerHTML = db.leaves.map(l => `
    <tr>
      <td><div style="font-weight:600">${l.emp}</div></td>
      <td><span class="badge badge-blue">${l.type}</span></td>
      <td>${l.from}</td><td>${l.to}</td>
      <td>${l.days}d</td>
      <td><span class="badge badge-${statusMap[l.status]}">${l.status}</span></td>
      <td class="td-muted">${l.approved_by || '—'}</td>
    </tr>`).join('');

  updatePendingBadge();
}

function approveLeave(id) {
  const l = db.leaves.find(x => x.id === id);
  if (l) { l.status = 'approved'; l.approved_by = 'Admin'; }
  renderLeaves();
  initDashboard();
  toast('Leave approved for ' + l.emp, 'success');
}

function rejectLeave(id) {
  const l = db.leaves.find(x => x.id === id);
  if (l) { l.status = 'rejected'; l.approved_by = 'Admin'; }
  renderLeaves();
  initDashboard();
  toast('Leave rejected','error');
}

function updatePendingBadge() {
  const n = db.leaves.filter(l => l.status === 'pending').length;
  document.getElementById('pending-badge').textContent = n;
  document.getElementById('pending-count').textContent = n;
}

function submitLeave() {
  const type = document.getElementById('lr-type').value;
  const emp = document.getElementById('lr-emp').value;
  const from = document.getElementById('lr-from').value;
  const to = document.getElementById('lr-to').value;
  if (!from || !to || !emp) { toast('Please fill required fields','error'); return; }
  const days = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
  db.leaves.push({id: db.leaves.length+1, emp, type, from, to, days, reason: document.getElementById('lr-reason').value, status:'pending', approved_by:''});
  toast('Leave request submitted!','success');
  leaveTab('pending', null);
}

function renderLeaveTypes() {
  const colors = {blue:'badge-blue',red:'badge-red',orange:'badge-orange',purple:'badge-purple',green:'badge-green',gray:'badge-gray'};
  document.getElementById('leave-type-cards').innerHTML = db.leaveTypes.map((t,i) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
        <div style="font-size:16px;font-weight:700;font-family:'DM Serif Display',serif">${t.name}</div>
        <div style="font-size:24px;font-weight:700;color:${avatarColor(i)};font-family:'DM Serif Display',serif">${t.days}d</div>
      </div>
      <div style="font-size:13px;color:var(--text3);margin-bottom:12px">${t.desc}</div>
      <span class="badge ${colors[t.color]||'badge-gray'}">${t.days} days allowed</span>
    </div>`).join('');
}
