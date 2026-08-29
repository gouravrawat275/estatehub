import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resetPasswordSchema } from '../validations/schemas';
import { getErrorMessage } from '../utils/formatters';
import { Spinner } from '../components/common/LoadingSkeleton';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { refetch } = useAuth();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await authService.resetPassword(token, data.password);
      await refetch();
      showToast('Password reset successfully');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="section-heading">Set a new password</h1>
        <p className="mt-2 text-sm text-ink-light">Choose a strong password for your account.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6">
        {serverError && <p className="rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{serverError}</p>}

        <div>
          <label className="label">New password</label>
          <input {...register('password')} type="password" className="input" autoComplete="new-password" />
          {errors.password && <p className="mt-1 text-xs text-rust">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label">Confirm new password</label>
          <input {...register('confirmPassword')} type="password" className="input" autoComplete="new-password" />
          {errors.confirmPassword && <p className="mt-1 text-xs text-rust">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2">
          {isSubmitting ? <Spinner /> : <KeyRound className="h-4 w-4" />} Reset password
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-light">
        <Link to="/login" className="font-semibold text-brass-dark hover:underline dark:text-brass-light">
          Back to login
        </Link>
      </p>
    </div>
  );
}
