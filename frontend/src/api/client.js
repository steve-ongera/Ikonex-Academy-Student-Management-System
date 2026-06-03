const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

const get = (path) => request(path);
const post = (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) });
const put = (path, data) => request(path, { method: 'PUT', body: JSON.stringify(data) });
const patch = (path, data) => request(path, { method: 'PATCH', body: JSON.stringify(data) });
const del = (path) => request(path, { method: 'DELETE' });

// ── Streams ──────────────────────────────────────────────────────────────────
export const streams = {
  list: () => get('/streams/'),
  get: (id) => get(`/streams/${id}/`),
  create: (data) => post('/streams/', data),
  update: (id, data) => put(`/streams/${id}/`, data),
  delete: (id) => del(`/streams/${id}/`),
  students: (id) => get(`/streams/${id}/students/`),
  subjects: (id) => get(`/streams/${id}/subjects/`),
};

// ── Subjects ─────────────────────────────────────────────────────────────────
export const subjects = {
  list: () => get('/subjects/'),
  get: (id) => get(`/subjects/${id}/`),
  create: (data) => post('/subjects/', data),
  update: (id, data) => put(`/subjects/${id}/`, data),
  delete: (id) => del(`/subjects/${id}/`),
};

// ── Students ─────────────────────────────────────────────────────────────────
export const students = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/students/${qs ? '?' + qs : ''}`);
  },
  get: (id) => get(`/students/${id}/`),
  create: (data) => post('/students/', data),
  update: (id, data) => put(`/students/${id}/`, data),
  delete: (id) => del(`/students/${id}/`),
  results: (id, examTypeId) =>
    get(`/students/${id}/results/${examTypeId ? `?exam_type=${examTypeId}` : ''}`),
  reportCardUrl: (id, examTypeId) =>
    `${BASE_URL}/students/${id}/report_card/${examTypeId ? `?exam_type=${examTypeId}` : ''}`,
};

// ── Scores ───────────────────────────────────────────────────────────────────
export const scores = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/scores/${qs ? '?' + qs : ''}`);
  },
  create: (data) => post('/scores/', data),
  update: (id, data) => put(`/scores/${id}/`, data),
  delete: (id) => del(`/scores/${id}/`),
  classPerformance: (params) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/scores/class_performance/?${qs}`);
  },
  classReportUrl: (streamId, examTypeId) =>
    `${BASE_URL}/scores/class_report_pdf/?stream=${streamId}&exam_type=${examTypeId}`,
};

// ── Exam Types ───────────────────────────────────────────────────────────────
export const examTypes = {
  list: () => get('/exam-types/'),
  create: (data) => post('/exam-types/', data),
  update: (id, data) => put(`/exam-types/${id}/`, data),
  delete: (id) => del(`/exam-types/${id}/`),
};

// ── Grading Scales ───────────────────────────────────────────────────────────
export const gradingScales = {
  list: () => get('/grading-scales/'),
  create: (data) => post('/grading-scales/', data),
  update: (id, data) => put(`/grading-scales/${id}/`, data),
  delete: (id) => del(`/grading-scales/${id}/`),
};
