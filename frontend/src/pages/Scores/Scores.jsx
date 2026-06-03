import { useEffect, useState } from 'react';
import { scores as api, students as studentsApi, subjects as subjectsApi, examTypes as examApi, streams as streamsApi } from '../../api/client';

function ScoreModal({ score, students, subjects, examTypes, onClose, onSaved }) {
  const [form, setForm] = useState({
    student: score?.student || '',
    subject: score?.subject || '',
    exam_type: score?.exam_type || '',
    score: score?.score || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async () => {
    if (!form.student || !form.subject || !form.exam_type || form.score === '') {
      setError('All fields are required'); return;
    }
    setSaving(true);
    try {
      score ? await api.update(score.id, form) : await api.create(form);
      onSaved();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{score ? 'Edit Score' : 'Record Score'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <div className="form-group">
            <label className="form-label">Student *</label>
            <select className="form-control" value={form.student} onChange={set('student')}>
              <option value="">— Select Student —</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.admission_number})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select className="form-control" value={form.subject} onChange={set('subject')}>
              <option value="">— Select Subject —</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Exam / Assessment *</label>
            <select className="form-control" value={form.exam_type} onChange={set('exam_type')}>
              <option value="">— Select Exam —</option>
              {examTypes.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Score *</label>
            <input className="form-control" type="number" min={0} step={0.5}
              value={form.score} onChange={set('score')} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Score'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Scores() {
  const [data, setData] = useState([]);
  const [studentList, setStudentList] = useState([]);
  const [subjectList, setSubjectList] = useState([]);
  const [examList, setExamList] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [tab, setTab] = useState('entry'); // 'entry' | 'class'

  // Filters
  const [filterStudent, setFilterStudent] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterExam, setFilterExam] = useState('');

  // Class performance
  const [cpStream, setCpStream] = useState('');
  const [cpSubject, setCpSubject] = useState('');
  const [cpExam, setCpExam] = useState('');
  const [cpData, setCpData] = useState(null);
  const [cpLoading, setCpLoading] = useState(false);

  const loadLists = () => {
    Promise.all([studentsApi.list(), subjectsApi.list(), examApi.list(), streamsApi.list()])
      .then(([st, sub, ex, str]) => {
        setStudentList(Array.isArray(st) ? st : st.results || []);
        setSubjectList(Array.isArray(sub) ? sub : sub.results || []);
        setExamList(Array.isArray(ex) ? ex : ex.results || []);
        setStreamList(Array.isArray(str) ? str : str.results || []);
      });
  };

  const loadScores = () => {
    setLoading(true);
    const params = {};
    if (filterStudent) params.student = filterStudent;
    if (filterSubject) params.subject = filterSubject;
    if (filterExam) params.exam_type = filterExam;
    api.list(params)
      .then((r) => setData(Array.isArray(r) ? r : r.results || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadLists(); }, []);
  useEffect(loadScores, [filterStudent, filterSubject, filterExam]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this score?')) return;
    try { await api.delete(id); loadScores(); } catch (e) { alert(e.message); }
  };

  const loadClassPerformance = async () => {
    if (!cpStream || !cpSubject || !cpExam) { alert('Select stream, subject, and exam'); return; }
    setCpLoading(true);
    try {
      const r = await api.classPerformance({ stream: cpStream, subject: cpSubject, exam_type: cpExam });
      setCpData(r);
    } catch (e) { alert(e.message); }
    finally { setCpLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Scores & Assessment</div>
          <div className="page-sub">Record and review student scores</div>
        </div>
        <div className="flex gap-2">
          <button className={`btn ${tab === 'entry' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('entry')}>Score Entry</button>
          <button className={`btn ${tab === 'class' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('class')}>Class Performance</button>
        </div>
      </div>

      {tab === 'entry' && (
        <>
          <div className="search-bar">
            <select className="form-control" style={{ maxWidth: 220 }}
              value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
              <option value="">All Students</option>
              {studentList.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
            <select className="form-control" style={{ maxWidth: 180 }}
              value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
              <option value="">All Subjects</option>
              {subjectList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className="form-control" style={{ maxWidth: 200 }}
              value={filterExam} onChange={(e) => setFilterExam(e.target.value)}>
              <option value="">All Exams</option>
              {examList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={() => setModal('create')}>+ Record Score</button>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading">Loading...</div> : (
                <table>
                  <thead>
                    <tr><th>Student</th><th>Subject</th><th>Exam</th><th>Score</th><th>Max</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {data.length === 0 ? (
                      <tr><td colSpan={6}><div className="empty-state">No scores recorded.</div></td></tr>
                    ) : data.map((s) => (
                      <tr key={s.id}>
                        <td>{s.student_name}</td>
                        <td>{s.subject_name}</td>
                        <td>{s.exam_type_name}</td>
                        <td><strong>{s.score}</strong></td>
                        <td className="text-muted">{s.max_score}</td>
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
        </>
      )}

      {tab === 'class' && (
        <>
          <div className="flex gap-2" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
            <select className="form-control" style={{ maxWidth: 180 }}
              value={cpStream} onChange={(e) => setCpStream(e.target.value)}>
              <option value="">Select Stream</option>
              {streamList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className="form-control" style={{ maxWidth: 200 }}
              value={cpSubject} onChange={(e) => setCpSubject(e.target.value)}>
              <option value="">Select Subject</option>
              {subjectList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className="form-control" style={{ maxWidth: 200 }}
              value={cpExam} onChange={(e) => setCpExam(e.target.value)}>
              <option value="">Select Exam</option>
              {examList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={loadClassPerformance} disabled={cpLoading}>
              {cpLoading ? 'Loading...' : 'View Performance'}
            </button>
          </div>

          {cpData && (
            <div className="card">
              <div className="card-header">
                Class Performance — Average: <strong>{cpData.average}%</strong> · {cpData.total_students} students
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Pos</th><th>Student</th><th>Adm No</th><th>Score</th><th>Max</th><th>%</th></tr>
                  </thead>
                  <tbody>
                    {cpData.results.map((r) => (
                      <tr key={r.student_id}>
                        <td><span className="badge badge-blue">{r.position}</span></td>
                        <td><strong>{r.student_name}</strong></td>
                        <td className="text-muted">{r.admission_number}</td>
                        <td>{r.score}</td>
                        <td className="text-muted">{r.max_score}</td>
                        <td>
                          <span className={`badge ${r.percentage >= 70 ? 'badge-green' : r.percentage >= 50 ? 'badge-yellow' : 'badge-red'}`}>
                            {r.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {modal && (
        <ScoreModal
          score={modal === 'create' ? null : modal}
          students={studentList}
          subjects={subjectList}
          examTypes={examList}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadScores(); }}
        />
      )}
    </div>
  );
}
