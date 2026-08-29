import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Clock, MessageSquare, Eye, Plus, Pencil, Trash2 } from 'lucide-react';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/Badges';
import { propertyService } from '../../services/propertyService';
import { inquiryService } from '../../services/inquiryService';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters';

export default function OwnerDashboard() {
  const { showToast } = useToast();
  const [properties, setProperties] = useState([]);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      propertyService.list({ owner: 'me', limit: 50 }),
      inquiryService.list().catch(() => []),
    ]).then(([propRes, inquiries]) => {
      setProperties(propRes.properties);
      setInquiryCount(inquiries.length);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await propertyService.remove(deleteTarget._id);
      setProperties((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      showToast('Property deleted successfully');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const stats = {
    total: properties.length,
    approved: properties.filter((p) => p.status === 'Approved').length,
    pending: properties.filter((p) => p.status === 'Pending').length,
    views: properties.reduce((sum, p) => sum + (p.views || 0), 0),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-heading">Owner Dashboard</h1>
          <p className="mt-1 text-sm text-ink-light">Manage your listings and track performance.</p>
        </div>
        <Link to="/owner/properties/create" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Property
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { icon: Building2, label: 'Total listings', value: stats.total },
          { icon: CheckCircle2, label: 'Approved', value: stats.approved },
          { icon: Clock, label: 'Pending', value: stats.pending },
          { icon: MessageSquare, label: 'Total inquiries', value: inquiryCount },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4">
            <Icon className="h-4 w-4 text-brass" />
            <p className="mt-2 font-display text-2xl text-ink dark:text-ivory">{loading ? '–' : value}</p>
            <p className="text-xs text-ink-light">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="font-display text-xl text-ink dark:text-ivory">My Listings</h2>
        <div className="mt-4">
          {loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : properties.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
                    <th className="py-3 pr-4 font-medium">Property</th>
                    <th className="py-3 pr-4 font-medium">Price</th>
                    <th className="py-3 pr-4 font-medium">Type</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Views</th>
                    <th className="py-3 pr-4 font-medium">Created</th>
                    <th className="py-3 pr-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr key={p._id} className="border-b border-stone/50 dark:border-white/5">
                      <td className="flex items-center gap-3 py-3 pr-4">
                        <img src={p.images?.[0]} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" />
                        <span className="line-clamp-1 text-ink dark:text-ivory">{p.title}</span>
                      </td>
                      <td className="py-3 pr-4 text-ink-light">{formatPrice(p)}</td>
                      <td className="py-3 pr-4 text-ink-light">{p.propertyType}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="py-3 pr-4 text-ink-light">{p.views}</td>
                      <td className="py-3 pr-4 text-ink-light">{formatDate(p.createdAt)}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Link to={`/property/${p._id}`} aria-label="View" className="rounded-lg p-1.5 text-ink-light hover:bg-stone/50 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link to={`/owner/properties/edit/${p._id}`} aria-label="Edit" className="rounded-lg p-1.5 text-ink-light hover:bg-stone/50 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button onClick={() => setDeleteTarget(p)} aria-label="Delete" className="rounded-lg p-1.5 text-ink-light hover:bg-rust/10 hover:text-rust">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Building2}
              title="No listings yet"
              description="Add your first property to start receiving inquiries."
              actionLabel="Add Property"
              actionTo="/owner/properties/create"
            />
          )}
        </div>
      </div>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete this property?"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleDelete} disabled={deleting} className="rounded-full bg-rust px-6 py-2.5 text-sm font-semibold text-white hover:bg-rust-light disabled:opacity-60">
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        }
      >
        This will permanently remove "{deleteTarget?.title}" and its inquiries. This cannot be undone.
      </Modal>
    </div>
  );
}
