// Global State
let employees = [];
let editingId = null;

// DOM Elements
const form = document.getElementById('payrollForm');
const tableBody = document.getElementById('payrollTbody');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

// Summary Elements
const sumEmployees = document.getElementById('sumEmployees');
const sumGross = document.getElementById('sumGross');
const sumDed = document.getElementById('sumDed');
const sumNet = document.getElementById('sumNet');

// Inputs
const empNameInput = document.getElementById('empName');
const hoursInput = document.getElementById('hours');
const rateInput = document.getElementById('rate');
const taxInput = document.getElementById('tax');
const otherDedInput = document.getElementById('otherDed');

// Event Listeners
form.addEventListener('submit', handleFormSubmit);
resetBtn.addEventListener('click', resetForm);
clearAllBtn.addEventListener('click', clearAllData);
tableBody.addEventListener('click', handleTableActions);

/**
 * Handles form submission for both adding and editing employees.
 */
function handleFormSubmit(e) {
  e.preventDefault();

  const name = empNameInput.value.trim();
  const hours = parseFloat(hoursInput.value) || 0;
  const rate = parseFloat(rateInput.value) || 0;
  const taxPercent = parseFloat(taxInput.value) || 0;
  const otherDed = parseFloat(otherDedInput.value) || 0;

  if (!name) return;

  // Computations
  const gross = hours * rate;
  const taxDeduction = gross * (taxPercent / 100);
  const netPay = gross - taxDeduction - otherDed;

  const employeeData = {
    id: editingId ? editingId : Date.now().toString(), // Use timestamp as simple ID
    name,
    hours,
    rate,
    taxPercent,
    otherDed,
    gross,
    taxDeduction,
    netPay
  };

  if (editingId) {
    // Update existing
    updateEmployee(employeeData);
  } else {
    // Add new
    addEmployee(employeeData);
  }

  resetForm();
  updateSummary();
}

/**
 * Adds a new employee to the list and table.
 */
function addEmployee(employee) {
  employees.push(employee);
  renderRow(employee);
}

/**
 * Updates an existing employee in the list and DOM.
 */
function updateEmployee(updatedEmployee) {
  const index = employees.findIndex(emp => emp.id === updatedEmployee.id);
  if (index !== -1) {
    employees[index] = updatedEmployee;
    
    // Re-render the specific row
    const row = document.querySelector(`tr[data-id="${updatedEmployee.id}"]`);
    if (row) {
      row.innerHTML = getRowHTML(updatedEmployee);
    }
  }
}

/**
 * Generates HTML for a table row.
 */
function getRowHTML(emp, index) {
  
  const displayIndex = employees.findIndex(e => e.id === emp.id) + 1;

  return `
    <td>${displayIndex}</td>
    <td>${emp.name}</td>
    <td>${emp.hours.toFixed(2)}</td>
    <td>${emp.rate.toFixed(2)}</td>
    <td>${formatCurrency(emp.gross)}</td>
    <td>${formatCurrency(emp.taxDeduction)}</td>
    <td>${formatCurrency(emp.otherDed)}</td>
    <td>${formatCurrency(emp.netPay)}</td>
    <td>
      <button class="secondary" onclick="startEdit('${emp.id}')">Edit</button>
      <button class="secondary" style="background:var(--danger); border-color:var(--danger)" onclick="deleteEmployee('${emp.id}')">Delete</button>
    </td>
  `;
}

/**
 * Renders a single row to the table.
 */
function renderRow(emp) {
  const tr = document.createElement('tr');
  tr.setAttribute('data-id', emp.id);
  tr.innerHTML = getRowHTML(emp);
  tableBody.appendChild(tr);
  refreshRowNumbers(); // Update # column for all rows
}
 

/**
 * Prepares the form for editing an employee.
 */
function startEdit(id) {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;

  editingId = id;
  
  empNameInput.value = emp.name;
  hoursInput.value = emp.hours;
  rateInput.value = emp.rate;
  taxInput.value = emp.taxPercent;
  otherDedInput.value = emp.otherDed;

  submitBtn.textContent = "Update Payroll";
  submitBtn.style.background = "linear-gradient(135deg, #a78bfa, #6ee7ff)";
}

/**
 * Deletes an employee.
 */
function deleteEmployee(id) {
  if(!confirm("Are you sure you want to delete this record?")) return;
  
  employees = employees.filter(e => e.id !== id);
  const row = document.querySelector(`tr[data-id="${id}"]`);
  if (row) {
    row.remove();
  }
  refreshRowNumbers();
  updateSummary();
  
  // If we deleted the item currently being edited, reset the form
  if (editingId === id) {
    resetForm();
  }
}

/**
 * Clears all data.
 */
function clearAllData() {
  if (employees.length === 0) return;
  if (!confirm("Delete all records?")) return;

  employees = [];
  tableBody.innerHTML = '';
  resetForm();
  updateSummary();
}

/**
 * Resets the form to default state.
 */
function resetForm() {
  editingId = null;
  form.reset();
  
  submitBtn.textContent = "Add Payroll";
  submitBtn.style.background = ""; // Revert to CSS default
}

/**
 * Updates the summary cards.
 */
function updateSummary() {
  const totalEmployees = employees.length;
  const totalGross = employees.reduce((sum, emp) => sum + emp.gross, 0);
  const totalDed = employees.reduce((sum, emp) => sum + emp.taxDeduction + emp.otherDed, 0);
  const totalNet = employees.reduce((sum, emp) => sum + emp.netPay, 0);

  sumEmployees.textContent = totalEmployees;
  sumGross.textContent = formatCurrency(totalGross);
  sumDed.textContent = formatCurrency(totalDed);
  sumNet.textContent = formatCurrency(totalNet);
}

/**
 * Utility: Update row numbers (# column).
 */
function refreshRowNumbers() {
  const rows = tableBody.querySelectorAll('tr');
  rows.forEach((row, index) => {
    const numCell = row.querySelector('.row-num');
    if (numCell) numCell.textContent = index + 1;
  });
}

/**
 * Utility: Format number as currency (PHP).
 */
function formatCurrency(amount) {
  return '₱' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
