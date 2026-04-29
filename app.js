const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const authForm = document.getElementById('authForm');
const authSubmit = document.getElementById('authSubmit');
const authMessage = document.getElementById('authMessage');
const dashboard = document.getElementById('dashboard');
const authSection = document.getElementById('auth-section');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');
const familyForm = document.getElementById('familyForm');
const familyList = document.getElementById('familyList');
const budgetForm = document.getElementById('budgetForm');
const summaryMonth = document.getElementById('summaryMonth');
const summaryDay = document.getElementById('summaryDay');
const taxForm = document.getElementById('taxForm');
const taxResult = document.getElementById('taxResult');
const expenseForm = document.getElementById('expenseForm');
const expenseTable = document.getElementById('expenseTable');
const totalExpenses = document.getElementById('totalExpenses');
const averageDaily = document.getElementById('averageDaily');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

let currentMode = 'login';
let userData = null;

const storage = {
  save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  load(key, defaultValue) {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    try {
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
};

const accounts = storage.load('accounts', {});
const session = storage.load('familyBudgetSession', null);

function switchTab(mode) {
  currentMode = mode;
  loginTab.classList.toggle('active', mode === 'login');
  registerTab.classList.toggle('active', mode === 'register');
  authSubmit.textContent = mode === 'login' ? 'Zaloguj się' : 'Zarejestruj się';
  authMessage.textContent = '';
}

loginTab.addEventListener('click', () => switchTab('login'));
registerTab.addEventListener('click', () => switchTab('register'));

function showDashboard() {
  authSection.classList.add('hidden');
  dashboard.classList.remove('hidden');
  userName.textContent = userData.email.split('@')[0];
  renderFamily();
  renderBudget();
  renderExpenses();
}

function showAuth() {
  authSection.classList.remove('hidden');
  dashboard.classList.add('hidden');
}

function saveAccounts() {
  storage.save('accounts', accounts);
}

function saveSession() {
  storage.save('familyBudgetSession', userData ? userData.email : null);
}

function initializeSession() {
  if (!session) return;
  const account = accounts[session];
  if (account) {
    userData = account;
    showDashboard();
  }
}

function createDefaultUser(email, password) {
  accounts[email] = {
    email,
    password,
    family: [],
    budget: { monthlyIncome: 0, dailyBudget: 0 },
    expenses: []
  };
  saveAccounts();
}

authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  if (!email || !password) {
    authMessage.textContent = 'Wprowadź e-mail i hasło.';
    return;
  }

  if (currentMode === 'login') {
    const account = accounts[email];
    if (!account || account.password !== password) {
      authMessage.textContent = 'Niepoprawne dane logowania.';
      return;
    }
    userData = account;
    saveSession();
    showDashboard();
  } else {
    if (accounts[email]) {
      authMessage.textContent = 'Konto już istnieje.';
      return;
    }
    createDefaultUser(email, password);
    authMessage.textContent = 'Rejestracja zakończona. Zaloguj się.';
    switchTab('login');
  }
});

logoutBtn.addEventListener('click', () => {
  userData = null;
  saveSession();
  showAuth();
});

familyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('memberName').value.trim();
  const role = document.getElementById('memberRole').value;
  if (!name) return;
  userData.family.push({ name, role });
  saveAccounts();
  renderFamily();
  familyForm.reset();
});

budgetForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const monthlyIncome = Number(document.getElementById('monthIncome').value) || 0;
  const dailyBudget = Number(document.getElementById('dailyBudget').value) || 0;
  userData.budget = { monthlyIncome, dailyBudget };
  saveAccounts();
  renderBudget();
});

taxForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const income = Number(document.getElementById('taxIncome').value) || 0;
  const rate = Number(document.getElementById('taxRate').value) || 0;
  const amount = (income * rate) / 100;
  taxResult.textContent = `${amount.toFixed(2)} zł`;
});

expenseForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('expenseName').value.trim();
  const category = document.getElementById('expenseCategory').value;
  const amount = Number(document.getElementById('expenseAmount').value) || 0;
  const date = document.getElementById('expenseDate').value;
  if (!name || !date || amount <= 0) return;
  userData.expenses.push({ name, category, amount, date });
  saveAccounts();
  renderExpenses();
  expenseForm.reset();
});

function renderFamily() {
  familyList.innerHTML = '';
  if (!userData.family.length) {
    familyList.innerHTML = '<li>Dodaj członków rodziny, aby śledzić role.</li>';
    return;
  }
  userData.family.forEach((member, index) => {
    const item = document.createElement('li');
    item.innerHTML = `${member.name} <strong>${member.role}</strong>`;
    const remove = document.createElement('button');
    remove.textContent = 'Usuń';
    remove.className = 'secondary';
    remove.style.width = 'auto';
    remove.addEventListener('click', () => {
      userData.family.splice(index, 1);
      saveAccounts();
      renderFamily();
    });
    item.appendChild(remove);
    familyList.appendChild(item);
  });
}

function renderBudget() {
  summaryMonth.textContent = `${userData.budget.monthlyIncome.toFixed(2)} zł`;
  summaryDay.textContent = `${userData.budget.dailyBudget.toFixed(2)} zł`;
  document.getElementById('monthIncome').value = userData.budget.monthlyIncome;
  document.getElementById('dailyBudget').value = userData.budget.dailyBudget;
}

function renderExpenses() {
  expenseTable.innerHTML = '';
  if (!userData.expenses.length) {
    const row = document.createElement('tr');
    row.innerHTML = '<td colspan="4">Brak wydatków. Dodaj nowy wydatek, aby go zobaczyć.</td>';
    expenseTable.appendChild(row);
    totalExpenses.textContent = '0 zł';
    averageDaily.textContent = '0 zł';
    return;
  }
  const total = userData.expenses.reduce((sum, item) => sum + item.amount, 0);
  const days = calculateUniqueDays(userData.expenses);
  const average = days ? total / days : 0;
  totalExpenses.textContent = `${total.toFixed(2)} zł`;
  averageDaily.textContent = `${average.toFixed(2)} zł`;

  userData.expenses
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((expense) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${expense.date}</td>
        <td>${expense.name}</td>
        <td>${expense.category}</td>
        <td>${expense.amount.toFixed(2)} zł</td>
      `;
      expenseTable.appendChild(row);
    });
}

function calculateUniqueDays(expenses) {
  const days = new Set(expenses.map((e) => e.date));
  return days.size;
}

initializeSession();
if (!userData) showAuth();
