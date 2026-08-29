import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services/userService';
import { profileSchema } from '../../validations/schemas';
import { getErrorMessage } from '../../utils/formatters';
import { Spinner } from '../../components/common/LoadingSkeleton';

export default function AdminSettings() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name, phone: user?.phone } });

  const onSubmit = async (data) => {
    try {
      const res = await userService.updateProfile(data);
      updateUser(res.data.user);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const configItems = [
    { label: 'Image storage', value: 'Local disk (/uploads) — set Cloudinary env vars to switch providers' },
    { label: 'Map provider', value: import.meta.env.VITE_MAP_API_KEY ? 'Google Maps (key configured)' : 'Not configured — showing address placeholder' },
    { label: 'Email delivery', value: 'Not configured — password resets return the token directly (dev mode)' },
  ];

  return (
    <div>
      <h1 className="section-heading">Settings</h1>
      <p className="mt-1 text-sm text-ink-light">Your admin account and platform configuration.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-lg text-ink dark:text-ivory">Admin profile</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="label">Full name</label>
              <input {...register('name')} className="input" />
              {errors.name && <p className="mt-1 text-xs text-rust">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Phone</label>
              <input {...register('phone')} className="input" />
              {errors.phone && <p className="mt-1 text-xs text-rust">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="label">Email</label>
              <input value={user?.email || ''} disabled className="input opacity-60" />
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <Spinner /> : 'Save changes'}
            </button>
          </form>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg text-ink dark:text-ivory">Platform configuration</h2>
          <div className="mt-4 space-y-3">
            {configItems.map((item) => (
              <div key={item.label} className="rounded-lg border border-stone/70 p-3.5 dark:border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-light">{item.label}</p>
                <p className="mt-1 text-sm text-ink dark:text-ivory">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
