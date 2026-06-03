import { useEffect, useState } from 'react';
import { streams as streamsApi, students as studentsApi, examTypes as examApi, scores as scoresApi } from '../../api/client';

export default function Reports() {
  const [streamList, setStreamList] = useState([]);
  const [studentList, setStudentList] = useState([]);
  const [examList, setExamList] = useState([]);

  const [selectedStream, setSelectedStream] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedExam, setSelectedExam] = useState('');

  useEffect(() => {
    Promise.all([streamsApi.list(), examApi.list()])
      .then(([str, ex]) => {
        setStreamList(Array.isArray(str) ? str : str.results || []);
        setExamList(Array.isArray(ex) ? ex : ex.results || []);
      });
  }, []);

  useEffect(() => {
    const params = {};
    if (selectedStream) params.stream = selectedStream;
    studentsApi.list(params).then((r) => setStudentList(Array.isArray(r) ? r : r.results || []));
  }, [selectedStream]);

  const reportCardUrl = selectedStudent
    ? studentsApi.reportCardUrl(selectedStudent, selectedExam)
    : null;

  const classReportUrl = (selectedStream && selectedExam)
    ? scoresApi.classReportUrl(selectedStream, selectedExam)
    : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Reports</div>
          <div className="page-sub">Generate PDF report cards and class performance reports</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Individual Report Card */}
        <div className="card">
          <div className="card-header">📄 Individual Report Card</div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Class Stream</label>
              <select className="form-control" value={selectedStream} onChange={(e) => { setSelectedStream(e.target.value); setSelectedStudent(''); }}>
                <option value="">All Streams</option>
                {streamList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Student *</label>
              <select className="form-control" value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}>
                <option value="">— Select Student —</option>
                {studentList.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.admission_number})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Exam / Term</label>
              <select className="form-control" value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
                <option value="">All Exams</option>
                {examList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            {reportCardUrl ? (
              <a href={reportCardUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Download Report Card PDF
              </a>
            ) : (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', opacity: .5 }} disabled>
                Select a student first
              </button>
            )}
          </div>
        </div>

        {/* Class Report */}
        <div className="card">
          <div className="card-header">📊 Class Performance Report</div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Class Stream *</label>
              <select className="form-control" value={selectedStream} onChange={(e) => setSelectedStream(e.target.value)}>
                <option value="">— Select Stream —</option>
                {streamList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Exam / Term *</label>
              <select className="form-control" value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
                <option value="">— Select Exam —</option>
                {examList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div style={{ height: 60 }} /> {/* spacer to align buttons */}
            {classReportUrl ? (
              <a href={classReportUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Download Class Report PDF
              </a>
            ) : (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', opacity: .5 }} disabled>
                Select stream and exam first
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
