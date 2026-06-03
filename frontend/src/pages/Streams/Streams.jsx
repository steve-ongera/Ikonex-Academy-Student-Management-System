import { useEffect, useState } from 'react';
import { streams as api } from '../../api/client';

function StreamModal({ stream, onClose, onSaved }) {
  const [form, setForm] = useState({ name: stream?.name || '', description: stream?.description || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError('Name is required'); return; }
    setSaving(true);
    try {
      stream ? await api.update(stream.id, form) : await api.create(form);
      onSaved();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{stream ? 'Edit Stream' : 'New Class Stream'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <div className="form-group">
            <label className="form-label">Stream Name *</label>
            <input className="form-control" placeholder="e.g. Form 1A"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={3} placeholder="Optional description"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Streams() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | stream object

  const load = () => {
    setLoading(true);
    api.list()
      .then((r) => setData(Array.isArray(r) ? r : r.results || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this stream? Students must be reassigned first.')) return;
    try { await api.delete(id); load(); } catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Class Streams</div>
          <div className="page-sub">Manage school class streams</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Stream</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="loading">Loading...</div> : (
            <table>
              <thead>
                <tr>
                  <th>Stream Name</th>
                  <th>Description</th>
                  <th>Students</th>
                  <th>Subjects</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={5}><div className="empty-state">No streams yet. Create one!</div></td></tr>
                ) : data.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td className="text-muted">{s.description || '—'}</td>
                    <td><span className="badge badge-blue">{s.student_count}</span></td>
                    <td><span className="badge badge-green">{s.subject_count}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(s)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <StreamModal
          stream={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
