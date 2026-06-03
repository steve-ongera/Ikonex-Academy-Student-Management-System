import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { students as api, streams as streamsApi } from '../../api/client';

function StudentModal({ student, streams, onClose, onSaved }) {
  const [form, setForm] = useState({
    admission_number: student?.admission_number || '',
    first_name: student?.first_name || '',
    last_name: student?.last_name || '',
    gender: student?.gender || 'M',
    date_of_birth: student?.date_of_birth || '',
    stream: student?.stream || '',
    guardian_name: student?.guardian_name || '',
    guardian_phone: student?.guardian_phone || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async () => {
    if (!form.admission_number || !form.first_name || !form.last_name || !form.stream) {
      setError('Please fill all required fields'); return;
    }
    setSaving(true);
    try {
      student ? await api.update(student.id, form) : await api.create(form);
      onSaved();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{student ? 'Edit Student' : 'Register Student'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <div className="form-group">
              <label className="form-label">Admission No *</label>
              <input className="form-control" value={form.admission_number} onChange={set('admission_number')} />
            </div>
            <div className="form-group">
              <label className="form-label">Class Stream *</label>
              <select className="form-control" value={form.stream} onChange={set('stream')}>
                <option value="">— Select —</option>
                {streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input className="form-control" value={form.first_name} onChange={set('first_name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input className="form-control" value={form.last_name} onChange={set('last_name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-control" value={form.gender} onChange={set('gender')}>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input className="form-control" type="date" value={form.date_of_birth} onChange={set('date_of_birth')} />
            </div>
            <div className="form-group">
              <label className="form-label">Guardian Name</label>
              <input className="form-control" value={form.guardian_name} onChange={set('guardian_name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Guardian Phone</label>
              <input className="form-control" value={form.guardian_phone} onChange={set('guardian_phone')} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Student'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Students() {
  const [data, setData] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filterStream, setFilterStream] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const params = {};
    if (filterStream) params.stream = filterStream;
    if (search) params.search = search;
    api.list(params)
      .then((r) => setData(Array.isArray(r) ? r : r.results || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    streamsApi.list().then((r) => setStreamList(Array.isArray(r) ? r : r.results || []));
  }, []);

  useEffect(load, [filterStream, search]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return;
    try { await api.delete(id); load(); } catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Students</div>
          <div className="page-sub">Register and manage student records</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ Register Student</button>
      </div>

      <div className="search-bar">
        <input className="form-control" placeholder="Search name or admission no..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-control" style={{ maxWidth: 180 }}
          value={filterStream} onChange={(e) => setFilterStream(e.target.value)}>
          <option value="">All Streams</option>
          {streamList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="loading">Loading...</div> : (
            <table>
              <thead>
                <tr>
                  <th>Adm No</th><th>Name</th><th>Stream</th><th>Gender</th><th>Guardian</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={6}><div className="empty-state">No students found.</div></td></tr>
                ) : data.map((s) => (
                  <tr key={s.id}>
                    <td><code style={{ fontFamily: 'DM Mono, monospace' }}>{s.admission_number}</code></td>
                    <td><strong>{s.full_name}</strong></td>
                    <td><span className="badge badge-blue">{s.stream_name}</span></td>
                    <td>{s.gender === 'M' ? 'Male' : s.gender === 'F' ? 'Female' : 'Other'}</td>
                    <td className="text-muted">{s.guardian_name || '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/students/${s.id}`)}>View</button>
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
        <StudentModal
          student={modal === 'create' ? null : modal}
          streams={streamList}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
