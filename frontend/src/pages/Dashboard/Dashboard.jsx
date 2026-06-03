import { useEffect, useState } from 'react';
import { streams, students, subjects, examTypes } from '../../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState({
    streams: 0,
    students: 0,
    subjects: 0,
    exams: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      streams.list(),
      students.list(),
      subjects.list(),
      examTypes.list(),
    ])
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
    {
      label: 'Class Streams',
      value: stats.streams,
      icon: 'bi-diagram-3-fill',
      color: '#2563a8',
    },
    {
      label: 'Students',
      value: stats.students,
      icon: 'bi-people-fill',
      color: '#10b981',
    },
    {
      label: 'Subjects',
      value: stats.subjects,
      icon: 'bi-book-fill',
      color: '#f59e0b',
    },
    {
      label: 'Exam Types',
      value: stats.exams,
      icon: 'bi-clipboard-data-fill',
      color: '#8b5cf6',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">
            Ikonex Academy — Student Management Overview
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Stats */}
          <div className="stat-grid">
            {cards.map((c) => (
              <div
                className="stat-card"
                key={c.label}
                style={{ borderLeft: `4px solid ${c.color}` }}
              >
                <div className="stat-icon" style={{ color: c.color }}>
                  <i className={`bi ${c.icon}`} style={{ fontSize: 26 }}></i>
                </div>

                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.label}</div>
              </div>
            ))}
          </div>

          {/* Quick Links */}
          <div className="card mt-4">
            <div className="card-header">
              <i className="bi bi-lightning-charge-fill"></i> Quick Links
            </div>

            <div
              className="card-body"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}
            >
              {[
                {
                  href: '/students',
                  label: 'Register Student',
                  icon: 'bi-person-plus-fill',
                },
                {
                  href: '/streams',
                  label: 'Add Stream',
                  icon: 'bi-diagram-3-fill',
                },
                {
                  href: '/subjects',
                  label: 'Add Subject',
                  icon: 'bi-journal-plus',
                },
                {
                  href: '/scores',
                  label: 'Record Scores',
                  icon: 'bi-pencil-square',
                },
                {
                  href: '/reports',
                  label: 'Generate Reports',
                  icon: 'bi-bar-chart-fill',
                },
              ].map((l) => (
                <a key={l.href} href={l.href} className="btn btn-ghost">
                  <i className={`bi ${l.icon}`} style={{ marginRight: 6 }}></i>
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}