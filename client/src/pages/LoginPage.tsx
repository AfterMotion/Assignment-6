import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Cpu, KeyRound, ShieldCheck, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useLoginMutation } from '../redux/features/auth/authApi';
import { setCredentials } from '../redux/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getApiErrorMessage } from '../utils/constants';

export function LoginPage() {
  const token = useAppSelector((state) => state.auth.token);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, { isLoading }] = useLoginMutation();

  if (token) {
    return <Navigate to={fromPath} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await login({ email, password }).unwrap();
      dispatch(setCredentials(response.data));
      toast.success(`Signed in as ${response.data.user.name}`);
      navigate(fromPath, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-lg border border-slate-200 bg-white md:grid-cols-5">
        {/* Left Brand Context Panel */}
        <div className="flex flex-col justify-between bg-slate-900 p-8 text-white md:col-span-2">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-600 text-white">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-heading text-lg font-bold tracking-tight">VoltGrid</span>
                <span className="block text-xs text-slate-400">Hardware Inventory & POS</span>
              </div>
            </div>

            <h1 className="font-heading mt-8 text-2xl font-semibold leading-snug text-white">
              Manage electric gadgets, stock levels, and checkout sales.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Role-scoped access for store managers and staff operators, real-time filtering across hardware specs, and instant inventory sync.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-slate-800 pt-6">
            <p className="text-xs font-semibold text-slate-400">Quick Demo Accounts</p>
            <button
              type="button"
              onClick={() => fillDemoAccount('manager@voltgrid.io')}
              className="cursor-pointer flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-800/70 px-3 py-2 text-left text-xs transition-colors hover:border-emerald-500 hover:bg-slate-800"
            >
              <span className="flex items-center gap-2 font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Manager Account
              </span>
              <span className="font-mono-num text-slate-300">Full Access</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('user@voltgrid.io')}
              className="cursor-pointer flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-800/70 px-3 py-2 text-left text-xs transition-colors hover:border-sky-500 hover:bg-slate-800"
            >
              <span className="flex items-center gap-2 font-medium text-white">
                <UserIcon className="h-4 w-4 text-sky-400" aria-hidden="true" />
                User Account
              </span>
              <span className="font-mono-num text-slate-300">Own Gadgets</span>
            </button>
          </div>
        </div>

        {/* Right Sign-in Form */}
        <div className="p-8 md:col-span-3">
          <h2 className="font-heading text-xl font-semibold text-slate-900">
            Sign in to your workspace
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter your account credentials or pick a demo role on the left.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@voltgrid.io"
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
            New to VoltGrid?{' '}
            <Link to="/register" className="font-semibold text-slate-900 underline underline-offset-4 hover:text-emerald-700">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
