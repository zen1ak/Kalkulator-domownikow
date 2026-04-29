import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'familyBudgetReactAccounts';
const SESSION_KEY = 'familyBudgetReactSession';

const defaultFamilyRoles = ['Rodzic', 'Syn', 'Córka', 'Dziadek', 'Babcia'];
const expenseCategories = ['Żywność', 'Mieszkanie', 'Transport', 'Edukacja', 'Rozrywka', 'Zdrowie'];

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function App() {
  const [mode, setMode] = useState('login');
  const [accounts, setAccounts] = useState(() => loadStorage(STORAGE_KEY, {}));
  const [sessionEmail, setSessionEmail] = useState(() => loadStorage(SESSION_KEY, null));
  const [user, setUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState(defaultFamilyRoles[0]);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [dailyBudget, setDailyBudget] = useState(0);
  const [expenseName, setExpenseName] = useState('');
  const [expenseCategory, setExpenseCategory] = useState(expenseCategories[0]);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [activeTab, setActiveTab] = useState('family');

  useEffect(() => {
    saveStorage(STORAGE_KEY, accounts);
  }, [accounts]);

  useEffect(() => {
    saveStorage(SESSION_KEY, sessionEmail);
  }, [sessionEmail]);

  useEffect(() => {
    if (!sessionEmail) return;
    const sessionUser = accounts[sessionEmail];
    if (sessionUser) {
      setUser(sessionUser);
    }
  }, [accounts, sessionEmail]);

  useEffect(() => {
    if (!user) return;
    setMonthlyIncome(user.budget?.monthlyIncome ?? 0);
    setDailyBudget(user.budget?.dailyBudget ?? 0);
  }, [user]);

  const expenseSummary = useMemo(() => {
    if (!user?.expenses?.length) {
      return { total: 0, average: 0, days: 0 };
    }
    const total = user.expenses.reduce((sum, item) => sum + item.amount, 0);
    const days = new Set(user.expenses.map((item) => item.date)).size;
    return { total, average: days ? total / days : 0, days };
  }, [user]);

  const remainingBudget = useMemo(() => {
    if (!user?.budget) return { monthly: 0, daily: 0 };
    const monthly = Number(user.budget.monthlyIncome) - expenseSummary.total;
    const daily = Number(user.budget.dailyBudget) - expenseSummary.average;
    return { monthly, daily };
  }, [user, expenseSummary]);

  const totalSummary = useMemo(() => {
    const monthlyIncome = Number(user?.budget?.monthlyIncome ?? 0);
    const dailyBudget = Number(user?.budget?.dailyBudget ?? 0);
    const totalExpenses = expenseSummary.total;
    const averageDailyExpenses = expenseSummary.average;
    const remainingMonthly = monthlyIncome - totalExpenses;
    const remainingDaily = dailyBudget - averageDailyExpenses;

    return {
      monthlyIncome,
      dailyBudget,
      totalExpenses,
      averageDailyExpenses,
      remainingMonthly,
      remainingDaily
    };
  }, [user, expenseSummary]);

  const sortedExpenses = useMemo(() => {
    return user?.expenses?.slice().sort((a, b) => new Date(a.date) - new Date(b.date)) ?? [];
  }, [user]);

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    const email = authEmail.trim().toLowerCase();
    const password = authPassword.trim();
    if (!email || !password) {
      setAuthMessage('Wprowadź e-mail i hasło.');
      return;
    }
    if (mode === 'login') {
      const account = accounts[email];
      if (!account || account.password !== password) {
        setAuthMessage('Niepoprawne dane logowania.');
        return;
      }
      setUser(account);
      setSessionEmail(email);
      setAuthMessage('');
    } else {
      if (accounts[email]) {
        setAuthMessage('Konto już istnieje.');
        return;
      }
      const newAccount = {
        email,
        password,
        family: [],
        budget: { monthlyIncome: 0, dailyBudget: 0 },
        expenses: []
      };
      setAccounts((prev) => ({ ...prev, [email]: newAccount }));
      setMode('login');
      setAuthMessage('Rejestracja zakończona. Zaloguj się.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSessionEmail(null);
    setAuthEmail('');
    setAuthPassword('');
  };

  const updateUser = (updates) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    setAccounts((prev) => ({ ...prev, [user.email]: updated }));
  };

  const handleAddFamilyMember = (event) => {
    event.preventDefault();
    if (!memberName.trim()) return;
    const family = [...(user.family || []), { name: memberName.trim(), role: memberRole }];
    updateUser({ family });
    setMemberName('');
  };

  const handleRemoveFamilyMember = (index) => {
    const family = [...user.family];
    family.splice(index, 1);
    updateUser({ family });
  };

  const handleBudgetSubmit = (event) => {
    event.preventDefault();
    updateUser({ budget: { monthlyIncome: Number(monthlyIncome), dailyBudget: Number(dailyBudget) } });
  };

  const handleExpenseSubmit = (event) => {
    event.preventDefault();
    const amount = Number(expenseAmount);
    if (!expenseName.trim() || !expenseDate || amount <= 0) return;
    const expenses = [...(user.expenses || []), { name: expenseName.trim(), category: expenseCategory, amount, date: expenseDate }];
    updateUser({ expenses });
    setExpenseName('');
    setExpenseAmount('');
    setExpenseDate('');
  };

  if (!user) {
    return (
      <div className="app-shell">
        <header className="hero">
          <div>
            <h1>Rodzinny planer budżetu</h1>
          </div>
        </header>

        <main className="container">
          <section className="card auth-card">
            <div className="tabs">
              <button type="button" className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => { setMode('login'); setAuthMessage(''); }}>
                Logowanie
              </button>
              <button type="button" className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => { setMode('register'); setAuthMessage(''); }}>
                Rejestracja
              </button>
            </div>
            <form onSubmit={handleAuthSubmit}>
              <label>
                E-mail
                <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} required />
              </label>
              <label>
                Hasło
                <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} required minLength={6} />
              </label>
              <button type="submit">{mode === 'login' ? 'Zaloguj się' : 'Zarejestruj się'}</button>
            </form>
            {authMessage && <p className="message">{authMessage}</p>}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="hero hero-small">
        <div>
          <h1>Witaj, {user.email.split('@')[0]}</h1>
          <p>Twoje rodzinne finanse w jednym miejscu.</p>
        </div>
        <button className="button-secondary" onClick={handleLogout}>Wyloguj</button>
      </header>

      <main className="container">
        <section className="card">
          <div className="tabs">
            <button type="button" className={activeTab === 'family' ? 'tab active' : 'tab'} onClick={() => setActiveTab('family')}>
              Rodzina
            </button>
            <button type="button" className={activeTab === 'budget' ? 'tab active' : 'tab'} onClick={() => setActiveTab('budget')}>
              Budżet
            </button>
            <button type="button" className={activeTab === 'expenses' ? 'tab active' : 'tab'} onClick={() => setActiveTab('expenses')}>
              Wydatki
            </button>
            <button type="button" className={activeTab === 'summary' ? 'tab active' : 'tab'} onClick={() => setActiveTab('summary')}>
              Podsumowanie
            </button>
          </div>
          {activeTab === 'family' && (
            <div>
              <h2>Rodzina i role</h2>
              <form className="form-block" onSubmit={handleAddFamilyMember}>
                <label>
                  Imię
                  <input value={memberName} onChange={(e) => setMemberName(e.target.value)} required />
                </label>
                <label>
                  Rola
                  <select value={memberRole} onChange={(e) => setMemberRole(e.target.value)}>
                    {defaultFamilyRoles.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </label>
                <button type="submit">Dodaj członka</button>
              </form>
              <ul className="member-list">
                {user.family.length ? user.family.map((member, index) => (
                  <li key={`${member.name}-${index}`}>
                    <div>
                      <strong>{member.name}</strong>
                      <span>{member.role}</span>
                    </div>
                    <button type="button" className="button-secondary small" onClick={() => handleRemoveFamilyMember(index)}>
                      Usuń
                    </button>
                  </li>
                )) : <li className="empty-item">Dodaj członków rodziny, aby śledzić role.</li>}
              </ul>
            </div>
          )}

          {activeTab === 'budget' && (
            <div>
              <h2>Budżet miesięczny i dzienny</h2>
              <form className="form-block" onSubmit={handleBudgetSubmit}>
                <label>
                  Przychód miesięczny
                  <input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} min="0" />
                </label>
                <label>
                  Budżet dzienny
                  <input type="number" value={dailyBudget} onChange={(e) => setDailyBudget(e.target.value)} min="0" />
                </label>
                <button type="submit">Zapisz budżet</button>
              </form>
              <div className="summary-block">
                <p>Miesięczny budżet: <strong>{Number(user.budget.monthlyIncome).toFixed(2)} zł</strong></p>
                <p>Pozostały miesięczny budżet: <strong className={remainingBudget.monthly < 0 ? 'negative' : ''}>{remainingBudget.monthly.toFixed(2)} zł</strong></p>
                <p>Dzienny budżet: <strong>{Number(user.budget.dailyBudget).toFixed(2)} zł</strong></p>
                <p>Pozostały dzienny budżet: <strong className={remainingBudget.daily < 0 ? 'negative' : ''}>{remainingBudget.daily.toFixed(2)} zł</strong></p>
              </div>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div>
              <h2>Wydatki</h2>
              <form className="form-block" onSubmit={handleExpenseSubmit}>
                <label>
                  Nazwa wydatku
                  <input value={expenseName} onChange={(e) => setExpenseName(e.target.value)} required />
                </label>
                <label>
                  Kategoria
                  <select value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)}>
                    {expenseCategories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Kwota
                  <input type="number" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} min="0" step="0.01" required />
                </label>
                <label>
                  Data
                  <input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} required />
                </label>
                <button type="submit">Dodaj wydatek</button>
              </form>
              <div className="summary-block">
                <p>Suma wydatków: <strong>{expenseSummary.total.toFixed(2)} zł</strong></p>
                <p>Średnio na dzień: <strong>{expenseSummary.average.toFixed(2)} zł</strong></p>
                <p>Pozostały miesięczny budżet: <strong className={remainingBudget.monthly < 0 ? 'negative' : ''}>{remainingBudget.monthly.toFixed(2)} zł</strong></p>
                <p>Pozostały dzienny budżet: <strong className={remainingBudget.daily < 0 ? 'negative' : ''}>{remainingBudget.daily.toFixed(2)} zł</strong></p>
              </div>

              <h3>Lista wydatków</h3>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Opis</th>
                      <th>Kategoria</th>
                      <th>Kwota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedExpenses.length ? sortedExpenses.map((expense, index) => (
                      <tr key={`${expense.name}-${index}`}>
                        <td>{expense.date}</td>
                        <td>{expense.name}</td>
                        <td>{expense.category}</td>
                        <td>{expense.amount.toFixed(2)} zł</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" className="empty-item">Brak wydatków. Dodaj pierwszy wydatek.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div>
              <h2>Podsumowanie finansowe rodziny</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Kategoria</th>
                      <th>Miesięcznie</th>
                      <th>Dziennie</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Przychód miesięczny</td>
                      <td>{totalSummary.monthlyIncome.toFixed(2)} zł</td>
                      <td>{totalSummary.dailyBudget.toFixed(2)} zł</td>
                    </tr>
                    <tr>
                      <td>Wydatki</td>
                      <td className="negative">-{totalSummary.totalExpenses.toFixed(2)} zł</td>
                      <td className="negative">-{totalSummary.averageDailyExpenses.toFixed(2)} zł</td>
                    </tr>
                    <tr className="total-row">
                      <td><strong>Pozostały budżet</strong></td>
                      <td className={totalSummary.remainingMonthly < 0 ? 'negative' : 'positive'}>
                        <strong>{totalSummary.remainingMonthly.toFixed(2)} zł</strong>
                      </td>
                      <td className={totalSummary.remainingDaily < 0 ? 'negative' : 'positive'}>
                        <strong>{totalSummary.remainingDaily.toFixed(2)} zł</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
