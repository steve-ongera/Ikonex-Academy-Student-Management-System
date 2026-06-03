import { useEffect, useState } from 'react';
import { subjects as api, streams as streamsApi } from '../../api/client';

function SubjectModal({ subject, streams, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: subject?.name || '',
    code: subject?.code || '',
    description: subject?.description || '',
    stream_ids: subject?.streams?.map((s) => s.id) || [],
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleStream = (id) => {
    setForm((f) => ({
      ...f,
      stream_ids: f.stream_ids.includes(id)
        ? f.stream_ids.filter((x) => x !== id)
        : [...f.stream_ids, id],
    }));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.code) { setError('Name and code are required'); return; }
    setSaving(true);
    try {
      subject ? await api.update(subject.id, form) : await api.create(form);
      onSaved();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{subject ? 'Edit Subject' : 'New Subject'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <div className="form-group">
            <label className="form-label">Subject Name *</label>
            <input className="form-control" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Subject Code *</label>
            <input className="form-control" placeholder="e.g. MATH" value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={2} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Assign to Streams</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {streams.map((s) => (
                <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.stream_ids.includes(s.id)}
                    onChange={() => toggleStream(s.id)} />
                  {s.name}
                </label>
              ))}
            </div>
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

export default function Subjects() {
  const [data, setData] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.list(), streamsApi.list()])
      .then(([s, st]) => {
        setData(Array.isArray(s) ? s : s.results || []);
        setStreamList(Array.isArray(st) ? st : st.results || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this subject?')) return;
    try { await api.delete(id); load(); } catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Subjects</div>
          <div className="page-sub">Manage subjects and stream assignments</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Subject</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="loading">Loading...</div> : (
            <table>
              <thead>
                <tr><th>Code</th><th>Subject Name</th><th>Streams</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={4}><div className="empty-state">No subjects yet.</div></td></tr>
                ) : data.map((s) => (
                  <tr key={s.id}>
                    <td><code style={{ fontFamily: 'DM Mono, monospace', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{s.code}</code></td>
                    <td><strong>{s.name}</strong></td>
                    <td>
                      <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                        {s.streams?.map((st) => (
                          <span key={st.id} className="badge badge-blue">{st.name}</span>
                        ))}
                        {(!s.streams || s.streams.length === 0) && <span className="text-muted">None</span>}
                      </div>
                    </td>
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
        <SubjectModal
          subject={modal === 'create' ? null : modal}
          streams={streamList}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
