import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { contactSchema } from '../validations/schemas';
import { contactService } from '../services/contactService';
import { getErrorMessage } from '../utils/formatters';
import { Spinner } from '../components/common/LoadingSkeleton';

const info = [
  { icon: Mail, label: 'Email', value: 'hello@estatehub.com' },
  { icon: Phone, label: 'Phone', value: '+91 141 234 5678' },
  { icon: MapPin, label: 'Office', value: 'C-Scheme, Jaipur, Rajasthan 302001' },
];

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await contactService.send(data);
      setSent(true);
      reset();
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <h1 className="section-heading">Get in touch</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink-light">Questions, feedback, or partnership ideas — we'd love to hear from you.</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {info.map(({ icon: Icon, label, value }) => (
            <div key={label} className="card flex items-center gap-3.5 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brass/10 text-brass-dark dark:text-brass-light">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs text-ink-light">{label}</p>
                <p className="text-sm font-medium text-ink dark:text-ivory">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6">
          {sent && <p className="mb-4 rounded-lg bg-sage/10 px-3 py-2 text-sm text-sage">Thanks — your message has been sent!</p>}
          {serverError && <p className="mb-4 rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{serverError}</p>}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Name</label>
                <input {...register('name')} className="input" />
                {errors.name && <p className="mt-1 text-xs text-rust">{errors.name.message}</p>}
              </div>
              <div>
                <label className="label">Email</label>
                <input {...register('email')} type="email" className="input" />
                {errors.email && <p className="mt-1 text-xs text-rust">{errors.email.message}</p>}
              </div>
            </div>
            <div>
              <label className="label">Subject</label>
              <input {...register('subject')} className="input" />
              {errors.subject && <p className="mt-1 text-xs text-rust">{errors.subject.message}</p>}
            </div>
            <div>
              <label className="label">Message</label>
              <textarea {...register('message')} rows={5} className="input resize-none" />
              {errors.message && <p className="mt-1 text-xs text-rust">{errors.message.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
              {isSubmitting ? <Spinner /> : <Send className="h-4 w-4" />} Send message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
