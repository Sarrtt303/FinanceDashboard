import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthProvider';

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="h-full w-full max-w-xs border-r border-slate-200 bg-slate-50 p-4 text-slate-700">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Finance Dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">Role: {user?.role}</p>
      </div>

      <nav className="space-y-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `block rounded-xl px-4 py-3 text-sm font-medium transition ${
              isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/records"
          className={({ isActive }) =>
            `block rounded-xl px-4 py-3 text-sm font-medium transition ${
              isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`
          }
        >
          Records
        </NavLink>
        {user?.role === 'admin' && (
          <NavLink
            to="/users"
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            Users
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
