import { useEffect, useMemo, useState } from 'react';
import {
  fetchDashboardSummary,
  fetchDashboardByCategory,
  fetchDashboardMonthlyTrend,
  fetchDashboardRecent,
  fetchDashboardWeeklyTrend,
} from '../api';
import Spinner from '../components/Spinner';

function StatisticCard({ label, value, accent }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className={`mt-4 text-3xl font-semibold ${accent}`}>{value}</dd>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      fetchDashboardSummary(),
      fetchDashboardByCategory(),
      fetchDashboardMonthlyTrend(12),
      fetchDashboardWeeklyTrend(8),
      fetchDashboardRecent(10),
    ])
      .then(([summaryData, categoryData, monthlyData, weeklyData, recentData]) => {
        if (cancelled) return;
        setSummary(summaryData);
        setCategories(categoryData);
        setMonthly(monthlyData);
        setWeekly(weeklyData);
        setRecent(recentData);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categoryTotals = useMemo(() => {
    return categories.map((category) => ({
      ...category,
      income: category.income.toFixed(2),
      expense: category.expense.toFixed(2),
      net: category.net.toFixed(2),
    }));
  }, [categories]);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="space-y-8 p-6 lg:p-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold text-slate-900">Overview</h2>
        <p className="text-slate-600">Quick financial metrics and recent activity.</p>
      </div>

      {error ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatisticCard label="Total income" value={`$${summary?.total_income?.toFixed(2) ?? '0.00'}`} accent="text-emerald-600" />
        <StatisticCard label="Total expenses" value={`$${summary?.total_expenses?.toFixed(2) ?? '0.00'}`} accent="text-rose-600" />
        <StatisticCard label="Net balance" value={`$${summary?.net_balance?.toFixed(2) ?? '0.00'}`} accent="text-slate-900" />
        <StatisticCard label="Record count" value={summary?.record_count ?? 0} accent="text-slate-700" />
      </div>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Category summary</h3>
          <div className="mt-4 space-y-3">
            {categoryTotals.length ? (
              categoryTotals.map((item) => (
                <div key={item.category} className="grid grid-cols-3 gap-4 rounded-2xl border border-slate-100 px-4 py-3">
                  <span className="font-medium text-slate-800">{item.category}</span>
                  <span className="text-slate-600">Income ${item.income}</span>
                  <span className="text-slate-600">Expense ${item.expense}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No category data available.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Monthly trend</h3>
          <div className="mt-4 space-y-3">
            {monthly.length ? (
              monthly.map((item) => (
                <div key={item.month} className="grid grid-cols-3 gap-4 rounded-2xl border border-slate-100 px-4 py-3">
                  <span className="font-medium text-slate-800">{item.month}</span>
                  <span className="text-slate-600">Income ${item.income.toFixed(2)}</span>
                  <span className="text-slate-600">Expense ${item.expense.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No monthly trend data.</p>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Weekly trend</h3>
          <div className="mt-4 space-y-3">
            {weekly.length ? (
              weekly.map((item) => (
                <div key={item.week} className="grid grid-cols-3 gap-4 rounded-2xl border border-slate-100 px-4 py-3">
                  <span className="font-medium text-slate-800">{item.week}</span>
                  <span className="text-slate-600">Income ${item.income.toFixed(2)}</span>
                  <span className="text-slate-600">Expense ${item.expense.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No weekly trend data.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Recent records</h3>
          <div className="mt-4 space-y-3">
            {recent.length ? (
              recent.map((record) => (
                <div key={record.id} className="rounded-2xl border border-slate-100 px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{record.category}</p>
                      <p className="text-sm text-slate-500">{record.date} • {record.type}</p>
                    </div>
                    <p className={`text-sm font-semibold ${record.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      ${Number(record.amount).toFixed(2)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Created by {record.created_by}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No recent records.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
