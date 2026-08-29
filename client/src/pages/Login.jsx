import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { loginSchema } from '../validations/schemas';
import { getErrorMessage } from '../utils/formatters';
import { Spinner } from '../components/common/LoadingSkeleton';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await login(data);
      showToast('Login successful');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="section-heading">Welcome back</h1>
        <p className="mt-2 text-sm text-ink-light">Log in to manage your properties, favorites and inquiries.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6">
        {serverError && <p className="rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{serverError}</p>}

        <div>
          <label className="label">Email</label>
          <input {...register('email')} type="email" className="input" placeholder="you@example.com" autoComplete="email" />
          {errors.email && <p className="mt-1 text-xs text-rust">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-brass-dark hover:underline dark:text-brass-light">
              Forgot password?
            </Link>
          </div>
          <input {...register('password')} type="password" className="input" placeholder="••••••••" autoComplete="current-password" />
          {errors.password && <p className="mt-1 text-xs text-rust">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2">
          {isSubmitting ? <Spinner /> : <LogIn className="h-4 w-4" />} Login
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-light">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-brass-dark hover:underline dark:text-brass-light">
          Register
        </Link>
      </p>
    </div>
  );
}
