import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { KeyRound, Info } from 'lucide-react';
import { authService } from '../services/authService';
import { forgotPasswordSchema } from '../validations/schemas';
import { getErrorMessage } from '../utils/formatters';
import { Spinner } from '../components/common/LoadingSkeleton';

export default function ForgotPassword() {
  const [devToken, setDevToken] = useState(null);
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const res = await authService.forgotPassword(data.email);
      setSent(true);
      if (res.data?.resetToken) setDevToken(res.data.resetToken);
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="section-heading">Reset your password</h1>
        <p className="mt-2 text-sm text-ink-light">Enter your email and we'll help you get back in.</p>
      </div>

      <div className="card p-6">
        {serverError && <p className="mb-4 rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{serverError}</p>}

        {sent ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-ink-light">If that email is registered, password reset instructions have been generated.</p>
            {devToken && (
              <div className="rounded-lg border border-brass/30 bg-brass/5 p-4 text-left">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-brass-dark dark:text-brass-light">
                  <Info className="h-3.5 w-3.5" /> Demo mode — no email provider configured
                </p>
                <p className="mt-2 text-xs text-ink-light">
                  In production this token would be emailed to you. For this demo, use it directly:
                </p>
                <Link to={`/reset-password/${devToken}`} className="mt-3 block break-all rounded-lg bg-surface px-3 py-2 font-mono text-xs text-ink hover:underline dark:bg-surface-dark dark:text-ivory">
                  {devToken}
                </Link>
                <Link to={`/reset-password/${devToken}`} className="btn-primary mt-3 w-full">
                  Continue to reset password
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input {...register('email')} type="email" className="input" placeholder="you@example.com" autoComplete="email" />
              {errors.email && <p className="mt-1 text-xs text-rust">{errors.email.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2">
              {isSubmitting ? <Spinner /> : <KeyRound className="h-4 w-4" />} Send reset instructions
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-ink-light">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-brass-dark hover:underline dark:text-brass-light">
          Login
        </Link>
      </p>
    </div>
  );
}
