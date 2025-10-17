import { Outlet, NavLink, useLocation } from "react-router-dom";

export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Contacts</h1>
          <nav className="flex gap-4 text-sm">
            <NavLink to="/" className={({ isActive }) => isActive ? "font-semibold" : "text-slate-600"}>
              Dashboard
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-7xl px-4 py-6 text-xs text-slate-500">
        <span>Current route: {pathname}</span>
      </footer>
    </div>
  );
}
