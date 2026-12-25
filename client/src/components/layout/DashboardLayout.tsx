import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Cpu,
  LogOut,
  Menu,
  Package,
  PlusSquare,
  ShieldCheck,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logout } from '../../redux/features/auth/authSlice';
import { baseApi } from '../../redux/api/baseApi';
import { clearCart } from '../../redux/features/cart/cartSlice';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Electric Gadgets Inventory',
  '/gadgets/new': 'Add New Gadget',
  '/checkout': 'Checkout & Point of Sale',
  '/sales': 'Sales History & Analytics',
};

export function DashboardLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const user = useAppSelector((state) => state.auth.user);
  const cartItems = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const totalCartUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const pageTitle = location.pathname.includes('/edit')
    ? 'Update Gadget Specifications'
    : PAGE_TITLES[location.pathname] || 'Inventory Workspace';

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    dispatch(baseApi.util.resetApiState());
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Inventory', icon: Package, end: true },
    { to: '/gadgets/new', label: 'Add Gadget', icon: PlusSquare, end: false },
    {
      to: '/checkout',
      label: 'Checkout Cart',
      icon: ShoppingCart,
      badge: cartItems.length > 0 ? cartItems.length : undefined,
      end: false,
    },
    { to: '/sales', label: 'Sales History', icon: BarChart3, end: false },
  ];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <Link
          to="/"
          onClick={() => setMobileNavOpen(false)}
          className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-emerald-400">
            <Cpu className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <span className="font-heading text-base font-bold tracking-tight text-slate-900">
              VoltGrid
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Gadgets Console
            </span>
          </div>
        </Link>

        <nav className="space-y-1 p-3" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono-num rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-200 text-slate-700">
              {user?.role === 'manager' ? (
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <UserIcon className="h-4 w-4 text-slate-700" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.name || 'Operator'}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5">
            <span
              className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${
                user?.role === 'manager'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {user?.role === 'manager' ? 'Manager Role' : 'User Role'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-62 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] border-r border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close menu"
              className="cursor-pointer absolute right-3 top-4 rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="cursor-pointer rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-heading text-lg font-semibold text-slate-900 sm:text-xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/checkout"
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <span className="font-mono-num rounded bg-slate-900 px-1.5 py-0.5 text-xs font-semibold text-white">
                {cartItems.length}
                {totalCartUnits > cartItems.length ? ` (${totalCartUnits})` : ''}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
