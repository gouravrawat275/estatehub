import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Check, X, Trash2, Pencil, Star, Building2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/Badges';
import { useToast } from '../../context/ToastContext';
import { formatPrice, getErrorMessage } from '../../utils/formatters';

const STATUSES = ['', 'Pending', 'Approved', 'Rejected', 'Sold', 'Rented'];

export default function AdminProperties({ defaultStatus = '' }) {
  const { showToast } = useToast();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(defaultStatus);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    adminService
      .properties({ status: status || undefined, search: search || undefined, page, limit: 12 })
      .then((res) => {
        setProperties(res.properties);
        setPagination(res.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [status, search, page]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleApprove = async (property) => {
    try {
      await adminService.approveProperty(property._id);
      showToast('Property approved successfully');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleReject = async () => {
    setBusy(true);
    try {
      await adminService.rejectProperty(rejectTarget._id);
      showToast('Property rejected successfully');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
      setRejectTarget(null);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await adminService.deleteProperty(deleteTarget._id);
      showToast('Property deleted successfully');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const toggleFeatured = async (property) => {
    try {
      await adminService.patchProperty(property._id, { featured: !property.featured });
      setProperties((prev) => prev.map((p) => (p._id === property._id ? { ...p, featured: !p.featured } : p)));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const changeStatus = async (property, newStatus) => {
    try {
      await adminService.patchProperty(property._id, { status: newStatus });
      showToast('Property updated successfully');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="section-heading">{defaultStatus === 'Pending' ? 'Pending Listings' : 'Properties'}</h1>
      <p className="mt-1 text-sm text-ink-light">
        {defaultStatus === 'Pending' ? 'Review and approve or reject new submissions.' : 'Search, moderate and manage every listing.'}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <form onSubmit={submitSearch} className="flex min-w-[220px] flex-1 gap-2">
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by title..." className="input" />
          <button type="submit" className="btn-secondary shrink-0">
            <Search className="h-4 w-4" />
          </button>
        </form>
        {!defaultStatus && (
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="input w-auto"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s || 'All statuses'}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : properties.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
                    <th className="py-3 pr-4 font-medium">Property</th>
                    <th className="py-3 pr-4 font-medium">Owner</th>
                    <th className="py-3 pr-4 font-medium">Price</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Featured</th>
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
                      <td className="py-3 pr-4 text-ink-light">{p.owner?.name}</td>
                      <td className="py-3 pr-4 text-ink-light">{formatPrice(p)}</td>
                      <td className="py-3 pr-4">
                        {p.status === 'Pending' ? (
                          <StatusBadge status={p.status} />
                        ) : (
                          <select
                            value={p.status}
                            onChange={(e) => changeStatus(p, e.target.value)}
                            className="rounded-full border border-stone-dark bg-transparent px-2 py-1 text-xs dark:border-white/15"
                          >
                            {['Approved', 'Rejected', 'Sold', 'Rented'].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <button onClick={() => toggleFeatured(p)} aria-label="Toggle featured" aria-pressed={p.featured}>
                          <Star className={`h-4 w-4 ${p.featured ? 'fill-brass text-brass' : 'text-ink-light'}`} />
                        </button>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          {p.status === 'Pending' && (
                            <>
                              <button onClick={() => handleApprove(p)} aria-label="Approve" className="rounded-lg p-1.5 text-ink-light hover:bg-sage/10 hover:text-sage">
                                <Check className="h-4 w-4" />
                              </button>
                              <button onClick={() => setRejectTarget(p)} aria-label="Reject" className="rounded-lg p-1.5 text-ink-light hover:bg-rust/10 hover:text-rust">
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <Link
                            to={`/owner/properties/edit/${p._id}`}
                            aria-label="Edit"
                            className="rounded-lg p-1.5 text-ink-light hover:bg-stone/50 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory"
                          >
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
            <div className="mt-8">
              <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState icon={Building2} title="No properties found" description="Try a different search or status filter." />
        )}
      </div>

      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject this property?"
        footer={
          <>
            <button onClick={() => setRejectTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleReject} disabled={busy} className="rounded-full bg-rust px-6 py-2.5 text-sm font-semibold text-white hover:bg-rust-light disabled:opacity-60">
              {busy ? 'Working…' : 'Reject'}
            </button>
          </>
        }
      >
        The owner of "{rejectTarget?.title}" will be able to see this listing was rejected.
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete this property?"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleDelete} disabled={busy} className="rounded-full bg-rust px-6 py-2.5 text-sm font-semibold text-white hover:bg-rust-light disabled:opacity-60">
              {busy ? 'Working…' : 'Delete'}
            </button>
          </>
        }
      >
        This will permanently remove "{deleteTarget?.title}" from the platform.
      </Modal>
    </div>
  );
}
