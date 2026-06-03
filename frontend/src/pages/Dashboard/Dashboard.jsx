import { useEffect, useState } from 'react';
import { streams, students, subjects, examTypes } from '../../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState({ streams: 0, students: 0, subjects: 0, exams: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([streams.list(), students.list(), subjects.list(), examTypes.list()])
      .then(([s, st, sub, ex]) => {
        setStats({
          streams: s.count ?? s.results?.length ?? (Array.isArray(s) ? s.length : 0),
          students: st.count ?? st.results?.length ?? (Array.isArray(st) ? st.length : 0),
          subjects: sub.count ?? sub.results?.length ?? (Array.isArray(sub) ? sub.length : 0),
          exams: ex.count ?? ex.results?.length ?? (Array.isArray(ex) ? ex.length : 0),
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Class Streams', value: stats.streams, icon: '🏫', color: '#2563a8' },
    { label: 'Students', value: stats.students, icon: '👤', color: '#10b981' },
    { label: 'Subjects', value: stats.subjects, icon: '📚', color: '#f59e0b' },
    { label: 'Exam Types', value: stats.exams, icon: '📝', color: '#8b5cf6' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Ikonex Academy — Student Management Overview</div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          <div className="stat-grid">
            {cards.map((c) => (
              <div className="stat-card" key={c.label} style={{ borderLeftColor: c.color }}>
                <div style={{ fontSize: 28 }}>{c.icon}</div>
                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.label}</div>
              </div>
            ))}
          </div>

          <div className="card mt-4">
            <div className="card-header">Quick Links</div>
            <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {[
                { href: '/students', label: 'Register Student' },
                { href: '/streams', label: 'Add Stream' },
                { href: '/subjects', label: 'Add Subject' },
                { href: '/scores', label: 'Record Scores' },
                { href: '/reports', label: 'Generate Reports' },
              ].map((l) => (
                <a key={l.href} href={l.href} className="btn btn-ghost">{l.label}</a>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
