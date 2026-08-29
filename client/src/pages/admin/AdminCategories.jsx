import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';

const emptyForm = { name: '', description: '', isActive: true };

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // category being edited, or {} for new
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    categoryService.list().then(setCategories).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditing({});
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '', isActive: cat.isActive });
    setEditing(cat);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing._id) {
        await categoryService.update(editing._id, form);
        showToast('Category updated successfully');
      } else {
        await categoryService.create(form);
        showToast('Category created successfully');
      }
      setEditing(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await categoryService.remove(deleteTarget._id);
      showToast('Category deleted successfully');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const toggleActive = async (cat) => {
    try {
      await categoryService.update(cat._id, { isActive: !cat.isActive });
      setCategories((prev) => prev.map((c) => (c._id === cat._id ? { ...c, isActive: !c.isActive } : c)));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-heading">Categories</h1>
          <p className="mt-1 text-sm text-ink-light">Manage the property type categories shown across the site.</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add category
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : categories.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
                  <th className="py-3 pr-4 font-medium">Name</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Active</th>
                  <th className="py-3 pr-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id} className="border-b border-stone/50 dark:border-white/5">
                    <td className="py-3 pr-4 font-medium text-ink dark:text-ivory">{c.name}</td>
                    <td className="line-clamp-1 max-w-xs py-3 pr-4 text-ink-light">{c.description}</td>
                    <td className="py-3 pr-4">
                      <button
                        onClick={() => toggleActive(c)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.isActive ? 'bg-sage/10 text-sage' : 'bg-ink/10 text-ink-light dark:bg-white/10'}`}
                      >
                        {c.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(c)} aria-label="Edit" className="rounded-lg p-1.5 text-ink-light hover:bg-stone/50 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(c)} aria-label="Delete" className="rounded-lg p-1.5 text-ink-light hover:bg-rust/10 hover:text-rust">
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
          <EmptyState icon={Tag} title="No categories yet" description="Add a category to help organize listings." actionLabel="Add category" onAction={openCreate} />
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? 'Edit category' : 'Add category'}>
        <form onSubmit={handleSave} className="space-y-4 text-left">
          <div>
            <label className="label">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input resize-none" />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink dark:text-ivory">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 rounded accent-brass" />
            Active
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete this category?"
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
        This will permanently remove "{deleteTarget?.name}".
      </Modal>
    </div>
  );
}
