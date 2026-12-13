
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Download,
  Search,
  IndianRupee,
  CalendarDays,
} from "lucide-react";
import "./App.css";

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Salary",
  "Freelance",
  "Other",
];

const colors = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
  "#84cc16",
  "#64748b",
  "#ef4444",
];

const today = new Date().toISOString().slice(0, 10);

const initialTransactions = [
  { id: 1, title: "Monthly Salary", amount: 45000, type: "income", category: "Salary", date: today },
  { id: 2, title: "Grocery Shopping", amount: 1800, type: "expense", category: "Food", date: today },
  { id: 3, title: "Internet Bill", amount: 799, type: "expense", category: "Bills", date: today },
  { id: 4, title: "Freelance Project", amount: 5000, type: "income", category: "Freelance", date: today },
  { id: 5, title: "Bus Travel", amount: 350, type: "expense", category: "Transport", date: today },
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("expense-tracker-data");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: today,
  });

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "expense-tracker-data",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  const monthlyTransactions = useMemo(
    () =>
      transactions.filter((item) =>
        item.date.startsWith(selectedMonth)
      ),
    [transactions, selectedMonth]
  );

  const income = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = income - expenses;

  const filteredTransactions = useMemo(() => {
    return monthlyTransactions.filter((item) => {
      const matchesType =
        filter === "All" || item.type === filter.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      return matchesType && matchesSearch;
    });
  }, [monthlyTransactions, filter, search]);

  const categoryData = useMemo(() => {
    return categories
      .map((category) => ({
        name: category,
        value: monthlyTransactions
          .filter(
            (item) =>
              item.type === "expense" &&
              item.category === category
          )
          .reduce((sum, item) => sum + Number(item.amount), 0),
      }))
      .filter((item) => item.value > 0);
  }, [monthlyTransactions]);

  const dailyData = useMemo(() => {
    const days = {};

    monthlyTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        const day = Number(item.date.slice(8, 10));
        days[day] = (days[day] || 0) + Number(item.amount);
      });

    return Array.from({ length: 31 }, (_, index) => ({
      day: index + 1,
      expense: days[index + 1] || 0,
    })).filter((item) => {
      const [year, month] = selectedMonth.split("-").map(Number);
      return item.day <= new Date(year, month, 0).getDate();
    });
  }, [monthlyTransactions, selectedMonth]);

  const comparisonData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  const addTransaction = (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0) {
      setError("Enter a valid title and amount.");
      return;
    }

    if (Number(form.amount) > 100000000) {
      setError("Amount is too large.");
      return;
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      title: form.title.trim(),
      amount: Number(form.amount),
    };

    setTransactions((previous) => [newTransaction, ...previous]);

    setForm({
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
      date: today,
    });
  };

  const deleteTransaction = (id) => {
    if (window.confirm("Delete this transaction?")) {
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  };

  const exportCSV = () => {
    const headers = ["Title", "Type", "Category", "Amount", "Date"];

    const rows = monthlyTransactions.map((item) => [
      item.title,
      item.type,
      item.category,
      item.amount,
      item.date,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transactions-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={23} /></div>
          <span>Finora</span>
        </div>

        <div className="sidebar-label">MENU</div>
        <a className="nav-link active" href="#overview">
          <Wallet size={19} /> Overview
        </a>
        <a className="nav-link" href="#transactions">
          <CalendarDays size={19} /> Transactions
        </a>
        <a className="nav-link" href="#analytics">
          <TrendingUp size={19} /> Analytics
        </a>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon">✦</span>
            <strong>Money made simple.</strong>
            <p>Keep track of where your money goes.</p>
          </div>
          <p className="sidebar-footer">FINORA · EXPENSE TRACKER</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>Expense Tracker</h1>
          </div>

          <div className="topbar-right">
            <label className="month-picker">
              <CalendarDays size={17} />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </label>
            <button className="export-btn" onClick={exportCSV}>
              <Download size={17} /> Export CSV
            </button>
          </div>
        </header>

        <section className="welcome-row" id="overview">
          <div>
            <h2>Your financial overview</h2>
            <p>Here's what's happening with your money this month.</p>
          </div>
          <span className="live-badge"><span /> Data saved locally</span>
        </section>

        <section className="summary-grid">
          <div className="summary-card balance-card">
            <div className="summary-top">
              <span>Total Balance</span>
              <div className="summary-icon"><Wallet size={19} /></div>
            </div>
            <h2>{money(balance)}</h2>
            <p>Income minus expenses</p>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <span>Total Income</span>
              <div className="summary-icon income-icon"><TrendingUp size={19} /></div>
            </div>
            <h2 className="income-text">{money(income)}</h2>
            <p>Money received this month</p>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <span>Total Expenses</span>
              <div className="summary-icon expense-icon"><TrendingDown size={19} /></div>
            </div>
            <h2 className="expense-text">{money(expenses)}</h2>
            <p>Money spent this month</p>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <span>Transactions</span>
              <div className="summary-icon transaction-icon"><IndianRupee size={19} /></div>
            </div>
            <h2>{monthlyTransactions.length}</h2>
            <p>Recorded this month</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel add-panel">
            <div className="panel-heading">
              <div>
                <h3>Add transaction</h3>
                <p>Record your income or spending.</p>
              </div>
              <div className="heading-icon"><Plus size={19} /></div>
            </div>

            <form onSubmit={addTransaction} className="transaction-form">
              <div className="type-switch">
                <button
                  type="button"
                  className={form.type === "expense" ? "type-active expense-active" : ""}
                  onClick={() => setForm({ ...form, type: "expense", category: "Food" })}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={form.type === "income" ? "type-active income-active" : ""}
                  onClick={() => setForm({ ...form, type: "income", category: "Salary" })}
                >
                  Income
                </button>
              </div>

              <label>Transaction title</label>
              <input
                type="text"
                placeholder="e.g. Grocery shopping"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={60}
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                placeholder="Enter amount"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories
                  .filter((category) =>
                    form.type === "income"
                      ? ["Salary", "Freelance", "Other"].includes(category)
                      : category !== "Salary" && category !== "Freelance"
                  )
                  .map((category) => (
                    <option key={category}>{category}</option>
                  ))}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={form.date}
                max="2100-12-31"
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="add-btn">
                <Plus size={18} /> Add transaction
              </button>
            </form>
          </div>

          <div className="panel chart-panel" id="analytics">
            <div className="panel-heading">
              <div>
                <h3>Expenses by category</h3>
                <p>Understand where your money goes.</p>
              </div>
            </div>

            {categoryData.length ? (
              <div className="chart-container pie-container">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={colors[categories.indexOf(item.name)]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => money(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-chart">No expenses to analyse this month.</div>
            )}
          </div>
        </section>

        <section className="charts-grid">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Income vs Expenses</h3>
                <p>Monthly financial comparison.</p>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={comparisonData} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip formatter={(value) => money(value)} />
                  <Bar dataKey="amount" radius={[7, 7, 0, 0]}>
                    {comparisonData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.name === "Income" ? "#14b8a6" : "#f97316"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Daily expense trend</h3>
                <p>Your spending throughout the month.</p>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip formatter={(value) => money(value)} />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="panel transactions-panel" id="transactions">
          <div className="transactions-heading">
            <div>
              <h3>Recent transactions</h3>
              <p>Manage your income and expenses.</p>
            </div>
            <div className="transaction-tools">
              <div className="search-box">
                <Search size={16} />
                <input
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>All</option>
                <option>Income</option>
                <option>Expense</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th>AMOUNT</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="transaction-name">
                        <div className={`transaction-symbol ${item.type}`}>
                          {item.type === "income" ? <TrendingUp size={17} /> : <TrendingDown size={17} />}
                        </div>
                        <strong>{item.title}</strong>
                      </div>
                    </td>
                    <td><span className="category-pill">{item.category}</span></td>
                    <td>{new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN")}</td>
                    <td>
                      <span className={`status-pill ${item.type}`}>
                        {item.type}
                      </span>
                    </td>
                    <td className={item.type === "income" ? "income-text" : "expense-text"}>
                      <strong>{item.type === "income" ? "+" : "−"}{money(item.amount)}</strong>
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        title="Delete transaction"
                        onClick={() => deleteTransaction(item.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredTransactions.length === 0 && (
              <div className="empty-table">
                <Wallet size={28} />
                <strong>No transactions found</strong>
                <p>Try another search or add a new transaction.</p>
              </div>
            )}
          </div>
        </section>

        <footer className="page-footer">
          <span>Finora Expense Tracker</span>
          <span>Your finances, organized.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
