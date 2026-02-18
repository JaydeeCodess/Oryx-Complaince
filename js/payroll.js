// ═══════════════════════════════════════════════════════════════
// PAYROLL
// ═══════════════════════════════════════════════════════════════
function payTab(tab, btn) {
  ['overview','payslip','run'].forEach(t => document.getElementById('pay-'+t).style.display = 'none');
  document.getElementById('pay-'+tab).style.display = '';
  document.querySelectorAll('#page-payroll .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelectorAll('#page-payroll .tab')[['overview','payslip','run'].indexOf(tab)]?.classList.add('active');
}

function renderPayroll() {
  const tbody = document.getElementById('pay-tbody');
  tbody.innerHTML = db.payroll.slice(0,20).map(p => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar" style="background:${avatarColor(p.id)}">${initials(p.name)}</div>
          <span style="font-weight:500">${p.name}</span>
        </div>
      </td>
      <td class="td-muted">${p.dept}</td>
      <td>$${p.basic.toLocaleString()}</td>
      <td style="color:var(--green)">+$${p.allowance.toLocaleString()}</td>
      <td style="color:var(--red)">-$${p.deduction.toLocaleString()}</td>
      <td><strong style="color:var(--accent3)">$${p.net.toLocaleString()}</strong></td>
      <td><span class="badge badge-green">Paid</span></td>
    </tr>`).join('');
}

function showPayslip() {
  const empName = document.getElementById('slip-emp-sel').value;
  const month = document.getElementById('slip-month-sel').value;
  const container = document.getElementById('payslip-display');
  if (!empName) { container.innerHTML = ''; return; }
  const p = db.payroll.find(x => x.name === empName);
  const emp = db.employees.find(e => e.name === empName);
  if (!p || !emp) return;
  container.innerHTML = `
    <div class="payslip">
      <div class="payslip-header">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <div style="font-family:'DM Serif Display',serif;font-size:26px;margin-bottom:4px">HRS</div>
            <div style="opacity:.8;font-size:13px">Acme Corporation</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:13px;opacity:.8">Payslip</div>
            <div style="font-size:16px;font-weight:700">${month}</div>
          </div>
        </div>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,.2)">
          <div style="font-size:18px;font-weight:700">${p.name}</div>
          <div style="opacity:.8;font-size:13px">${emp.title} · ${emp.dept} · ${emp.nid}</div>
        </div>
      </div>
      <div class="payslip-body">
        <div style="font-size:12px;font-weight:600;color:var(--text3);letter-spacing:1px;text-transform:uppercase;margin-bottom:10px">Earnings</div>
        <div class="payslip-row"><span>Basic Salary</span><span>$${p.basic.toLocaleString()}</span></div>
        <div class="payslip-row"><span>Housing Allowance</span><span style="color:var(--green)">+$${Math.round(p.basic*0.1).toLocaleString()}</span></div>
        <div class="payslip-row"><span>Transport Allowance</span><span style="color:var(--green)">+$${Math.round(p.basic*0.05).toLocaleString()}</span></div>
        <div style="font-size:12px;font-weight:600;color:var(--text3);letter-spacing:1px;text-transform:uppercase;margin:14px 0 10px">Deductions</div>
        <div class="payslip-row"><span>Income Tax</span><span style="color:var(--red)">-$${Math.round(p.basic*0.12).toLocaleString()}</span></div>
        <div class="payslip-row"><span>Social Security</span><span style="color:var(--red)">-$${Math.round(p.basic*0.04).toLocaleString()}</span></div>
        <div class="payslip-row"><span>Health Insurance</span><span style="color:var(--red)">-$${Math.round(p.basic*0.02).toLocaleString()}</span></div>
        <div style="border-top:2px solid var(--border);margin-top:12px">
          <div class="payslip-total"><span>Net Pay</span><span>$${p.net.toLocaleString()}</span></div>
        </div>
      </div>
    </div>
    <div style="margin-top:12px;display:flex;gap:10px">
      <button class="btn btn-primary btn-sm" onclick="toast('Payslip downloaded!','success')">⬇ Download PDF</button>
      <button class="btn btn-secondary btn-sm" onclick="toast('Payslip emailed to '+emp.email,'info')">✉ Email Payslip</button>
    </div>`;
}

function runPayroll() {
  toast('Payroll processed successfully for 142 employees!','success');
}
