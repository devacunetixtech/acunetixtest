import { useState, useEffect } from 'react';
import Papa from 'papaparse';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState({
    income: ['Salary', 'Freelance', 'Investment', 'Other'],
    expense: ['Food', 'Transport', 'Bills', 'Shopping', 'Other']
  });
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    notes: ''
  });
  const [filters, setFilters] = useState({ type: 'all', category: 'all', sortBy: 'date' });
  const [newCategory, setNewCategory] = useState({ type: 'expense', name: '' });

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('transactions');
    if (saved) setTransactions(JSON.parse(saved));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.category) return;
    
    const newTransaction = {
      ...formData,
      id: Date.now(),
      amount: parseFloat(formData.amount)
    };
    setTransactions([...transactions, newTransaction]);
    setFormData({ ...formData, amount: '', category: '', notes: '' });
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addCategory = () => {
    if (!newCategory.name.trim()) return;
    setCategories({
      ...categories,
      [newCategory.type]: [...categories[newCategory.type], newCategory.name]
    });
    setNewCategory({ ...newCategory, name: '' });
  };

  const exportCSV = () => {
    const csv = Papa.unparse(transactions);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
  };

  // Filter and sort
  const filteredTransactions = transactions
    .filter(t => filters.type === 'all' || t.type === filters.type)
    .filter(t => filters.category === 'all' || t.category === filters.category)
    .sort((a, b) => {
      if (filters.sortBy === 'date') return new Date(b.date) - new Date(a.date);
      if (filters.sortBy === 'amount') return b.amount - a.amount;
      return 0;
    });

  const totals = filteredTransactions.reduce((acc, t) => {
    if (t.type === 'income') acc.income += t.amount;
    else acc.expense += t.amount;
    return acc;
  }, { income: 0, expense: 0 });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">💰 Finance Tracker</h1>
          <button onClick={exportCSV} className="bg-white text-blue-600 px-4 py-2 rounded font-semibold hover:bg-blue-50">
            Export CSV
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="space-y-6">
          {/* Add Transaction */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Add Transaction</h2>
            <form onSubmit={addTransaction} className="space-y-4">
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input type="radio" name="type" value="income" checked={formData.type === 'income'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value, category: '' })}
                    className="mr-2" />
                  <span className="text-green-600 font-semibold">Income</span>
                </label>
                <label className="flex items-center">
                  <input type="radio" name="type" value="expense" checked={formData.type === 'expense'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value, category: '' })}
                    className="mr-2" />
                  <span className="text-red-600 font-semibold">Expense</span>
                </label>
              </div>

              <input type="number" placeholder="Amount" value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full p-2 border rounded" required />

              <input type="date" value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full p-2 border rounded" required />

              <select value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2 border rounded" required>
                <option value="">Select Category</option>
                {categories[formData.type].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <textarea placeholder="Notes (optional)" value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full p-2 border rounded" rows="2" />

              <button type="submit" className={`w-full p-2 rounded text-white font-semibold ${
                formData.type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
              }`}>
                Add {formData.type === 'income' ? 'Income' : 'Expense'}
              </button>
            </form>
          </div>

          {/* Add Category */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Add Category</h2>
            <div className="flex gap-2 mb-2">
              <select value={newCategory.type}
                onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
                className="p-2 border rounded">
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <input type="text" placeholder="Category name" value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="flex-1 p-2 border rounded" />
              <button onClick={addCategory} className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700">
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Right Column - Transactions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-100 p-4 rounded-lg">
              <p className="text-sm text-green-600 font-semibold">Income</p>
              <p className="text-2xl font-bold text-green-700">${totals.income.toFixed(2)}</p>
            </div>
            <div className="bg-red-100 p-4 rounded-lg">
              <p className="text-sm text-red-600 font-semibold">Expenses</p>
              <p className="text-2xl font-bold text-red-700">${totals.expense.toFixed(2)}</p>
            </div>
            <div className="bg-blue-100 p-4 rounded-lg">
              <p className="text-sm text-blue-600 font-semibold">Balance</p>
              <p className="text-2xl font-bold text-blue-700">${(totals.income - totals.expense).toFixed(2)}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="grid grid-cols-3 gap-4">
              <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="p-2 border rounded">
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="p-2 border rounded">
                <option value="all">All Categories</option>
                {[...categories.income, ...categories.expense].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="p-2 border rounded">
                <option value="date">Sort by Date</option>
                <option value="amount">Sort by Amount</option>
              </select>
            </div>
          </div>

          {/* Transactions List */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold">Transactions ({filteredTransactions.length})</h2>
            </div>
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {filteredTransactions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No transactions yet</p>
              ) : (
                filteredTransactions.map(t => (
                  <div key={t.id} className={`p-4 rounded border-l-4 ${
                    t.type === 'income' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                  }`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            t.type === 'income' ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'
                          }`}>
                            {t.type.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-600">{t.date}</span>
                        </div>
                        <p className="font-semibold">{t.category}</p>
                        {t.notes && <p className="text-sm text-gray-600">{t.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xl font-bold ${
                          t.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                        </span>
                        <button onClick={() => deleteTransaction(t.id)}
                          className="text-red-500 hover:text-red-700 p-1">
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;