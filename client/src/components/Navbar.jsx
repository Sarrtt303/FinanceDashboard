import { useAuth } from '../AuthProvider';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
      <div>
        <p className="text-sm font-medium text-slate-500">Signed in as</p>
        <p className="text-base font-semibold text-slate-900">{user?.name}</p>
      </div>
      <button
        onClick={logout}
        className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Logout
      </button>
    </header>
  );
}
