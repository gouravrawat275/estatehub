import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Send, Info } from 'lucide-react';
import { inquirySchema } from '../../validations/schemas';
import { inquiryService } from '../../services/inquiryService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import { Spinner } from '../common/LoadingSkeleton';

export default function InquiryForm({ propertyId }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inquirySchema),
    defaultValues: { name: user?.name || '', email: user?.email || '', phone: user?.phone || '', message: '' },
  });

  const onSubmit = async (data) => {
    try {
      await inquiryService.create({ propertyId, ...data });
      showToast('Inquiry sent successfully!');
      reset({ ...data, message: '' });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-3.5 p-5">
      <h3 className="font-display text-lg text-ink dark:text-ivory">Contact owner</h3>

      {!user && (
        <p className="flex items-start gap-2 rounded-lg bg-stone/40 px-3 py-2.5 text-xs text-ink-light dark:bg-white/5">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Sending as a guest — the owner will still receive your message.{' '}
            <Link to="/login" className="font-semibold text-brass-dark hover:underline dark:text-brass-light">
              Log in
            </Link>{' '}
            to track it in your dashboard.
          </span>
        </p>
      )}

      <div>
        <input {...register('name')} placeholder="Your name" className="input" />
        {errors.name && <p className="mt-1 text-xs text-rust">{errors.name.message}</p>}
      </div>
      <div>
        <input {...register('email')} placeholder="Email address" className="input" />
        {errors.email && <p className="mt-1 text-xs text-rust">{errors.email.message}</p>}
      </div>
      <div>
        <input {...register('phone')} placeholder="Phone number" className="input" />
        {errors.phone && <p className="mt-1 text-xs text-rust">{errors.phone.message}</p>}
      </div>
      <div>
        <textarea {...register('message')} rows={4} placeholder="I'm interested in this property..." className="input resize-none" />
        {errors.message && <p className="mt-1 text-xs text-rust">{errors.message.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2">
        {isSubmitting ? <Spinner /> : <Send className="h-4 w-4" />} Send Inquiry
      </button>
    </form>
  );
}
