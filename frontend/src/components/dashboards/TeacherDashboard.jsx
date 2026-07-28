import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Carousel from '../Carousel';
// ICON/LOGO USED HERE: Importing icons from Lucide
import { 
  Users, CheckCircle2, HeartPulse, ShieldAlert, 
  GraduationCap, ClipboardList, PlusCircle, Calendar, AlertCircle
} from 'lucide-react';

const TeacherDashboard = ({ initialTab }) => {
  const { t } = useLanguage();
  const [mentees, setMentees] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendanceStates, setAttendanceStates] = useState({}); // { studentId: 'PRESENT'|'ABSENT'|'LEAVE' }
  const [remarksStates, setRemarksStates] = useState({}); // { studentId: remarksString }
  
  // Tab control
  const [subTab, setSubTab] = useState('dashboard'); // 'dashboard', 'students', 'attendance', 'welfare'

  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'dashboard') {
        setSubTab('dashboard');
      } else if (initialTab === 'students') {
        setSubTab('students');
      } else if (initialTab === 'attendance') {
        setSubTab('attendance');
      } else if (initialTab === 'welfare') {
        setSubTab('welfare');
      } else {
        setSubTab('dashboard');
      }
    }
  }, [initialTab]);

  // Health Record Modal
  const [showHealthModal, setShowHealthModal] = useState(false);
  const [targetStudent, setTargetStudent] = useState(null);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [hemoglobin, setHemoglobin] = useState('');
  const [bp, setBp] = useState('');
  const [allergies, setAllergies] = useState('');
  const [healthRemarks, setHealthRemarks] = useState('');

  // Emergency Alert Modal
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [alertSeverity, setAlertSeverity] = useState('HIGH');
  const [alertDescription, setAlertDescription] = useState('');

  // Welfare Modal
  const [welfareItems, setWelfareItems] = useState([]);
  const [showWelfareModal, setShowWelfareModal] = useState(false);
  const [welfareItemType, setWelfareItemType] = useState('SCHOLARSHIP');
  const [welfareAmount, setWelfareAmount] = useState('');
  const [welfareYear, setWelfareYear] = useState('2026-27');

  const loadMentees = async () => {
    let studentList = [];
    
    // Load mentees
    try {
      const res = await api.get('/api/students');
      studentList = res.data;
      setMentees(studentList);
    } catch (err) {
      console.error("Failed to load assigned mentees", err);
    }
    
    // Load daily attendance
    try {
      const attRes = await api.get(`/api/attendance/mentor-daily?date=${attendanceDate}`);
      const initialAtt = {};
      const initialRemarks = {};
      
      // Default all to PRESENT
      studentList.forEach(s => {
        initialAtt[s.id] = 'PRESENT';
        initialRemarks[s.id] = '';
      });

      // Override with recorded attendance
      attRes.data.forEach(log => {
        initialAtt[log.student.id] = log.status;
        initialRemarks[log.student.id] = log.remarks || '';
      });

      setAttendanceStates(initialAtt);
      setRemarksStates(initialRemarks);
    } catch (err) {
      console.error("Failed to load attendance logs", err);
    }
  };

  useEffect(() => {
    loadMentees();
  }, [attendanceDate]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceStates(prev => ({ ...prev, [studentId]: status }));
  };

  const handleRemarkChange = (studentId, val) => {
    setRemarksStates(prev => ({ ...prev, [studentId]: val }));
  };

  const submitAttendance = async () => {
    try {
      const payload = mentees.map(s => ({
        studentId: s.id,
        status: attendanceStates[s.id] || 'PRESENT',
        remarks: remarksStates[s.id] || '',
        date: attendanceDate
      }));
      await api.post('/api/attendance/mark', payload);
      alert("Attendance marked successfully!");
      loadMentees();
    } catch (err) {
      alert("Failed to record attendance logs");
    }
  };

  const handleAddHealthRecord = async (e) => {
    e.preventDefault();
    if (!targetStudent) return;
    try {
      const payload = {
        student: { id: targetStudent.id },
        checkupDate: new Date().toISOString().slice(0, 10),
        height: parseFloat(height),
        weight: parseFloat(weight),
        hemoglobin: parseFloat(hemoglobin),
        bloodPressure: bp,
        allergies,
        remarks: healthRemarks
      };
      await api.post('/api/health/records', payload);
      alert("Health card updated successfully!");
      setShowHealthModal(false);
      // Clear
      setHeight(''); setWeight(''); setHemoglobin(''); setBp(''); setAllergies(''); setHealthRemarks('');
    } catch (err) {
      alert("Failed to submit health metrics");
    }
  };

  const handleTriggerEmergency = async (e) => {
    e.preventDefault();
    if (!targetStudent) return;
    try {
      const payload = {
        student: { id: targetStudent.id },
        severity: alertSeverity,
        description: alertDescription
      };
      await api.post('/api/health/alerts', payload);
      alert("EMERGENCY ALERT RAISED! Wardens and Administrators have been notified.");
      setShowEmergencyModal(false);
      setAlertDescription('');
    } catch (err) {
      alert("Failed to raise emergency alert.");
    }
  };

  const handleAddWelfare = async (e) => {
    e.preventDefault();
    if (!targetStudent) return;
    try {
      const payload = {
        student: { id: targetStudent.id },
        itemType: welfareItemType,
        benefitAmount: welfareItemType === 'SCHOLARSHIP' ? parseFloat(welfareAmount) : null,
        academicYear: welfareYear,
        status: 'PENDING'
      };
      await api.post('/api/welfare', payload);
      alert("Welfare/Benefit entry recorded as PENDING. Admin will process distribution.");
      setShowWelfareModal(false);
      setWelfareAmount('');
    } catch (err) {
      alert("Failed to save scheme entry.");
    }
  };

  const loadWelfareItems = async (studentId) => {
    try {
      const res = await api.get(`/api/welfare/student/${studentId}`);
      setWelfareItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      {/* Header card */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 p-4 rounded-3xl text-slate-800 shadow-sm d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 position-relative overflow-hidden border border-slate-200 font-sans glow-emerald">
        <div className="d-flex align-items-center gap-3.5 z-10">
          <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-emerald-600">
            {/* ICON USED HERE: Users */}
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight gradient-text-emerald m-0">Classroom & Mentorship Portal</h2>
            <p className="text-slate-550 text-xs mt-1 mb-0 font-semibold">Manage academic logs, mark daily attendance, and update student medical cards.</p>
          </div>
        </div>
        <div className="bg-white border border-emerald-100 px-4 py-2.5 rounded-xl text-emerald-700 text-xs font-bold d-flex align-items-center gap-1.5 shadow-sm z-10">
          <span>{mentees.length} Assigned Mentees</span>
        </div>
      </div>

      {/* Tab: Dashboard Overview */}
      {subTab === 'dashboard' && (
        <div className="d-flex flex-column gap-4 animate-fade-in">
          {/* Quick Metrics Grid */}
          <div className="row g-4">
            {/* Mentees Count Card */}
            <div className="col-12 col-md-4">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 d-flex align-items-center justify-content-center text-indigo-600 shrink-0">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">{t('statMenteesCount')}</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">{mentees.length}</h3>
                </div>
              </div>
            </div>

            {/* Attendance Status Card */}
            <div className="col-12 col-md-4">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-100 d-flex align-items-center justify-content-center text-emerald-600 shrink-0">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">Today's Attendance</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">
                    {Object.values(attendanceStates).filter(v => v === 'PRESENT').length} Present
                  </h3>
                  <span className="text-[9px] text-slate-500 font-bold">
                    {Object.values(attendanceStates).filter(v => v === 'ABSENT').length} Absent • {Object.values(attendanceStates).filter(v => v === 'LEAVE').length} Leave
                  </span>
                </div>
              </div>
            </div>

            {/* Emergency Broadcasts Warning Card */}
            <div className="col-12 col-md-4">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-rose-50 border border-rose-100 d-flex align-items-center justify-content-center text-rose-600 shrink-0">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">Quick Emergency Alert</span>
                  <p className="text-xs mt-1 mb-0 text-slate-500 font-bold">Broadcast high-severity health concerns directly to admin.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Info & Guidelines */}
          <div className="glass-premium p-4 rounded-3xl border border-slate-200 bg-white shadow-sm">
            <h4 className="font-extrabold text-slate-808 text-sm mb-3">Teacher & Mentor Duties</h4>
            <div className="row g-3 text-xs text-slate-600 font-semibold">
              <div className="col-12 col-md-6">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <h5 className="font-bold text-slate-808 text-xs mb-1">Mark daily attendance</h5>
                  <p className="mb-0 text-slate-500">Ensure the classroom attendance roster is updated before 11:30 AM every school day.</p>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <h5 className="font-bold text-slate-808 text-xs mb-1">Health & Checkups</h5>
                  <p className="mb-0 text-slate-500">Update height, weight, and Hb values during monthly school physical checks.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Attendance marking */}
      {subTab === 'attendance' && (
        <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden animate-fade-in">
          <div className="px-4 py-3 border-b border-slate-100 d-flex justify-content-between align-items-center bg-slate-50/50">
            <h3 className="font-extrabold text-slate-805 m-0">Mark Daily Attendance</h3>
            <div className="d-flex align-items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-450" />
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {mentees.length === 0 ? (
              <div className="p-4 text-center text-slate-500 text-xs font-semibold">No students assigned to you.</div>
            ) : (
              mentees.map(s => (
                <div key={s.id} className="p-3 row g-3 align-items-center hover:bg-slate-50/50 border-bottom border-slate-100 m-0">
                  <div className="col-12 col-md-4">
                    <h4 className="font-bold text-slate-800 m-0">{s.firstName} {s.lastName}</h4>
                    <p className="text-xs text-slate-500 font-semibold mb-0">ID: {s.studentUniqueId} • Class: {s.gradeLevel}</p>
                  </div>
                  
                  {/* Status switches */}
                  <div className="col-12 col-md-4">
                    <div className="d-flex gap-1 bg-slate-50 p-1.5 rounded-xl border border-slate-200 w-fit">
                      {['PRESENT', 'ABSENT', 'LEAVE'].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(s.id, st)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wider uppercase transition-all duration-200 btn border-0 ${
                            attendanceStates[s.id] === st 
                              ? (st === 'PRESENT' ? 'bg-emerald-600 text-white shadow-md' : st === 'ABSENT' ? 'bg-rose-600 text-white shadow-md' : 'bg-amber-500 text-white shadow-md')
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Remarks */}
                  <div className="col-12 col-md-4">
                    <input
                      type="text"
                      value={remarksStates[s.id] || ''}
                      onChange={(e) => handleRemarkChange(s.id, e.target.value)}
                      placeholder="Add comments/remarks..."
                      className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {mentees.length > 0 && (
            <div className="p-4 bg-slate-50/50 border-t border-slate-100 d-flex justify-content-end">
              <button
                onClick={submitAttendance}
                className="btn bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
              >
                Submit Attendance Log
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab: Student Details */}
      {subTab === 'students' && (
        <div className="row g-4 animate-fade-in">
          {mentees.map(s => (
            <div key={s.id} className="col-12 col-md-6">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3 hover:scale-[1.01] transition-all glow-indigo h-100 bg-white">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-lg m-0">{s.firstName} {s.lastName}</h3>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5 mb-0">Unique ID: {s.studentUniqueId} • Class: {s.gradeLevel} • Room: {s.roomNumber || "Unallocated"}</p>
                </div>

                <div className="d-flex flex-column gap-2">
                  <button
                    onClick={() => { setTargetStudent(s); setShowHealthModal(true); }}
                    className="btn w-100 d-flex align-items-center justify-content-center gap-1.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition-all shadow-sm font-bold text-xs"
                  >
                    {/* ICON USED HERE: PlusCircle */}
                    <PlusCircle className="h-4 w-4 text-emerald-600" />
                    <span>Log Health Check</span>
                  </button>

                  <button
                    onClick={() => { setTargetStudent(s); setShowEmergencyModal(true); }}
                    className="btn w-100 d-flex align-items-center justify-content-center gap-1.5 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-150 text-rose-600 rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    {/* ICON USED HERE: ShieldAlert */}
                    <ShieldAlert className="h-4 w-4 text-rose-600" />
                    <span>Trigger Emergency Alert</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Welfare Schemes */}
      {subTab === 'welfare' && (
        <div className="row g-4 animate-fade-in">
          {mentees.map(s => (
            <div key={s.id} className="col-12 col-md-6">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3 hover:scale-[1.01] transition-all glow-indigo h-100 bg-white">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-lg m-0">{s.firstName} {s.lastName}</h3>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5 mb-0">Unique ID: {s.studentUniqueId} • Class: {s.gradeLevel}</p>
                  </div>
                  <button
                    onClick={() => { setTargetStudent(s); setShowWelfareModal(true); loadWelfareItems(s.id); }}
                    className="btn bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md d-flex align-items-center gap-1"
                  >
                    {/* ICON USED HERE: GraduationCap */}
                    <GraduationCap className="h-4 w-4" />
                    <span>Manage Welfare</span>
                  </button>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl">
                  <h5 className="font-bold text-slate-700 text-xs mb-1">Benefit History Summary</h5>
                  <p className="text-xs text-slate-500 m-0 font-medium">Click "Manage Welfare" to inspect tribal scholarship records, school uniform status, and add new distribution log requests.</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Health Modal */}
      {showHealthModal && targetStudent && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '450px' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1">Record Medical Checkup</h3>
            <p className="text-xs text-slate-500 mb-3 font-bold">Student: {targetStudent.firstName} {targetStudent.lastName}</p>
            <form onSubmit={handleAddHealthRecord} className="d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Height (cm)</label>
                  <input
                    type="number" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Weight (kg)</label>
                  <input
                    type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Hemoglobin (g/dL) *</label>
                  <input
                    type="number" step="0.1" value={hemoglobin} onChange={(e) => setHemoglobin(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Blood Pressure</label>
                  <input
                    type="text" value={bp} onChange={(e) => setBp(e.target.value)} placeholder="110/70"
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1">Allergies</label>
                <input
                  type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)}
                  className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1">{t('lblRemarks')}</label>
                <textarea
                  value={healthRemarks} onChange={(e) => setHealthRemarks(e.target.value)}
                  className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-semibold focus:outline-none" rows="2"
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowHealthModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Welfare Modal */}
      {showWelfareModal && targetStudent && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '500px', maxHeight: '90vh' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1">Government Welfare Schemes</h3>
            <p className="text-xs text-slate-500 mb-3 font-bold">Student: {targetStudent.firstName} {targetStudent.lastName}</p>
            
            {/* Record Form */}
            <form onSubmit={handleAddWelfare} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl d-flex flex-column gap-3 mb-4">
              <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest m-0">Apply for Scheme / Item</h4>
              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Item/Benefit Type</label>
                  <select
                    value={welfareItemType} onChange={(e) => setWelfareItemType(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-705 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="SCHOLARSHIP">Scholarship Money</option>
                    <option value="UNIFORM">School Uniform</option>
                    <option value="TEXTBOOK">Textbooks / Workbooks</option>
                    <option value="BEDDING">Bedding / Blanket</option>
                    <option value="STATIONERY">Stationery Kit</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Academic Year</label>
                  <input
                    type="text" value={welfareYear} onChange={(e) => setWelfareYear(e.target.value)}
                    placeholder="2026-27" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
              </div>
              
              {welfareItemType === 'SCHOLARSHIP' && (
                <div>
                  <label className="d-block text-xs font-bold text-slate-500 mb-1">Benefit Amount (Rs)</label>
                  <input
                    type="number" value={welfareAmount} onChange={(e) => setWelfareAmount(e.target.value)}
                    placeholder="Amount" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn w-100 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
              >
                Submit Distribution Request
              </button>
            </form>

            {/* List Current Items */}
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 pl-1">Recorded Benefits History</h4>
            <div className="d-flex flex-column gap-2 max-h-40 overflow-y-auto">
              {welfareItems.length === 0 ? (
                <p className="text-xs text-slate-500 italic pl-1 m-0">No schemes recorded.</p>
              ) : (
                welfareItems.map(item => (
                  <div key={item.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl d-flex justify-content-between align-items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-800 m-0">{item.itemType} ({item.academicYear})</p>
                      {item.benefitAmount && <p className="text-[10px] text-slate-500 font-bold mt-0.5 mb-0">Amount: Rs {item.benefitAmount}</p>}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase border ${
                      item.status === 'DISTRIBUTED' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="d-flex justify-content-end pt-3 mt-3 border-t border-slate-100">
              <button
                type="button" onClick={() => setShowWelfareModal(false)}
                className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Modal */}
      {showEmergencyModal && targetStudent && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-rose-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '450px' }}>
            <h3 className="text-xl font-extrabold text-rose-600 d-flex align-items-center gap-2 mb-1">
              {/* ICON USED HERE: ShieldAlert */}
              <ShieldAlert className="h-6 w-6" />
              <span>Raise Emergency Health Alert</span>
            </h3>
            <p className="text-xs text-slate-500 mb-3 font-bold">Student: {targetStudent.firstName} {targetStudent.lastName}</p>
            <form onSubmit={handleTriggerEmergency} className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1">Severity Level</label>
                <select
                  value={alertSeverity} onChange={(e) => setAlertSeverity(e.target.value)}
                  className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-705 rounded-xl text-xs font-bold focus:outline-none"
                >
                  <option value="MEDIUM">Medium Concern (Fever, pain)</option>
                  <option value="HIGH">High Severity (Injury, breathing issues)</option>
                  <option value="EMERGENCY">EMERGENCY (Critical, needs hospitalization)</option>
                </select>
              </div>

              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1">Describe Medical Concern *</label>
                <textarea
                  value={alertDescription} onChange={(e) => setAlertDescription(e.target.value)}
                  placeholder="Detail the symptoms, issue, or help needed..."
                  className="form-control px-3 py-2 bg-white border border-slate-208 rounded-xl text-xs font-bold focus:outline-none" rows="3" required
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowEmergencyModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Broadcast Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
