import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  HeartPulse, ShieldAlert, AlertTriangle, Check, 
  Activity, Sparkles, Plus, Search, Calendar, RefreshCw 
} from 'lucide-react';

const HealthManager = () => {
  const { t, lang } = useLanguage();
  const { user } = useAuth();

  const [alerts, setAlerts] = useState([]);
  const [students, setStudents] = useState([]);
  const [healthHistory, setHealthHistory] = useState({}); // { studentId: [checkups] }
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Modals Control
  const [showAddCheckup, setShowAddCheckup] = useState(false);
  const [showRaiseAlert, setShowRaiseAlert] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);

  // Form states - Checkup
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [hemoglobin, setHemoglobin] = useState('');
  const [bp, setBp] = useState('');
  const [temp, setTemp] = useState('');
  const [allergies, setAllergies] = useState('');
  const [remarks, setRemarks] = useState('');

  // Form states - Alert
  const [alertSeverity, setAlertSeverity] = useState('HIGH');
  const [alertDesc, setAlertDesc] = useState('');

  // Form states - Resolve
  const [resolveAction, setResolveAction] = useState('');

  const loadHealthData = async () => {
    setLoading(true);
    let studentList = [];

    // Load alerts
    try {
      const res = await api.get('/api/health/alerts');
      setAlerts(res.data);
    } catch (err) {
      console.error("Failed to load alerts", err);
    }

    // Load students
    try {
      const res = await api.get('/api/students/all');
      studentList = res.data;
      setStudents(studentList);
    } catch (err) {
      console.error("Failed to load student profiles", err);
    }

    // Load latest checkup for each student
    if (studentList.length > 0) {
      const historyTemp = {};
      await Promise.all(studentList.map(async (s) => {
        try {
          const hRes = await api.get(`/api/health/records/${s.id}`);
          historyTemp[s.id] = hRes.data;
        } catch (err) {
          // ignore individual load errors
        }
      }));
      setHealthHistory(historyTemp);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    loadHealthData();
  }, []);

  const handleAddCheckup = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      const payload = {
        student: { id: selectedStudent.id },
        checkupDate: new Date().toISOString().slice(0, 10),
        height: parseFloat(height),
        weight: parseFloat(weight),
        hemoglobin: parseFloat(hemoglobin),
        bloodPressure: bp,
        temperature: parseFloat(temp) || 37.0,
        allergies,
        remarks
      };
      await api.post('/api/health/records', payload);
      alert("Health screening log saved successfully!");
      setShowAddCheckup(false);
      // Clear
      setHeight(''); setWeight(''); setHemoglobin(''); setBp(''); setTemp(''); setAllergies(''); setRemarks('');
      loadHealthData();
    } catch (err) {
      alert("Failed to submit health metrics.");
    }
  };

  const handleRaiseAlert = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      const payload = {
        student: { id: selectedStudent.id },
        severity: alertSeverity,
        description: alertDesc
      };
      await api.post('/api/health/alerts', payload);
      alert("Emergency Medical Alert successfully broadcasted!");
      setShowRaiseAlert(false);
      setAlertDesc('');
      loadHealthData();
    } catch (err) {
      alert("Failed to register alert.");
    }
  };

  const handleResolveAlert = async (e) => {
    e.preventDefault();
    if (!selectedAlert) return;
    try {
      await api.put(`/api/health/alerts/${selectedAlert.id}/resolve?actionTaken=${resolveAction}`);
      alert("Emergency medical alert status updated to RESOLVED.");
      setShowResolveModal(false);
      setResolveAction('');
      loadHealthData();
    } catch (err) {
      alert("Failed to resolve alert.");
    }
  };

  // Helper check status of Hb (Hemoglobin)
  const getHbBadge = (hb) => {
    if (!hb) return { text: "No Data", class: "bg-slate-100 text-slate-500 border border-slate-200" };
    if (hb < 9.0) return { text: "Severe Anemia", class: "bg-rose-50 text-rose-600 border border-rose-200 animate-pulse font-black" };
    if (hb <= 11.5) return { text: "Mild Anemia", class: "bg-amber-50 text-amber-600 border border-amber-200 font-bold" };
    return { text: "Normal Hb", class: "bg-emerald-50 text-emerald-600 border border-emerald-200 font-medium" };
  };

  const filteredStudents = students.filter(s => 
    `${s.firstName} ${s.lastName} ${s.studentUniqueId}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const canModify = user.role === 'TEACHER' || user.role === 'WARDEN' || user.role === 'ADMIN';

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      
      {/* Header and Sync */}
      <div className="bg-indigo-50 border border-slate-200 p-4 rounded-3xl text-slate-800 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 position-relative glow-indigo">
        <div className="d-flex align-items-center gap-3 z-3">
          <div className="bg-indigo-50 p-2.5 rounded-3 border border-indigo-100 text-indigo-600 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
            {/* ICON USED HERE: HeartPulse */}
            <HeartPulse style={{ width: '24px', height: '24px' }} />
          </div>
          <div>
            <h2 className="fs-5 fw-bold d-flex align-items-center gap-2 m-0">
              <span className="gradient-text">{t('navHealth')}</span>
              <span className="bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-pill uppercase text-indigo-600 font-monospace" style={{ fontSize: '9px', fontWeight: 900 }}>
                Medical Screenings
              </span>
            </h2>
            <p className="text-slate-500 text-xs mt-1 fw-bold mb-0">Track growth logs, anemia risk states, and resolve active alerts.</p>
          </div>
        </div>
        <button 
          onClick={loadHealthData}
          className="btn btn-sm btn-light border border-slate-200 rounded-xl px-3 py-2 text-xs fw-bold text-slate-700 d-flex align-items-center gap-2 shadow-sm z-3"
        >
          {/* ICON USED HERE: RefreshCw */}
          <RefreshCw style={{ width: '14px', height: '14px' }} className={`text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Active Medical Emergencies (Open Alerts) */}
      <div className="d-flex flex-column gap-3">
        <h3 className="text-xs fw-bold text-slate-500 text-uppercase d-flex align-items-center gap-2 ps-1" style={{ letterSpacing: '0.05em' }}>
          {/* ICON USED HERE: ShieldAlert */}
          <ShieldAlert style={{ width: '16px', height: '16px' }} className="text-danger" />
          <span>Active Medical Emergency Cases</span>
        </h3>
        
        <div className="row g-3">
          {alerts.filter(a => a.status === 'OPEN').length === 0 ? (
            <div className="col-12">
              <div className="glass-premium p-4 rounded-4 d-flex align-items-center gap-3 border border-slate-200 text-slate-600 text-xs fw-bold shadow-sm">
                {/* ICON USED HERE: Check */}
                <Check style={{ width: '18px', height: '18px' }} className="text-emerald-600 p-0.5 bg-emerald-50 rounded-circle border border-emerald-250 shrink-0" />
                <span>All stable. There are no active emergency cases registered at the moment.</span>
              </div>
            </div>
          ) : (
            alerts.filter(a => a.status === 'OPEN').map(alert => (
              <div key={alert.id} className="col-12 col-md-6">
                <div 
                  className="glass-premium p-4 rounded-4 border border-rose-200 bg-rose-50 shadow-sm position-relative overflow-hidden d-flex flex-column justify-content-between glow-rose"
                  style={{ minHeight: '180px' }}
                >
                  <div className="position-absolute start-0 top-0 bottom-0 bg-rose-600" style={{ width: '6px' }} />
                  
                  <div className="ps-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <h4 className="fw-bold text-slate-800 fs-6 m-0 leading-tight">
                          {alert.student.firstName} {alert.student.lastName}
                        </h4>
                        <p className="text-slate-500 mt-1 fw-bold mb-0" style={{ fontSize: '10px' }}>
                          UDISE ID: {alert.student.studentUniqueId} • Class: {alert.student.gradeLevel} • Room: {alert.student.roomNumber || "N/A"}
                        </p>
                      </div>
                      <span className="bg-rose-50 text-rose-600 border border-rose-250 px-2 py-0.5 rounded-pill uppercase font-monospace" style={{ fontSize: '9px', fontWeight: 900 }}>
                        {alert.severity}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 fw-semibold leading-relaxed bg-white border border-slate-100 p-3 rounded-xl mt-3 mb-0">
                      "{alert.description}"
                    </p>
                  </div>

                  <div className="ps-3 mt-3 d-flex align-items-center justify-content-between pt-3 border-top border-slate-100">
                    <span className="text-slate-500 fw-semibold" style={{ fontSize: '10px' }}>
                      Raised: {new Date(alert.createdAt).toLocaleString()}
                    </span>
                    {canModify && (
                      <button
                        onClick={() => { setSelectedAlert(alert); setShowResolveModal(true); }}
                        className="btn btn-danger bg-rose-600 border-0 text-white rounded-xl text-xs fw-bold px-3 py-1.5 shadow-sm"
                      >
                        Resolve Case
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Roster & Search */}
      <div className="glass-premium rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-bottom border-slate-100 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 bg-slate-50">
          <h3 className="fw-bold text-slate-800 fs-6 m-0">Student Medical Cards Index</h3>
          
          <div className="d-flex align-items-center gap-2 w-100 w-sm-auto">
            <div className="position-relative flex-grow-1 flex-sm-grow-0">
              {/* ICON USED HERE: Search */}
              <Search className="position-absolute start-0 top-50 translate-middle-y ms-3 text-slate-400" style={{ width: '16px', height: '16px' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name or GR ID..."
                className="form-control ps-5 py-2 border-slate-200 rounded-xl text-xs fw-bold text-slate-700 bg-white"
                style={{ width: '100%', minWidth: '220px' }}
              />
            </div>
            {user.role === 'TEACHER' && (
              <button
                onClick={() => {
                  if (students.length === 0) return;
                  setSelectedStudent(students[0]);
                  setShowAddCheckup(true);
                }}
                className="btn btn-primary d-flex align-items-center gap-1 bg-indigo-600 border-0 px-3.5 py-2 rounded-xl text-xs fw-bold shadow-sm shrink-0"
              >
                {/* ICON USED HERE: Plus */}
                <Plus style={{ width: '16px', height: '16px' }} />
                <span>Log Checkup</span>
              </button>
            )}
            {(user.role === 'WARDEN' || user.role === 'TEACHER') && (
              <button
                onClick={() => {
                  if (students.length === 0) return;
                  setSelectedStudent(students[0]);
                  setShowRaiseAlert(true);
                }}
                className="btn btn-outline-danger d-flex align-items-center gap-1 bg-rose-50 border-rose-150 px-3.5 py-2 rounded-xl text-xs fw-bold shrink-0"
              >
                {/* ICON USED HERE: ShieldAlert */}
                <ShieldAlert style={{ width: '16px', height: '16px' }} />
                <span>Raise Alert</span>
              </button>
            )}
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="table-light border-bottom border-slate-100 font-monospace" style={{ fontSize: '9px', fontWeight: 'bold' }}>
                <th className="py-3 px-4">GR ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Class / Room</th>
                <th className="py-3 px-4">Latest Checkup</th>
                <th className="py-3 px-4">Height & Weight</th>
                <th className="py-3 px-4">Hb (Hemoglobin) State</th>
                <th className="py-3 px-4">Allergies</th>
              </tr>
            </thead>
            <tbody className="text-xs fw-semibold">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-slate-500 fw-bold">{t('alertNoRecords')}</td>
                </tr>
              ) : (
                filteredStudents.map(s => {
                  const logs = healthHistory[s.id] || [];
                  const latest = logs.length > 0 ? logs[0] : null;
                  const hbBadge = latest ? getHbBadge(latest.hemoglobin) : getHbBadge(null);

                  return (
                    <tr key={s.id}>
                      <td className="py-3 px-4 fw-bold text-indigo-650">{s.studentUniqueId}</td>
                      <td className="py-3 px-4">
                        <p className="fw-bold text-slate-800 m-0 leading-normal">{s.firstName} {s.lastName}</p>
                        <p className="text-slate-400 uppercase m-0 mt-0.5" style={{ fontSize: '9px', letterSpacing: '0.05em' }}>{s.gender}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-700 fw-bold m-0">{s.gradeLevel}</p>
                        <p className="text-slate-450 m-0 mt-0.5" style={{ fontSize: '10px' }}>Room: {s.roomNumber || "Unallocated"}</p>
                      </td>
                      <td className="py-3 px-4">
                        {latest ? (
                          <div className="d-flex align-items-center gap-1 text-slate-600">
                            {/* ICON USED HERE: Calendar */}
                            <Calendar style={{ width: '14px', height: '14px' }} className="text-slate-450" />
                            <span>{latest.checkupDate}</span>
                          </div>
                        ) : (
                          <span className="text-slate-450 italic fw-normal">No record</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {latest ? (
                          <div className="text-slate-600 fw-semibold">
                            <p className="m-0"><span className="text-slate-450">H:</span> {latest.height} cm</p>
                            <p className="m-0"><span className="text-slate-450">W:</span> {latest.weight} kg</p>
                          </div>
                        ) : (
                          <span className="text-slate-450 italic fw-normal">N/A</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {latest ? (
                          <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold text-slate-800">{latest.hemoglobin} g/dL</span>
                            <span className={`px-2 py-0.5 rounded-pill uppercase font-monospace border`} style={{ fontSize: '9px', fontWeight: 900 }}>
                              {hbBadge.text}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-450 italic fw-normal">N/A</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {latest && latest.allergies ? (
                          <span className="text-slate-600 bg-slate-50 border border-slate-150 px-2 py-1 rounded-xl text-xs fw-semibold">{latest.allergies}</span>
                        ) : (
                          <span className="text-slate-450 italic fw-normal">None</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Checkup Modal */}
      {showAddCheckup && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 bg-white border border-slate-150 shadow-lg animate-slide-up" style={{ maxWidth: '480px' }}>
            <h3 className="fw-bold text-slate-800 fs-5 mb-2">Record Medical Checkup</h3>
            <div className="mb-3">
              <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">Select Student</label>
              <select
                value={selectedStudent?.id || ''}
                onChange={(e) => setSelectedStudent(students.find(s => s.id === parseInt(e.target.value)))}
                className="form-select py-2 px-3 border-slate-200 text-slate-700 rounded-xl text-xs fw-semibold bg-white"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentUniqueId})</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddCheckup} className="d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Height (cm)</label>
                  <input
                    type="number" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)}
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Weight (kg)</label>
                  <input
                    type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)}
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Hemoglobin (g/dL) *</label>
                  <input
                    type="number" step="0.1" value={hemoglobin} onChange={(e) => setHemoglobin(e.target.value)}
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Blood Pressure</label>
                  <input
                    type="text" value={bp} onChange={(e) => setBp(e.target.value)} placeholder="110/70"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white"
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Temperature (°C)</label>
                  <input
                    type="number" step="0.1" value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="37.0"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white"
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs fw-bold text-slate-500 mb-1">Allergies</label>
                  <input
                    type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)}
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="d-block text-xs fw-bold text-slate-500 mb-1">{t('lblRemarks')}</label>
                <textarea
                  value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" rows="2"
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-2">
                <button
                  type="button" onClick={() => setShowAddCheckup(false)}
                  className="btn btn-light border border-slate-200 text-slate-600 text-xs fw-bold rounded-xl px-3.5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary bg-indigo-600 border-0 text-white text-xs fw-bold rounded-xl px-3.5 py-2 shadow-sm"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Raise Alert Modal */}
      {showRaiseAlert && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 bg-white border border-slate-150 shadow-lg animate-slide-up" style={{ maxWidth: '480px' }}>
            <h3 className="fw-bold text-rose-600 d-flex align-items-center gap-2 fs-5 mb-4">
              {/* ICON USED HERE: ShieldAlert */}
              <ShieldAlert style={{ width: '22px', height: '22px' }} />
              <span>Raise Emergency Alert</span>
            </h3>
            
            <div className="mb-3">
              <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">Select Student</label>
              <select
                value={selectedStudent?.id || ''}
                onChange={(e) => setSelectedStudent(students.find(s => s.id === parseInt(e.target.value)))}
                className="form-select py-2 px-3 border-slate-200 text-slate-700 rounded-xl text-xs fw-semibold bg-white"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentUniqueId})</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleRaiseAlert} className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-xs fw-bold text-slate-500 mb-1">Severity Level</label>
                <select
                  value={alertSeverity} onChange={(e) => setAlertSeverity(e.target.value)}
                  className="form-select py-2 px-3 border-slate-200 text-slate-750 rounded-xl text-xs fw-semibold bg-white"
                >
                  <option value="MEDIUM">Medium Concern (Fever, pain)</option>
                  <option value="HIGH">High Severity (Injury, breathing issues)</option>
                  <option value="EMERGENCY">EMERGENCY (Critical hospitalization)</option>
                </select>
              </div>

              <div>
                <label className="d-block text-xs fw-bold text-slate-500 mb-1">Describe Medical Issue *</label>
                <textarea
                  value={alertDesc} onChange={(e) => setAlertDesc(e.target.value)}
                  placeholder="Details of symptoms..."
                  className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" rows="3" required
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-2">
                <button
                  type="button" onClick={() => setShowRaiseAlert(false)}
                  className="btn btn-light border border-slate-200 text-slate-600 text-xs fw-bold rounded-xl px-3.5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger bg-rose-600 border-0 text-white text-xs fw-bold rounded-xl px-3.5 py-2 shadow-sm"
                >
                  Broadcast Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Alert Modal */}
      {showResolveModal && selectedAlert && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 bg-white border border-slate-150 shadow-lg animate-slide-up" style={{ maxWidth: '480px' }}>
            <h3 className="fw-bold text-slate-800 fs-5 mb-1">Resolve Health Case</h3>
            <p className="text-slate-500 fw-bold mb-4" style={{ fontSize: '11px' }}>
              Student: {selectedAlert.student.firstName} {selectedAlert.student.lastName}
            </p>
            <form onSubmit={handleResolveAlert} className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">Action Taken / Treatment Administered *</label>
                <textarea
                  value={resolveAction} onChange={(e) => setResolveAction(e.target.value)}
                  placeholder="e.g. Prescribed multi-vitamins and iron supplements, fever subsided to 98.4F. Discharged from clinic."
                  className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" rows="3" required
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-2">
                <button
                  type="button" onClick={() => setShowResolveModal(false)}
                  className="btn btn-light border border-slate-200 text-slate-600 text-xs fw-bold rounded-xl px-3.5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-success bg-emerald-600 border-0 text-white text-xs fw-bold rounded-xl px-3.5 py-2 shadow-sm"
                >
                  Mark Case Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthManager;
