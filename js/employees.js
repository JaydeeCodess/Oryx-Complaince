// ═══════════════════════════════════════════════════════════════
// EMPLOYEES
// ═══════════════════════════════════════════════════════════════
function empTab(tab, btn) {
  ['list','grid','add'].forEach(t => {
    document.getElementById('emp-'+t+'-view').style.display = 'none';
  });
  document.getElementById('emp-'+tab+'-view').style.display = '';
  document.querySelectorAll('#page-employees .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const tabs = {'list':0,'grid':1,'add':2};
    document.querySelectorAll('#page-employees .tab')[tabs[tab]]?.classList.add('active');
  }
  if (tab === 'grid') renderEmpCards();
  if (tab === 'list') renderEmpTable();
  if (tab === 'add') goAddStep(1);
}

function renderEmployees() {
  filteredEmps = [...db.employees];
  renderEmpTable();
  renderEmpCards();
}

function renderEmpTable() {
  const start = (empCurrentPage - 1) * EMP_PER_PAGE;
  const page = filteredEmps.slice(start, start + EMP_PER_PAGE);
  const tbody = document.getElementById('emp-tbody');
  tbody.innerHTML = page.map((e,i) => `
    <tr onclick="showEmpDetail(${e.id})" style="cursor:pointer">
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar" style="background:${avatarColor(e.id)}">${initials(e.name)}</div>
          <div>
            <div style="font-weight:600;font-size:14px">${e.name}</div>
            <div style="font-size:12px;color:var(--text3)">${e.email}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-blue">${e.dept}</span></td>
      <td class="td-muted">${e.branch}</td>
      <td class="td-muted">${e.phone}</td>
      <td class="td-muted">${e.hire}</td>
      <td><span class="badge badge-green">${e.status}</span></td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();showEmpDetail(${e.id})">👁</button>
          <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();deleteEmp(${e.id})">🗑</button>
        </div>
      </td>
    </tr>`).join('');

  document.getElementById('emp-count-label').textContent = `${filteredEmps.length} employees`;
  document.getElementById('emp-page-info').textContent = `Showing ${start+1}–${Math.min(start+EMP_PER_PAGE, filteredEmps.length)} of ${filteredEmps.length}`;
}

function renderEmpCards() {
  const grid = document.getElementById('emp-cards');
  grid.innerHTML = db.employees.map(e => `
    <div class="emp-card" onclick="showEmpDetail(${e.id})">
      <div class="avatar" style="background:${avatarColor(e.id)};width:48px;height:48px;font-size:16px">${initials(e.name)}</div>
      <div class="emp-card-info">
        <div class="emp-card-name">${e.name}</div>
        <div class="emp-card-role">${e.title} · ${e.dept}</div>
        <div class="emp-card-meta">
          <span class="badge badge-blue" style="font-size:11px">${e.dept}</span>
          <span class="badge badge-gray" style="font-size:11px">${e.branch.split('-')[0].trim()}</span>
          <span class="badge badge-green" style="font-size:11px">Active</span>
        </div>
      </div>
    </div>`).join('');
}

function showEmpDetail(id) {
  const e = db.employees.find(x => x.id === id);
  if (!e) return;
  document.getElementById('emp-detail-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:24px">
      <div class="avatar" style="background:${avatarColor(e.id)};width:72px;height:72px;font-size:26px;flex-shrink:0">${initials(e.name)}</div>
      <div>
        <div style="font-size:22px;font-weight:700;font-family:'DM Serif Display',serif">${e.name}</div>
        <div style="color:var(--text3);font-size:14px">${e.title} · ${e.dept}</div>
        <div style="margin-top:6px"><span class="badge badge-green">Active</span></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px">
      ${[['Employee ID',e.nid],['Email',e.email],['Phone',e.phone],['Department',e.dept],['Branch',e.branch],['Hire Date',e.hire],['Salary','$'+e.salary.toLocaleString()+'/mo'],['Gender',e.gender]].map(([l,v])=>`
      <div style="background:var(--bg3);border-radius:var(--radius2);padding:12px">
        <div style="font-size:11px;color:var(--text3);font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px">${l}</div>
        <div style="font-weight:500">${v}</div>
      </div>`).join('')}
    </div>`;
  openModal('emp-detail-modal');
}

function deleteEmp(id) {
  if (!confirm('Are you sure you want to remove this employee?')) return;
  db.employees = db.employees.filter(e => e.id !== id);
  filteredEmps = filteredEmps.filter(e => e.id !== id);
  renderEmpTable();
  toast('Employee removed','error');
}

function empPage(dir) {
  const max = Math.ceil(filteredEmps.length / EMP_PER_PAGE);
  empCurrentPage = Math.max(1, Math.min(max, empCurrentPage + dir));
  renderEmpTable();
}

function filterEmployees(val, type) {
  if (type === 'dept') {
    filteredEmps = val ? db.employees.filter(e => e.dept === val) : [...db.employees];
  } else {
    filteredEmps = val ? db.employees.filter(e =>
      e.name.toLowerCase().includes(val.toLowerCase()) ||
      e.email.toLowerCase().includes(val.toLowerCase()) ||
      e.dept.toLowerCase().includes(val.toLowerCase())) : [...db.employees];
  }
  empCurrentPage = 1;
  renderEmpTable();
}

let currentAddStep = 1;

function goAddStep(step) {
  [1,2,3].forEach(s => {
    document.getElementById('add-panel-'+s).style.display = s === step ? '' : 'none';
    const stepEl = document.getElementById('add-step-'+s);
    stepEl.classList.remove('active','done');
    if (s === step) stepEl.classList.add('active');
    else if (s < step) stepEl.classList.add('done');
  });
  currentAddStep = step;
}

function toggleVisaFields() {
  const checked = document.getElementById('ne-needs-visa').checked;
  document.getElementById('ne-visa-fields').style.display = checked ? '' : 'none';
}

function checkPassportValidity() {
  const exp = document.getElementById('ne-passport-exp').value;
  const warn = document.getElementById('passport-warning');
  if (!exp) { warn.style.display = 'none'; return; }
  const days = Math.round((new Date(exp) - new Date()) / 86400000);
  warn.style.display = days < 180 ? '' : 'none';
}

function liveVisaPreview() {
  const expiry = document.getElementById('ne-visa-expiry').value;
  const preview = document.getElementById('ne-visa-preview');
  const content = document.getElementById('ne-visa-preview-content');
  if (!expiry) { preview.style.display = 'none'; return; }
  preview.style.display = '';
  const days = daysUntil(expiry);
  content.innerHTML = `${getDaysPill(days)} &nbsp; ${getVisaBadge(days)} &nbsp; <span style="font-size:12px;color:var(--text3)">Expires: ${expiry}</span>`;
}

function addEmployee() {
  const name = document.getElementById('ne-name').value.trim();
  const email = document.getElementById('ne-email').value.trim();
  if (!name || !email) { goAddStep(1); toast('Name and email are required','error'); return; }

  const newEmp = {
    id: db.employees.length + 1,
    name, email,
    phone: document.getElementById('ne-phone').value,
    dept: document.getElementById('ne-dept').value,
    branch: document.getElementById('ne-branch').value,
    title: document.getElementById('ne-title').value,
    hire: document.getElementById('ne-hire').value || new Date().toISOString().split('T')[0],
    salary: parseInt(document.getElementById('ne-salary').value) || 0,
    gender: document.getElementById('ne-gender').value,
    nationality: document.getElementById('ne-nationality').value || '—',
    dob: document.getElementById('ne-dob').value,
    nid: document.getElementById('ne-nid').value || 'EMP-' + String(db.employees.length+1).padStart(3,'0'),
    status: 'Active',
  };
  db.employees.push(newEmp);
  filteredEmps = [...db.employees];

  const needsVisa = document.getElementById('ne-needs-visa').checked;
  const visaExpiry = document.getElementById('ne-visa-expiry').value;
  const visaIssue  = document.getElementById('ne-visa-issue').value;
  let visaAdded = false;

  if (needsVisa && visaExpiry && visaIssue) {
    db.visas.push({
      id: db.visas.length + 1,
      empId: newEmp.id,
      emp: newEmp.name,
      nationality: document.getElementById('ne-nationality').value || '—',
      type: document.getElementById('ne-visa-type').value,
      visaNum: document.getElementById('ne-visa-num').value || 'PENDING',
      country: document.getElementById('ne-visa-country').value,
      issue: visaIssue,
      expiry: visaExpiry,
      passportNum: document.getElementById('ne-passport').value || '—',
      passportExp: document.getElementById('ne-passport-exp').value || '—',
      sponsor: document.getElementById('ne-visa-sponsor').value || 'Acme Corporation',
      notes: document.getElementById('ne-visa-notes').value,
      renewed: false,
    });
    filteredVisas = [...db.visas];
    renderVisaAlerts();
    renderNotifPanel();
    visaAdded = true;
  } else if (needsVisa && (!visaExpiry || !visaIssue)) {
    toast('Visa fields incomplete — employee saved without visa record', 'info');
  }

  ['ne-name','ne-email','ne-phone','ne-nid','ne-title','ne-addr','ne-dob',
   'ne-nationality','ne-emergency','ne-salary','ne-housing','ne-transport',
   'ne-contract-start','ne-contract-end','ne-passport','ne-passport-issue',
   'ne-passport-exp','ne-passport-country','ne-visa-num','ne-visa-sponsor',
   'ne-visa-issue','ne-visa-expiry','ne-labour','ne-labour-exp',
   'ne-insurance','ne-insurance-exp','ne-visa-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('ne-needs-visa').checked = false;
  document.getElementById('ne-visa-fields').style.display = 'none';
  document.getElementById('ne-visa-preview').style.display = 'none';
  document.getElementById('passport-warning').style.display = 'none';
  goAddStep(1);

  toast(`${name} added${visaAdded ? ' with visa record' : ''}!`, 'success');
  empTab('list', null);
  populateEmpSelects();
}
