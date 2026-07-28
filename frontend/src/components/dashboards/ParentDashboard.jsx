import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Carousel from '../Carousel';
// ICON/LOGO USED HERE: Importing icons from Lucide
import { 
  HeartPulse, CheckCircle2, AlertOctagon, CalendarDays, 
  GraduationCap, Bell, ArrowRight, ClipboardList, Plus
} from 'lucide-react';

const ParentDashboard = ({ initialTab }) => {
  const { t } = useLanguage();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  
  const [attendance, setAttendance] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [healthAlerts, setHealthAlerts] = useState([]);
  const [welfare, setWelfare] = useState([]);
  const [leaves, setLeaves] = useState([]);
  
  // Default to dashboard subTab
  const [subTab, setSubTab] = useState('dashboard'); // 'dashboard' or 'attendance' or 'health' or 'welfare' or 'leave'

  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'leaves') {
        setSubTab('leave');
      } else if (initialTab === 'attendance' || initialTab === 'health' || initialTab === 'welfare') {
        setSubTab(initialTab);
      } else {
        setSubTab('dashboard');
      }
    }
  }, [initialTab]);

  // Request Leave Form
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const loadParentDetails = async () => {
    try {
      const res = await api.get('/api/students');
      setChildren(res.data);
      if (res.data.length > 0) {
        setSelectedChild(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load children profiles", err);
    }
  };

  useEffect(() => {
    loadParentDetails();
  }, []);

  const loadChildData = async (childId) => {
    // Fetch attendance
    try {
      const res = await api.get(`/api/attendance/student/${childId}`);
      setAttendance(res.data);
    } catch (err) {
      console.error("Failed to load attendance", err);
    }

    // Fetch health records
    try {
      const res = await api.get(`/api/health/records/${childId}`);
      setHealthRecords(res.data);
    } catch (err) {
      console.error("Failed to load health records", err);
    }

    // Fetch alerts
    try {
      const res = await api.get(`/api/health/alerts/student/${childId}`);
      setHealthAlerts(res.data);
    } catch (err) {
      console.error("Failed to load health alerts", err);
    }

    // Fetch welfare
    try {
      const res = await api.get(`/api/welfare/student/${childId}`);
      setWelfare(res.data);
    } catch (err) {
      console.error("Failed to load welfare schemes", err);
    }

    // Fetch leaves
    try {
      const res = await api.get(`/api/leaves/student/${childId}`);
      setLeaves(res.data);
    } catch (err) {
      console.error("Failed to load leaves", err);
    }
  };

  useEffect(() => {
    if (selectedChild) {
      loadChildData(selectedChild.id);
    }
  }, [selectedChild]);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!selectedChild) return;
    try {
      const payload = {
        student: { id: selectedChild.id },
        startDate,
        endDate,
        reason,
        status: 'PENDING'
      };
      await api.post('/api/leaves', payload);
      alert("Leave requested submitted successfully! Warden will review.");
      setStartDate(''); setEndDate(''); setReason('');
      loadChildData(selectedChild.id);
    } catch (err) {
      alert("Failed to submit leave request.");
    }
  };

  // Calculate stats
  const getAttendanceStats = () => {
    if (attendance.length === 0) return { present: 0, percent: 100 };
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const leave = attendance.filter(a => a.status === 'LEAVE').length;
    const percent = ((present + leave) / attendance.length) * 100;
    return { present, total: attendance.length, percent: Math.round(percent) };
  };

  const attStats = getAttendanceStats();

  if (children.length === 0) {
    return (
      <div className="glass-premium p-8 rounded-3xl border border-slate-200/80 text-center max-w-lg mx-auto mt-12 shadow-md glow-indigo animate-fade-in">
        <AlertOctagon className="h-12 w-12 text-rose-600 mx-auto mb-4 animate-bounce" />
        <h3 className="text-lg font-extrabold text-slate-800">No Student Linked</h3>
        <p className="text-slate-600 text-xs mt-2.5 font-semibold leading-relaxed">
          Please contact the school Principal to link your parent account with your child's GR Student ID record.
        </p>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      {/* Child Selector */}
      <div className="p-4 rounded-3xl border border-slate-200 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 position-relative overflow-hidden glow-indigo" style={{ background: 'linear-gradient(135deg, #eef2f7 0%, #e0e9f5 100%)' }}>
        <div className="z-10">
          <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest">Linked Children</span>
          <div className="d-flex gap-2 mt-2">
            {children.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedChild(c)}
                className={`btn px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                  selectedChild?.id === c.id 
                    ? 'bg-indigo-600 border-indigo-650 text-white shadow-md' 
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {c.firstName} {c.lastName}
              </button>
            ))}
          </div>
        </div>
        
        {selectedChild && (
          <div className="text-start text-md-end text-xs text-slate-500 font-bold z-10 d-flex flex-column gap-1">
            <p className="m-0">Class: <span className="text-slate-800">{selectedChild.gradeLevel}</span></p>
            <p className="m-0">Hostel: <span className="text-slate-800">{selectedChild.hostelBuilding || "Unallocated"} - Room {selectedChild.roomNumber || "N/A"}</span></p>
          </div>
        )}
      </div>

      {selectedChild && (
        <>
          {/* Active Health Alert Warning */}
          {healthAlerts.filter(a => a.status === 'OPEN').map(alert => (
            <div key={alert.id} className="p-3 bg-rose-50 border border-rose-150 text-rose-700 text-xs font-bold rounded-2xl d-flex align-items-center gap-3 animate-pulse glow-rose">
              {/* ICON USED HERE: AlertOctagon */}
              <AlertOctagon className="h-6 w-6 text-rose-600 shrink-0" />
              <div>
                <h4 className="font-extrabold text-[10px] text-rose-600 text-uppercase tracking-wider m-0">{t('alertHealthEmergency')}</h4>
                <p className="mt-0.5 mb-0">"{alert.description}" (Severity: {alert.severity}) • Wardens are taking action.</p>
              </div>
            </div>
          ))}

          {/* Subtab: Dashboard Overview */}
          {subTab === 'dashboard' && (
            <div className="d-flex flex-column gap-4 animate-fade-in">
              {/* Child Status Metrics Grid */}
              <div className="row g-4 font-sans">
                <div className="col-12 col-md-3">
                  <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 h-100 bg-white">
                    {/* ICON USED HERE: ClipboardList */}
                    <div className="h-12 w-12 rounded-xl bg-indigo-50 border border-indigo-100 d-flex align-items-center justify-content-center text-indigo-600 shrink-0">
                      <ClipboardList className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">Attendance</span>
                      <h3 className="text-xl font-black text-slate-800 mt-0.5 mb-0">{attStats.percent}%</h3>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-3">
                  <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 h-100 bg-white">
                    {/* ICON USED HERE: HeartPulse */}
                    <div className="h-12 w-12 rounded-xl bg-rose-50 border border-rose-100 d-flex align-items-center justify-content-center text-rose-600 shrink-0">
                      <HeartPulse className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">Latest Hb</span>
                      <h3 className="text-xl font-black text-slate-805 mt-0.5 mb-0">
                        {healthRecords.length > 0 ? `${healthRecords[0].hemoglobin} g/dL` : 'No Data'}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-3">
                  <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 h-100 bg-white">
                    {/* ICON USED HERE: GraduationCap */}
                    <div className="h-12 w-12 rounded-xl bg-emerald-50 border border-emerald-100 d-flex align-items-center justify-content-center text-emerald-600 shrink-0">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">Welfare Distributed</span>
                      <h3 className="text-xl font-black text-slate-800 mt-0.5 mb-0">
                        {welfare.filter(w => w.status === 'DISTRIBUTED').length}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-3">
                  <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 h-100 bg-white">
                    {/* ICON USED HERE: CalendarDays */}
                    <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-100 d-flex align-items-center justify-content-center text-amber-600 shrink-0">
                      <CalendarDays className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">Latest Leave</span>
                      <h3 className="text-sm font-extrabold text-slate-800 mt-1 mb-0 uppercase">
                        {leaves.length > 0 ? leaves[0].status : 'None'}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>


            </div>
          )}

          {subTab === 'attendance' && (
            <div className="row g-4 animate-fade-in">
              {/* Present Circle card */}
              <div className="col-12 col-md-4">
                <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column align-items-center justify-content-center gap-3 glow-indigo h-100 bg-white">
                  <h4 className="font-extrabold text-slate-800 text-xs text-uppercase tracking-wider m-0 text-center">Attendance Rate</h4>
                  <div className="position-relative h-32 w-32 d-flex align-items-center justify-content-center">
                    <svg className="position-absolute" style={{ top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="rgba(0,0,0,0.03)" strokeWidth="8" fill="transparent" />
                      <circle 
                        cx="50" cy="50" r="40" stroke="#6366f1" strokeWidth="8" fill="transparent"
                        strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * attStats.percent) / 100}
                      />
                    </svg>
                    <span className="text-2xl font-black text-slate-808">{attStats.percent}%</span>
                  </div>
                  <p className="text-xs text-slate-500 font-bold m-0 text-center">{attStats.present} of {attStats.total} days present/leave</p>
                </div>
              </div>

              {/* Attendance Log List */}
              <div className="col-12 col-md-8">
                <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden h-100 bg-white">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-extrabold text-slate-808 text-sm m-0">Check-in Logs</h3>
                  </div>
                  <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover align-middle mb-0 text-slate-700">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="py-2.5 px-4 font-bold text-slate-500 text-uppercase tracking-wider text-[10px]" style={{ letterSpacing: '0.05em' }}>Date</th>
                          <th className="py-2.5 px-4 font-bold text-slate-500 text-uppercase tracking-wider text-[10px] text-end" style={{ letterSpacing: '0.05em' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-xs">
                        {attendance.length === 0 ? (
                          <tr>
                            <td colSpan="2" className="py-4 text-center text-slate-500 font-bold italic">No attendance records logged yet.</td>
                          </tr>
                        ) : (
                          attendance.map(log => (
                            <tr key={log.id} className="transition-colors">
                              <td className="py-2.5 px-4 text-slate-700">{log.date}</td>
                              <td className="py-2.5 px-4 text-end">
                                <span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase border ${
                                  log.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600 border-emerald-250' : log.status === 'LEAVE' ? 'bg-amber-50 text-amber-600 border-amber-250' : 'bg-rose-50 text-rose-600 border-rose-250'
                                }`}>
                                  {log.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subtab: Health cards list */}
          {subTab === 'health' && (
            <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-extrabold text-slate-800 m-0">Child Physical Health Card</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {healthRecords.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 font-bold italic">No checkup records saved.</div>
                ) : (
                  healthRecords.map(rec => (
                    <div key={rec.id} className="p-4 d-flex flex-column gap-3 hover:bg-slate-50 transition-colors">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-xs font-bold text-slate-500">Date: {rec.checkupDate}</span>
                        <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-full text-uppercase">Checkup Log</span>
                      </div>
                      <div className="row g-3 text-xs font-bold text-slate-550">
                        <div className="col-6 col-md-3">
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150">
                            <p className="text-[9px] text-slate-400 text-uppercase m-0">Height</p>
                            <p className="text-slate-800 mt-1 mb-0 text-sm font-black">{rec.height} cm</p>
                          </div>
                        </div>
                        <div className="col-6 col-md-3">
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150">
                            <p className="text-[9px] text-slate-400 text-uppercase m-0">Weight</p>
                            <p className="text-slate-800 mt-1 mb-0 text-sm font-black">{rec.weight} kg</p>
                          </div>
                        </div>
                        <div className="col-6 col-md-3">
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150">
                            <p className="text-[9px] text-slate-400 text-uppercase m-0">Hemoglobin</p>
                            <p className="text-rose-600 mt-1 mb-0 text-sm font-black">{rec.hemoglobin} g/dL</p>
                          </div>
                        </div>
                        <div className="col-6 col-md-3">
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150">
                            <p className="text-[9px] text-slate-400 text-uppercase m-0">Blood Pressure</p>
                            <p className="text-slate-800 mt-1 mb-0 text-sm font-black">{rec.bloodPressure || "N/A"}</p>
                          </div>
                        </div>
                      </div>
                      {rec.remarks && <p className="text-xs text-slate-600 font-medium italic mt-1 mb-0">Comments: "{rec.remarks}"</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Subtab: Welfare scholarships */}
          {subTab === 'welfare' && (
            <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-extrabold text-slate-800 m-0">Tribal Scholarship & Uniform Distribution Status</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {welfare.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 font-bold italic">No welfare entries logged.</div>
                ) : (
                  welfare.map(w => (
                    <div key={w.id} className="p-4 d-flex justify-content-between align-items-center hover:bg-slate-50 transition-colors">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm m-0">{w.itemType} ({w.academicYear})</h4>
                        {w.benefitAmount && <p className="text-xs text-slate-555 font-bold mt-1 mb-0">Amount Disbursed: Rs {w.benefitAmount}</p>}
                        {w.distributionDate && <p className="text-xs text-slate-555 font-bold mb-0">Received on: {w.distributionDate}</p>}
                      </div>
                      <span className={`px-3 py-1 rounded-full font-bold text-xs uppercase border ${
                        w.status === 'DISTRIBUTED' ? 'bg-emerald-50 text-emerald-600 border-emerald-250' : 'bg-amber-50 text-amber-600 border-amber-250'
                      }`}>
                        {w.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          {/* Subtab: Leaves tracking & requests */}
          {subTab === 'leave' && (
            <div className="row g-4 animate-fade-in">
              {/* Apply Leave form */}
              <div className="col-12 col-lg-4">
                <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3">
                  <h3 className="font-extrabold text-slate-800 m-0">Request Home Visit</h3>
                  <form onSubmit={handleApplyLeave} className="d-flex flex-column gap-3">
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="d-block text-[10px] font-bold text-slate-500 text-uppercase mb-1">Start Date</label>
                        <input
                          type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                          className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                        />
                      </div>
                      <div className="col-6">
                        <label className="d-block text-[10px] font-bold text-slate-500 text-uppercase mb-1">End Date</label>
                        <input
                          type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                          className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="d-block text-[10px] font-bold text-slate-500 text-uppercase mb-1">Reason for Home Visit</label>
                      <textarea
                        value={reason} onChange={(e) => setReason(e.target.value)}
                        placeholder="Specify details (e.g. Summer harvesting, family emergency)..."
                        className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-semibold focus:outline-none" rows="3" required
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn w-100 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                    >
                      Submit Leave Request
                    </button>
                  </form>
                </div>
              </div>

              {/* Leave requests list */}
              <div className="col-12 col-lg-8">
                <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden h-100">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-extrabold text-slate-800 m-0">Leave History</h3>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
                    {leaves.length === 0 ? (
                      <div className="p-4 text-center text-slate-500 font-bold italic">No leaves requested.</div>
                    ) : (
                      leaves.map(l => (
                        <div key={l.id} className="p-3 d-flex justify-content-between align-items-center hover:bg-slate-50 transition-colors">
                          <div>
                            <p className="text-xs font-bold text-slate-805 m-0">Dates: {l.startDate} to {l.endDate}</p>
                            <p className="text-[10px] text-slate-555 font-bold mt-1 mb-0">Reason: "{l.reason}"</p>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase border ${
                            l.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600 border-emerald-250' : l.status === 'REJECTED' ? 'bg-rose-50 text-rose-600 border-rose-250' : 'bg-amber-50 text-amber-600 border-amber-250'
                          }`}>
                            {l.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ParentDashboard;
