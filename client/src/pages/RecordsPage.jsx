import { useEffect, useMemo, useState } from 'react';
import { createRecord, deleteRecord, fetchRecords, updateRecord } from '../api';
import { useAuth } from '../AuthProvider';
import Spinner from '../components/Spinner';

const initialForm = {
  amount: '',
  type: 'expense',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
};

export default function RecordsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [filters, setFilters] = useState({ type: '', category: '', date_from: '', date_to: '', search: '' });
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPage();
  }, [filters, pagination.page]);

  async function fetchPage() {
    setLoading(true);
    setError('');
    try {
      const result = await fetchRecords({
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });
      setRecords(result.data);
      setPagination((current) => ({ ...current, total: result.pagination.total, pages: result.pagination.pages }));
    } catch (err) {
      setError(err.message || 'Unable to load records');
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(() => {
    return [...new Set(records.map((record) => record.category))].sort();
  }, [records]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  }

  function startEdit(record) {
    setEditing(record);
    setForm({
      amount: record.amount,
      type: record.type,
      category: record.category,
      date: record.date,
      notes: record.notes || '',
    });
  }

  function resetForm() {
    setEditing(null);
    setForm(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        amount: Number(form.amount),
        type: form.type,
        category: form.category.trim(),
        date: form.date,
        notes: form.notes.trim() || null,
      };

      if (editing) {
        await updateRecord(editing.id, payload);
      } else {
        await createRecord(payload);
      }
      resetForm();
      await fetchPage();
    } catch (err) {
      setError(err.message || 'Could not save record');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this record?')) return;
    setSaving(true);
    setError('');
    try {
      await deleteRecord(id);
      fetchPage();
    } catch (err) {
      setError(err.message || 'Unable to delete record');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 p-6 lg:p-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold text-slate-900">Records</h2>
        <p className="text-slate-600">Browse, filter, and manage financial records.</p>
      </div>

      {error ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="min-w-35">
              <label className="block text-sm font-medium text-slate-600">Type</label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              >
                <option value="">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="min-w-35">
              <label className="block text-sm font-medium text-slate-600">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              >
                <option value="">All</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="min-w-35">
              <label className="block text-sm font-medium text-slate-600">Date from</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
            <div className="min-w-35">
              <label className="block text-sm font-medium text-slate-600">Date to</label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
            <div className="min-w-45 flex-1">
              <label className="block text-sm font-medium text-slate-600">Search notes</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Find notes"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-4 text-sm font-medium">Date</th>
                  <th className="px-4 py-4 text-sm font-medium">Category</th>
                  <th className="px-4 py-4 text-sm font-medium">Type</th>
                  <th className="px-4 py-4 text-sm font-medium">Amount</th>
                  <th className="px-4 py-4 text-sm font-medium">Created by</th>
                  <th className="px-4 py-4 text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-6 text-center text-slate-500">Loading records...</td>
                  </tr>
                ) : records.length ? (
                  records.map((record) => (
                    <tr key={record.id} className="border-t border-slate-100">
                      <td className="px-4 py-4 text-sm text-slate-700">{record.date}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">{record.category}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">{record.type}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">${Number(record.amount).toFixed(2)}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">{record.created_by}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(record)}
                            className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200"
                          >
                            Edit
                          </button>
                          {user.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => handleDelete(record.id)}
                              className="rounded-full bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-6 text-center text-slate-500">No records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <span>
              Page {pagination.page} of {pagination.pages} · {pagination.total} records
            </span>
            <div className="inline-flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">{editing ? 'Update record' : 'New record'}</p>
              <h3 className="text-xl font-semibold text-slate-900">{editing ? 'Edit an existing record' : 'Add a record'}</h3>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-600">Amount</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                required
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                required
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                required
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                rows="4"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={saving}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Saving...' : editing ? 'Update record' : 'Create record'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </aside>
      </section>
    </div>
  );
}
