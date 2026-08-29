import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, MessageSquare, User as UserIcon, Camera } from 'lucide-react';
import PropertyCard from '../components/common/PropertyCard';
import { TableSkeleton, PropertyGridSkeleton, Spinner } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/Badges';
import { favoriteService } from '../services/favoriteService';
import { inquiryService } from '../services/inquiryService';
import { propertyService } from '../services/propertyService';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileSchema } from '../validations/schemas';
import { formatDate, getErrorMessage } from '../utils/formatters';
import { getRecentlyViewed } from '../utils/recentlyViewed';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'favorites', label: 'My Favorites' },
  { id: 'inquiries', label: 'My Inquiries' },
  { id: 'profile', label: 'Profile' },
];

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [favorites, setFavorites] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = getRecentlyViewed();
    Promise.all([
      favoriteService.list().catch(() => []),
      inquiryService.list().catch(() => []),
      Promise.all(ids.map((id) => propertyService.get(id).then((r) => r.property).catch(() => null))),
    ]).then(([favs, inqs, recent]) => {
      setFavorites(favs);
      setInquiries(inqs);
      setRecentlyViewed(recent.filter(Boolean));
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="section-heading">My Dashboard</h1>
      <p className="mt-1 text-sm text-ink-light">Welcome back, {user?.name?.split(' ')[0]}.</p>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-stone/70 dark:border-white/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id ? 'border-brass text-brass-dark dark:text-brass-light' : 'border-transparent text-ink-light hover:text-ink dark:hover:text-ivory'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && (
          <OverviewTab loading={loading} favorites={favorites} inquiries={inquiries} recentlyViewed={recentlyViewed} />
        )}
        {tab === 'favorites' && (
          <div>
            {loading ? (
              <PropertyGridSkeleton count={4} />
            ) : favorites.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((f) => (
                  <PropertyCard key={f._id} property={f.property} initiallyFavorited />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No saved properties yet" description="Start exploring properties and save the ones you love." actionLabel="Browse properties" actionTo="/properties" />
            )}
          </div>
        )}
        {tab === 'inquiries' && <InquiriesTab loading={loading} inquiries={inquiries} />}
        {tab === 'profile' && <ProfileTab user={user} updateUser={updateUser} showToast={showToast} />}
      </div>
    </div>
  );
}

function OverviewTab({ loading, favorites, inquiries, recentlyViewed }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <Heart className="h-5 w-5 text-brass" />
          <p className="mt-3 font-display text-3xl text-ink dark:text-ivory">{loading ? '–' : favorites.length}</p>
          <p className="text-sm text-ink-light">Total favorites</p>
        </div>
        <div className="card p-5">
          <MessageSquare className="h-5 w-5 text-brass" />
          <p className="mt-3 font-display text-3xl text-ink dark:text-ivory">{loading ? '–' : inquiries.length}</p>
          <p className="text-sm text-ink-light">Total inquiries</p>
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl text-ink dark:text-ivory">Recently viewed</h2>
        <div className="mt-4">
          {loading ? (
            <PropertyGridSkeleton count={3} />
          ) : recentlyViewed.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentlyViewed.map((p) => (
                <PropertyCard key={p._id} property={p} compact />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-light">Properties you view will show up here.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function InquiriesTab({ loading, inquiries }) {
  if (loading) return <TableSkeleton rows={4} cols={4} />;
  if (!inquiries.length) {
    return <EmptyState icon={MessageSquare} title="No inquiries yet" description="Reach out to an owner from a property page to start a conversation." actionLabel="Browse properties" actionTo="/properties" />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead>
          <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
            <th className="py-3 pr-4 font-medium">Property</th>
            <th className="py-3 pr-4 font-medium">Owner</th>
            <th className="py-3 pr-4 font-medium">Date</th>
            <th className="py-3 pr-4 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {inquiries.map((inq) => (
            <tr key={inq._id} className="border-b border-stone/50 dark:border-white/5">
              <td className="py-3 pr-4 text-ink dark:text-ivory">{inq.property?.title || 'Property removed'}</td>
              <td className="py-3 pr-4 text-ink-light">{inq.owner?.name}</td>
              <td className="py-3 pr-4 text-ink-light">{formatDate(inq.createdAt)}</td>
              <td className="py-3 pr-4">
                <StatusBadge status={inq.status} kind="inquiry" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfileTab({ user, updateUser, showToast }) {
  const [avatarUploading, setAvatarUploading] = useState(false);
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

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await userService.updateAvatar(file);
      updateUser(res.data.user);
      showToast('Avatar updated successfully');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setAvatarUploading(false);
    }
  };

  return (
    <div className="card max-w-lg p-6">
      <div className="mb-6 flex items-center gap-4">
        <div className="relative">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brass/20 font-display text-2xl text-brass-dark">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          )}
          <label className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-ink text-ivory dark:bg-ivory dark:text-ink">
            {avatarUploading ? <Spinner className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
            <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>
        <div>
          <p className="font-medium text-ink dark:text-ivory">{user?.name}</p>
          <p className="text-sm text-ink-light">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
        <div className="flex items-center gap-2 text-sm text-ink-light">
          <UserIcon className="h-4 w-4" /> Role: {user?.role}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? <Spinner /> : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
