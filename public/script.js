// script.js

// Helper to call API
const api = (path, opts={}) => fetch(path, opts).then(r => r.json());

// Get today's date in YYYY-MM-DD
const todayISO = () => new Date().toISOString().split("T")[0];

// Show alert messages
function showAlert(html, type='warning') {
  document.getElementById('alertBox').innerHTML = `<div class="alert alert-${type}">${html}</div>`;
}

// Load bills from backend
async function loadBills() {
  const bills = await api('/bills');
  renderBills(bills || []);
}

// Render bills in the table
function renderBills(bills) {
  const tbody = document.getElementById('billTable');
  tbody.innerHTML = '';
  const today = todayISO();
  let alerts = [];

  if (bills.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No bills yet</td></tr>`;
  } else {
    bills.sort((a,b) => a.date.localeCompare(b.date));
    for (const b of bills) {
      const tr = document.createElement('tr');

      tr.innerHTML = `
        <td>${b.name}</td>
        <td>₹${b.amount}</td>
        <td>${b.date}</td>
        <td><a href="https://paytm.com" target="_blank" class="btn btn-success btn-sm">Pay Now</a></td>
        <td><button class="btn btn-outline-danger btn-sm" onclick="deleteBill('${b.id}')">Delete</button></td>
      `;
      tbody.appendChild(tr);

      // Alerts for due or overdue bills
      if (b.date === today) alerts.push(`Due Today: ${b.name} — ₹${b.amount}`);
      if (b.date < today) alerts.push(`Overdue: ${b.name} — ₹${b.amount}`);
    }
  }

  if (alerts.length > 0) {
    showAlert(alerts.join('<br/>'), 'danger');
  } else {
    showAlert('No dues for today — you are clear ✔️', 'success');
  }
}

// Add a new bill
async function addBill() {
  const name = document.getElementById('billName').value.trim();
  const amount = document.getElementById('amount').value.trim();
  const date = document.getElementById('date').value;
  if (!name || !amount || !date) {
    alert('Please fill all fields');
    return;
  }

  await fetch('/bills', {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ name, amount, date })
  });

  // Clear input fields
  document.getElementById('billName').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('date').value = '';
  
  loadBills();
}

// Delete a bill
async function deleteBill(id) {
  await fetch('/bills/' + id, { method: 'DELETE' });
  loadBills();
}

// Event listener for Add button
document.getElementById('addBtn').addEventListener('click', addBill);

// Initial load of bills
loadBills();
