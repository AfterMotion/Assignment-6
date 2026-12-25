import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Cpu, ShieldCheck, User as UserIcon, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useRegisterMutation } from '../redux/features/auth/authApi';
import { setCredentials } from '../redux/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { UserRole } from '../types';
import { getApiErrorMessage } from '../utils/constants';

export function RegisterPage() {
  const token = useAppSelector((state) => state.auth.token);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [registerUser, { isLoading }] = useRegisterMutation();

  if (token) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await registerUser({ name, email, password, role }).unwrap();
      dispatch(setCredentials(response.data));
      toast.success('Account created successfully.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Registration failed.'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900 text-emerald-400">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="font-heading text-lg font-bold text-slate-900">VoltGrid</span>
            <span className="block text-xs text-slate-500">Create operator account</span>
          </div>
        </div>

        <h1 className="font-heading mt-6 text-xl font-semibold text-slate-900">
          Register for Inventory Access
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose your role to define inventory ownership and management permissions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ayesha Siddika"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
              Password (minimum 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700">Account role</span>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`cursor-pointer rounded-md border p-3.5 text-left transition-colors ${
                  role === 'user'
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <UserIcon className="h-4 w-4 text-sky-600" aria-hidden="true" />
                  <span className="text-sm">User</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Manage and sell gadgets you add to inventory.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole('manager')}
                className={`cursor-pointer rounded-md border p-3.5 text-left transition-colors ${
                  role === 'manager'
                    ? 'border-emerald-700 bg-emerald-50/50 ring-1 ring-emerald-700'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span className="text-sm">Manager</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Oversee all inventory, bulk delete, and view full sales.
                </p>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-slate-900 underline underline-offset-4 hover:text-emerald-700">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
