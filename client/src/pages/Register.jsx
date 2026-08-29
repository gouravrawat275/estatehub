import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { registerSchema } from '../validations/schemas';
import { getErrorMessage } from '../utils/formatters';
import { Spinner } from '../components/common/LoadingSkeleton';

export default function Register() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { role: 'USER' } });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerUser(data);
      showToast('Registered successfully — welcome to EstateHub!');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="section-heading">Create your account</h1>
        <p className="mt-2 text-sm text-ink-light">Join EstateHub to save favorites, list properties and more.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6">
        {serverError && <p className="rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{serverError}</p>}

        <div>
          <label className="label">I want to</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center rounded-lg border border-stone-dark px-3 py-2.5 text-sm font-medium has-[:checked]:border-brass has-[:checked]:bg-brass/10 has-[:checked]:text-brass-dark dark:border-white/15 dark:has-[:checked]:text-brass-light">
              <input type="radio" value="USER" {...register('role')} className="sr-only" defaultChecked />
              Browse & buy/rent
            </label>
            <label className="flex cursor-pointer items-center justify-center rounded-lg border border-stone-dark px-3 py-2.5 text-sm font-medium has-[:checked]:border-brass has-[:checked]:bg-brass/10 has-[:checked]:text-brass-dark dark:border-white/15 dark:has-[:checked]:text-brass-light">
              <input type="radio" value="OWNER" {...register('role')} className="sr-only" />
              List properties
            </label>
          </div>
        </div>

        <div>
          <label className="label">Full name</label>
          <input {...register('name')} className="input" placeholder="Aarav Gupta" autoComplete="name" />
          {errors.name && <p className="mt-1 text-xs text-rust">{errors.name.message}</p>}
        </div>

        <div>
          <label className="label">Email</label>
          <input {...register('email')} type="email" className="input" placeholder="you@example.com" autoComplete="email" />
          {errors.email && <p className="mt-1 text-xs text-rust">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label">Phone</label>
          <input {...register('phone')} className="input" placeholder="98XXXXXXXX" autoComplete="tel" />
          {errors.phone && <p className="mt-1 text-xs text-rust">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="label">Password</label>
          <input {...register('password')} type="password" className="input" placeholder="At least 8 characters" autoComplete="new-password" />
          {errors.password && <p className="mt-1 text-xs text-rust">{errors.password.message}</p>}
        </div>

        <div>
          <label className="label">Confirm password</label>
          <input {...register('confirmPassword')} type="password" className="input" autoComplete="new-password" />
          {errors.confirmPassword && <p className="mt-1 text-xs text-rust">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2">
          {isSubmitting ? <Spinner /> : <UserPlus className="h-4 w-4" />} Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-light">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brass-dark hover:underline dark:text-brass-light">
          Login
        </Link>
      </p>
    </div>
  );
}
