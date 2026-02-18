// ═══════════════════════════════════════════════════════════════
// CORE UI
// ═══════════════════════════════════════════════════════════════
let currentPage = 'dashboard';
let empCurrentPage = 1;
const EMP_PER_PAGE = 15;
let filteredEmps = [];
let calYear = 2025, calMonthIdx = 6; // July = 6

function nav(page, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (btn) btn.classList.add('active');
  currentPage = page;

  const titles = {
    dashboard:'Dashboard', employees:'Employees', departments:'Departments',
    branches:'Branches', attendance:'Attendance', leaves:'Leave Requests',
    payroll:'Payroll', calendar:'Calendar', settings:'Settings', visas:'Visa Tracker'
  };
  const actions = {
    dashboard:null, employees:'＋ New Employee', departments:'＋ New Department',
    branches:'＋ New Branch', attendance:null, leaves:'＋ New Request',
    payroll:null, calendar:'＋ Add Event', settings:null
  };
  const actionFns = {
    employees: () => empTab('add', null),
    departments: () => openModal('dept-modal'),
    branches: () => openModal('branch-modal'),
    leaves: () => leaveTab('apply', null),
    calendar: () => openModal('event-modal'),
  };

  document.getElementById('topbar-title').textContent = titles[page] || page;
  document.getElementById('topbar-bc').textContent = 'HRS / ' + (titles[page] || page);
  const btn2 = document.getElementById('topbar-action');

  if (page === 'visas') {
    btn2.textContent = '＋ Add Visa Record';
    btn2.style.display = '';
    btn2.onclick = () => visaTab('add', null);
  } else if (actions[page]) {
    btn2.textContent = actions[page];
    btn2.style.display = '';
    btn2.onclick = actionFns[page] || null;
  } else {
    btn2.style.display = 'none';
  }

  renderPage(page);
}

function renderPage(page) {
  if (page === 'employees') renderEmployees();
  if (page === 'departments') renderDepts();
  if (page === 'branches') renderBranches();
  if (page === 'attendance') renderAttendance();
  if (page === 'leaves') renderLeaves();
  if (page === 'payroll') renderPayroll();
  if (page === 'calendar') renderCalendar();
  if (page === 'visas') { filteredVisas = [...db.visas]; visaTab('all', null); }
}

function toast(msg, type='info', icon='') {
  const el = document.getElementById('toast');
  el.className = 'show ' + type;
  el.textContent = (icon || (type==='success'?'✓':type==='error'?'✕':'ℹ')) + ' ' + msg;
  setTimeout(() => el.className = '', 3000);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function doLogin() {
  const email = document.getElementById('login-email').value;
  const pass = document.getElementById('login-pass').value;
  if (!email || !pass) { toast('Please enter email and password','error'); return; }
  document.getElementById('login-page').style.display = 'none';
  toast('Welcome back, Admin!','success','👋');
  filteredEmps = [...db.employees];
  initDashboard();
}

function doLogout() {
  document.getElementById('login-page').style.display = 'flex';
  toast('Signed out successfully','info');
}

function topbarAction() {}

function globalSearch(val) {
  if (!val) return;
  filteredEmps = db.employees.filter(e =>
    e.name.toLowerCase().includes(val.toLowerCase()) ||
    e.email.toLowerCase().includes(val.toLowerCase()) ||
    e.dept.toLowerCase().includes(val.toLowerCase())
  );
  if (currentPage === 'employees') renderEmpTable();
}

// Note: toggleNotifPanel, closeNotifPanel, and markAllRead are defined in visa.js
