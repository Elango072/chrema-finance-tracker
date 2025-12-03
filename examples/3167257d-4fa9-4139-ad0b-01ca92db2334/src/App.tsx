import React, { useState, useEffect } from 'react';
import { PlusCircle, Wallet, ArrowUpCircle, ArrowDownCircle, Trash2, Calendar, Search, Filter, Download, ChevronDown, ChevronUp, X } from 'lucide-react';

interface Expense {
  id: number;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  category: string;
  note?: string;
}

interface CategoryTotal {
  category: string;
  total: number;
}

const categories = {
  expense: ['餐饮', '交通', '购物', '娱乐', '居住', '医疗', '教育', '其他'],
  income: ['工资', '奖金', '投资', '兼职', '其他收入']
};

function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState(categories.expense[0]);
  const [note, setNote] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const newExpense: Expense = {
      id: Date.now(),
      description,
      amount: parseFloat(amount),
      type,
      category,
      date: new Date().toISOString().split('T')[0],
      note: note.trim() || undefined
    };

    setExpenses([newExpense, ...expenses]);
    setDescription('');
    setAmount('');
    setNote('');
    setShowForm(false);
  };

  const deleteExpense = (id: number) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      setExpenses(expenses.filter(expense => expense.id !== id));
    }
  };

  const totalBalance = expenses.reduce((acc, curr) => {
    return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
  }, 0);

  const totalIncome = expenses
    .filter(exp => exp.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = expenses
    .filter(exp => exp.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const getCategoryTotals = (type: 'income' | 'expense'): CategoryTotal[] => {
    const filteredExpenses = expenses.filter(exp => exp.type === type);
    const totals: { [key: string]: number } = {};
    
    filteredExpenses.forEach(expense => {
      totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
    });

    return Object.entries(totals)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);
  };

  const getFilteredExpenses = () => {
    return expenses.filter(expense => {
      const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          expense.note?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDate = dateFilter === 'all' ||
        (dateFilter === 'today' && expense.date === new Date().toISOString().split('T')[0]) ||
        (dateFilter === 'week' && new Date(expense.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
        (dateFilter === 'month' && new Date(expense.date).getMonth() === new Date().getMonth());
      
      const matchesCategory = categoryFilter === 'all' || expense.category === categoryFilter;

      return matchesSearch && matchesDate && matchesCategory;
    }).sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
  };

  const exportToCSV = () => {
    const headers = ['日期', '类型', '分类', '描述', '金额', '备注'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(exp => [
        exp.date,
        exp.type === 'income' ? '收入' : '支出',
        exp.category,
        `"${exp.description}"`,
        exp.amount,
        `"${exp.note || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `记账本导出_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  const filteredExpenses = getFilteredExpenses();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="glass-effect rounded-2xl shadow-glass p-8 animate-fade-in">
          <div className="flex items-center justify-center mb-8">
            <Wallet className="w-10 h-10 text-primary-600 mr-3" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
              个人记账本
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="glass-effect p-6 rounded-xl shadow-sm card-hover">
              <p className="text-sm font-medium text-primary-800 mb-2">总余额</p>
              <p className="text-2xl font-bold text-primary-900">¥{totalBalance.toFixed(2)}</p>
            </div>
            <div className="glass-effect p-6 rounded-xl shadow-sm card-hover">
              <p className="text-sm font-medium text-success-600 mb-2">总收入</p>
              <p className="text-2xl font-bold text-success-500">¥{totalIncome.toFixed(2)}</p>
            </div>
            <div className="glass-effect p-6 rounded-xl shadow-sm card-hover">
              <p className="text-sm font-medium text-danger-600 mb-2">总支出</p>
              <p className="text-2xl font-bold text-danger-500">¥{totalExpenses.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex justify-between items-center mb-8">
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-primary-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-primary-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center shadow-md transition-all duration-200 transform hover:scale-105"
            >
              <PlusCircle className="w-5 h-5 mr-2" />
              添加记录
            </button>
            <div className="flex gap-4">
              <button
                onClick={() => setShowStats(!showStats)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center"
              >
                {showStats ? <ChevronUp className="w-5 h-5 mr-1" /> : <ChevronDown className="w-5 h-5 mr-1" />}
                统计
              </button>
              <button
                onClick={exportToCSV}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center shadow-sm"
              >
                <Download className="w-5 h-5 mr-2" />
                导出CSV
              </button>
            </div>
          </div>

          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slide-up">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800">添加新记录</h2>
                  <button
                    onClick={() => setShowForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">类型</label>
                      <select
                        value={type}
                        onChange={(e) => {
                          setType(e.target.value as 'income' | 'expense');
                          setCategory(e.target.value === 'income' ? categories.income[0] : categories.expense[0]);
                        }}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                      >
                        <option value="expense">支出</option>
                        <option value="income">收入</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                      >
                        {(type === 'income' ? categories.income : categories.expense).map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
                      <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="输入描述"
                        className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">金额</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="输入金额"
                        step="0.01"
                        className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">备注（可选）</label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="添加备注"
                      className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-primary-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-primary-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium shadow-md"
                    >
                      保存
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showStats && (
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="glass-effect rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">支出分类统计</h3>
                <div className="space-y-3">
                  {getCategoryTotals('expense').map(({ category, total }) => (
                    <div key={category} className="flex justify-between items-center p-3 bg-danger-50 rounded-lg">
                      <span className="font-medium text-gray-700">{category}</span>
                      <span className="font-semibold text-danger-600">¥{total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-effect rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">收入分类统计</h3>
                <div className="space-y-3">
                  {getCategoryTotals('income').map(({ category, total }) => (
                    <div key={category} className="flex justify-between items-center p-3 bg-success-50 rounded-lg">
                      <span className="font-medium text-gray-700">{category}</span>
                      <span className="font-semibold text-success-600">¥{total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索描述或备注"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                  />
                </div>
              </div>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
              >
                <option value="all">所有时间</option>
                <option value="today">今天</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
              >
                <option value="all">所有分类</option>
                {[...categories.expense, ...categories.income].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="p-3 border border-gray-300 rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {sortOrder === 'desc' ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredExpenses.map((expense) => (
              <div
                key={expense.id}
                className="glass-effect p-4 rounded-xl shadow-sm card-hover"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    {expense.type === 'income' ? (
                      <div className="w-10 h-10 rounded-full bg-success-50 flex items-center justify-center mr-4">
                        <ArrowUpCircle className="w-6 h-6 text-success-600" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-danger-50 flex items-center justify-center mr-4">
                        <ArrowDownCircle className="w-6 h-6 text-danger-600" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-gray-800 text-lg">{expense.description}</p>
                        <span className="px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-700 font-medium">
                          {expense.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {expense.date}
                        </span>
                        {expense.note && (
                          <span className="truncate max-w-md">{expense.note}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className={`text-xl font-bold ${
                      expense.type === 'income' ? 'text-success-600' : 'text-danger-600'
                    }`}>
                      {expense.type === 'income' ? '+' : '-'}¥{expense.amount.toFixed(2)}
                    </span>
                    <button
                      onClick={() => deleteExpense(expense.id)}
                      className="text-gray-400 hover:text-danger-600 transition-colors p-2 hover:bg-danger-50 rounded-lg"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filteredExpenses.length === 0 && (
              <div className="text-center py-12 glass-effect rounded-xl">
                <div className="text-gray-400 mb-3">
                  <Search className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500 text-lg">没有找到符合条件的记录</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;