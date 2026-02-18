// ═══════════════════════════════════════════════════════════════
// DEPARTMENTS
// ═══════════════════════════════════════════════════════════════
function renderDepts() {
  const grid = document.getElementById('dept-cards');
  grid.innerHTML = db.departments.map((d,i) => `
    <div class="card" style="border-top:3px solid ${avatarColor(i)}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
        <div>
          <div style="font-size:17px;font-weight:700;font-family:'DM Serif Display',serif">${d.name}</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">${d.desc}</div>
        </div>
        <div style="font-size:28px;font-weight:700;color:${avatarColor(i)};font-family:'DM Serif Display',serif">${d.count}</div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:14px">
        <span style="color:var(--text3)">Manager</span>
        <span style="font-weight:500">${d.manager}</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${d.count/142*100}%;background:${avatarColor(i)}"></div></div>
      <div style="font-size:11px;color:var(--text3);margin-top:6px">${d.count} of 142 employees</div>
      <div style="display:flex;gap:8px;margin-top:14px">
        <button class="btn btn-secondary btn-sm" onclick="viewDeptEmps(${d.id})">View Employees</button>
        <button class="btn btn-danger btn-sm" onclick="deleteDept(${d.id})">Delete</button>
      </div>
    </div>`).join('');
}

function addDept() {
  const name = document.getElementById('nd-name').value.trim();
  if (!name) { toast('Department name required','error'); return; }
  db.departments.push({
    id: db.departments.length+1,
    name,
    manager: document.getElementById('nd-mgr').value || 'Unassigned',
    count: 0,
    desc: document.getElementById('nd-desc').value,
  });
  closeModal('dept-modal');
  renderDepts();
  toast(name + ' department created!','success');
  document.getElementById('nd-name').value = '';
  document.getElementById('nd-desc').value = '';
}

function deleteDept(id) {
  if (!confirm('Delete this department?')) return;
  db.departments = db.departments.filter(d => d.id !== id);
  renderDepts();
  toast('Department deleted','error');
}

function viewDeptEmps(id) {
  const dept = db.departments.find(d => d.id === id);
  filteredEmps = db.employees.filter(e => e.dept === dept.name);
  nav('employees', document.querySelectorAll('.nav-item')[4]);
  empTab('list', null);
}

// ═══════════════════════════════════════════════════════════════
// BRANCHES
// ═══════════════════════════════════════════════════════════════
function renderBranches() {
  const grid = document.getElementById('branch-cards');
  grid.innerHTML = db.branches.map((b,i) => `
    <div class="card" style="border-left:3px solid ${avatarColor(i+2)}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
        <div>
          <div style="font-size:17px;font-weight:700;font-family:'DM Serif Display',serif">${b.name}</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">${b.address}</div>
        </div>
        <div style="font-size:28px;font-weight:700;color:${avatarColor(i+2)};font-family:'DM Serif Display',serif">${b.count}</div>
      </div>
      <div style="font-size:13px;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
        <div><span style="color:var(--text3)">Phone: </span>${b.phone}</div>
        <div><span style="color:var(--text3)">Email: </span>${b.email}</div>
        <div><span style="color:var(--text3)">Manager: </span>${b.manager}</div>
        <div><span style="color:var(--text3)">Employees: </span>${b.count}</div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-secondary btn-sm" onclick="">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteBranch(${b.id})">Delete</button>
      </div>
    </div>`).join('');
}

function addBranch() {
  const name = document.getElementById('nb-name').value.trim();
  if (!name) { toast('Branch name required','error'); return; }
  db.branches.push({
    id: db.branches.length+1,
    name,
    phone: document.getElementById('nb-phone').value,
    email: document.getElementById('nb-email').value,
    address: document.getElementById('nb-addr').value,
    manager: document.getElementById('nb-mgr').value || 'Unassigned',
    count: 0,
  });
  closeModal('branch-modal');
  renderBranches();
  toast(name + ' created!','success');
}

function deleteBranch(id) {
  if (!confirm('Delete this branch?')) return;
  db.branches = db.branches.filter(b => b.id !== id);
  renderBranches();
  toast('Branch deleted','error');
}
