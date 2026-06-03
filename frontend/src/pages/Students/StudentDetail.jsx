import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { students as api, examTypes as examApi } from '../../api/client';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [results, setResults] = useState(null);
  const [examList, setExamList] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(id), examApi.list()])
      .then(([s, ex]) => {
        setStudent(s);
        const exams = Array.isArray(ex) ? ex : ex.results || [];
        setExamList(exams);
        if (exams.length) setSelectedExam(exams[0].id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api.results(id, selectedExam || undefined)
      .then(setResults)
      .catch(console.error);
  }, [id, selectedExam]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!student) return <div className="error-msg">Student not found.</div>;

  const reportUrl = api.reportCardUrl(id, selectedExam);

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
          <div className="page-title" style={{ marginTop: 8 }}>{student.full_name}</div>
          <div className="page-sub">Adm: {student.admission_number} · Stream: {student.stream_name}</div>
        </div>
        <a href={reportUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
          📄 Download Report Card
        </a>
      </div>

      {/* Exam selector */}
      <div className="flex gap-2 mt-4" style={{ marginBottom: 16 }}>
        <select className="form-control" style={{ maxWidth: 260 }}
          value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
          <option value="">All Exams</option>
          {examList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>

      {results && (
        <>
          {/* Summary */}
          <div className="stat-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Total Marks', value: results.total_marks, color: '#2563a8' },
              { label: 'Average Score', value: `${results.average_score}%`, color: '#10b981' },
              { label: 'Grade', value: results.grade, color: '#f59e0b' },
              { label: 'Class Position', value: results.class_position ?? '—', color: '#8b5cf6' },
            ].map((s) => (
              <div className="stat-card" key={s.label} style={{ borderLeftColor: s.color }}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ fontSize: 24 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Score breakdown */}
          <div className="card">
            <div className="card-header">Subject Performance</div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Subject</th><th>Score</th><th>Max Score</th><th>%</th><th>Grade</th></tr>
                </thead>
                <tbody>
                  {results.scores.length === 0 ? (
                    <tr><td colSpan={5}><div className="empty-state">No scores recorded yet.</div></td></tr>
                  ) : results.scores.map((s) => (
                    <tr key={s.subject}>
                      <td><strong>{s.subject}</strong> <span className="text-muted">({s.subject_code})</span></td>
                      <td>{s.score}</td>
                      <td className="text-muted">{s.max_score}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            height: 6, width: 80, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden'
                          }}>
                            <div style={{
                              height: '100%', width: `${s.percentage}%`,
                              background: s.percentage >= 70 ? '#10b981' : s.percentage >= 50 ? '#f59e0b' : '#ef4444',
                            }} />
                          </div>
                          {s.percentage}%
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${s.percentage >= 70 ? 'badge-green' : s.percentage >= 50 ? 'badge-yellow' : 'badge-red'}`}>
                          {s.percentage >= 70 ? 'Good' : s.percentage >= 50 ? 'Average' : 'Below Avg'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
