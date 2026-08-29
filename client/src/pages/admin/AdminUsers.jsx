import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle, Trash2, Users as UsersIcon } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { useToast } from '../../context/ToastContext';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const ROLES = ['', 'USER', 'OWNER', 'ADMIN'];

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'block'|'unblock'|'delete', user }
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    adminService
      .users({ role: role || undefined, search: search || undefined, page, limit: 15 })
      .then((res) => {
        setUsers(res.users);
        setPagination(res.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [role, search, page]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setBusy(true);
    const { type, user } = confirmAction;
    try {
      if (type === 'block') await adminService.blockUser(user._id);
      if (type === 'unblock') await adminService.unblockUser(user._id);
      if (type === 'delete') await adminService.deleteUser(user._id);
      showToast(`User ${type === 'delete' ? 'deleted' : type + 'ed'} successfully`);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
      setConfirmAction(null);
    }
  };

  return (
    <div>
      <h1 className="section-heading">Users</h1>
      <p className="mt-1 text-sm text-ink-light">View, search and manage every account on the platform.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <form onSubmit={submitSearch} className="flex flex-1 gap-2 min-w-[220px]">
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by name or email..." className="input" />
          <button type="submit" className="btn-secondary shrink-0">
            <Search className="h-4 w-4" />
          </button>
        </form>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="input w-auto"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r || 'All roles'}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : users.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
                    <th className="py-3 pr-4 font-medium">Name</th>
                    <th className="py-3 pr-4 font-medium">Email</th>
                    <th className="py-3 pr-4 font-medium">Role</th>
                    <th className="py-3 pr-4 font-medium">Joined</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b border-stone/50 dark:border-white/5">
                      <td className="py-3 pr-4 text-ink dark:text-ivory">{u.name}</td>
                      <td className="py-3 pr-4 text-ink-light">{u.email}</td>
                      <td className="py-3 pr-4 text-ink-light">{u.role}</td>
                      <td className="py-3 pr-4 text-ink-light">{formatDate(u.createdAt)}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.isBlocked ? 'bg-rust/10 text-rust' : 'bg-sage/10 text-sage'}`}>
                          {u.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {u.role !== 'ADMIN' && (
                          <div className="flex items-center gap-2">
                            {u.isBlocked ? (
                              <button
                                onClick={() => setConfirmAction({ type: 'unblock', user: u })}
                                aria-label="Unblock"
                                className="rounded-lg p-1.5 text-ink-light hover:bg-sage/10 hover:text-sage"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => setConfirmAction({ type: 'block', user: u })}
                                aria-label="Block"
                                className="rounded-lg p-1.5 text-ink-light hover:bg-brass/10 hover:text-brass-dark"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              onClick={() => setConfirmAction({ type: 'delete', user: u })}
                              aria-label="Delete"
                              className="rounded-lg p-1.5 text-ink-light hover:bg-rust/10 hover:text-rust"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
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
          <EmptyState icon={UsersIcon} title="No users found" description="Try a different search or role filter." />
        )}
      </div>

      <Modal
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.type === 'delete' ? 'Delete this user?' : confirmAction?.type === 'block' ? 'Block this user?' : 'Unblock this user?'}
        footer={
          <>
            <button onClick={() => setConfirmAction(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={busy}
              className={`rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                confirmAction?.type === 'unblock' ? 'bg-sage hover:bg-sage-light' : 'bg-rust hover:bg-rust-light'
              }`}
            >
              {busy ? 'Working…' : 'Confirm'}
            </button>
          </>
        }
      >
        {confirmAction?.type === 'delete' && `This will permanently delete ${confirmAction.user.name}'s account.`}
        {confirmAction?.type === 'block' && `${confirmAction.user.name} will no longer be able to log in.`}
        {confirmAction?.type === 'unblock' && `${confirmAction.user.name} will regain access to their account.`}
      </Modal>
    </div>
  );
}
