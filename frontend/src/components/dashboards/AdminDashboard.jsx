import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import Carousel from '../Carousel';
// ICON/LOGO USED HERE: Importing icons from Lucide
import { 
  Users, AlertCircle, FileText, CheckCircle2, UserCheck, 
  Package, CalendarDays, Plus, UserPlus, RefreshCw, 
  Search, ShieldAlert, BadgeInfo, Download, Trash2, ArrowUpRight, Check
} from 'lucide-react';

const AdminDashboard = ({ initialTab }) => {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  
  const [subTab, setSubTab] = useState('dashboard'); // dashboard, students, approvals, inventory, reports
  const [metrics, setMetrics] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Student Form Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Boy');
  const [grade, setGrade] = useState('5th Standard');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Father');

  // Mentor Assignment
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedMentor, setSelectedMentor] = useState('');

  // Sync subTab with sidebar navigation click (initialTab)
  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'students' || initialTab === 'approvals' || initialTab === 'inventory' || initialTab === 'reports') {
        setSubTab(initialTab);
      } else {
        setSubTab('dashboard');
      }
    }
  }, [initialTab]);

  const loadAdminData = async () => {
    setLoading(true);
    
    // Fetch metrics
    try {
      const res = await api.get('/api/dashboard/metrics');
      setMetrics(res.data);
    } catch (err) {
      console.error("Failed to load metrics", err);
    }

    // Fetch pending users
    try {
      const res = await api.get('/api/admin/pending-users');
      setPendingUsers(res.data);
    } catch (err) {
      console.error("Failed to load pending users", err);
    }

    // Fetch students
    try {
      const res = await api.get('/api/students/all');
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to load student profiles", err);
    }

    // Fetch staff
    try {
      const res = await api.get('/api/admin/staff');
      setTeachers(res.data.filter(u => u.role === 'TEACHER'));
    } catch (err) {
      console.error("Failed to load school staff", err);
    }

    // Fetch inventory
    try {
      const res = await api.get('/api/inventory');
      setInventory(res.data);
    } catch (err) {
      console.error("Failed to load assets", err);
    }

    // Fetch alerts
    try {
      const res = await api.get('/api/health/alerts');
      setAlerts(res.data);
    } catch (err) {
      console.error("Failed to load health alerts", err);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    loadAdminData();
  }, [subTab]);

  const handleApprove = async (userId) => {
    try {
      await api.put(`/api/admin/approve-user/${userId}`);
      alert("Staff account approved successfully!");
      loadAdminData();
    } catch (err) {
      alert("Error approving account.");
    }
  };

  const handleReject = async (userId) => {
    if (window.confirm("Are you sure you want to reject this registration?")) {
      try {
        await api.put(`/api/admin/reject-user/${userId}`);
        loadAdminData();
      } catch (err) {
        alert("Error rejecting user.");
      }
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this student record? This cannot be undone.")) {
      try {
        await api.delete(`/api/students/${id}`);
        alert("Student record removed.");
        loadAdminData();
      } catch (err) {
        alert(err.response?.data || "Deletion failed.");
      }
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        studentUniqueId: studentId,
        firstName,
        lastName,
        dateOfBirth: dob,
        gender,
        gradeLevel: grade,
        guardianName,
        guardianPhone,
        guardianRelation
      };
      await api.post('/api/students', payload);
      alert("Student profile registered successfully!");
      setShowAddModal(false);
      // Clear inputs
      setStudentId(''); setFirstName(''); setLastName(''); setDob(''); setGuardianName(''); setGuardianPhone('');
      loadAdminData();
    } catch (err) {
      alert(err.response?.data || "Failed to register student profile.");
    }
  };

  const handleAssignMentor = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedMentor) return;
    try {
      await api.put(`/api/students/${selectedStudent}/assign-mentor?mentorId=${selectedMentor}`);
      alert("Teacher Mentor assigned successfully!");
      setSelectedStudent(''); setSelectedMentor('');
      loadAdminData();
    } catch (err) {
      alert("Failed to assign mentor.");
    }
  };

  const handleExport = (type, format) => {
    api.get(`/api/reports/${type}/${format}`, { responseType: 'blob' })
      .then((res) => {
        const fileUrl = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = fileUrl;
        link.setAttribute('download', `${type}_report_${new Date().toISOString().slice(0, 10)}.${format === 'excel' ? 'xlsx' : 'pdf'}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch((err) => alert("Failed to generate file download."));
  };

  // Filter students based on query
  const filteredStudents = students.filter(s => 
    `${s.firstName} ${s.lastName} ${s.studentUniqueId} ${s.gradeLevel}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      {/* Upper header */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 p-4 rounded-3xl text-slate-800 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 position-relative overflow-hidden border border-slate-200 glow-indigo">
        {/* Glow */}
        <div className="position-absolute end-0 top-0 w-80 h-80 rounded-full bg-indigo-500/[0.04] blur-[90px]" style={{ pointerEvents: 'none' }} />
        
        <div className="d-flex align-items-center gap-3 z-10 font-sans">
          <div className="bg-indigo-50 p-3 rounded-2xl border border-indigo-100 text-indigo-650">
            {/* ICON USED HERE: UserCheck */}
            <UserCheck className="h-7 w-7 animate-pulse text-indigo-650" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight gradient-text m-0">{t('welcome')}, {user.fullName}</h2>
            <p className="text-slate-550 text-xs mt-1 mb-0 font-semibold">Ashram School principal control deck. Coordinate staff approvals, student records, and audits.</p>
          </div>
        </div>
        <button 
          onClick={loadAdminData}
          className="btn bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-all d-flex align-items-center gap-2 shadow-sm z-10"
        >
          {/* ICON USED HERE: RefreshCw */}
          <RefreshCw className={`h-4 w-4 text-indigo-650 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Console</span>
        </button>
      </div>

      {/* Overview Dashboard Tab */}
      {subTab === 'dashboard' && (
        <div className="d-flex flex-column gap-4">
          {/* Metrics */}
          {metrics && (
            <div className="row g-4 font-sans">
              <div className="col-12 col-md-6 col-lg-3">
                <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 d-flex align-items-center gap-3 h-100 bg-white">
                  <div className="h-12 w-12 rounded-xl bg-indigo-50 border border-indigo-100 d-flex align-items-center justify-content-center text-indigo-600 shrink-0">
                    {/* ICON USED HERE: Users */}
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">{t('statTotalStudents')}</span>
                    <h3 className="text-2xl font-black text-slate-805 mt-0.5 mb-0">{metrics.totalStudents}</h3>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6 col-lg-3">
                <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 d-flex align-items-center gap-3 h-100 bg-white">
                  <div className="h-12 w-12 rounded-xl bg-rose-50 border border-rose-100 d-flex align-items-center justify-content-center text-rose-600 shrink-0">
                    {/* ICON USED HERE: AlertCircle */}
                    <AlertCircle className="h-6 w-6 text-rose-600 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">{t('statActiveAlerts')}</span>
                    <h3 className="text-2xl font-black text-slate-805 mt-0.5 mb-0">{metrics.activeHealthAlerts}</h3>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6 col-lg-3">
                <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 d-flex align-items-center gap-3 h-100 bg-white">
                  <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-100 d-flex align-items-center justify-content-center text-amber-600 shrink-0">
                    {/* ICON USED HERE: UserCheck */}
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">{t('statPendingApprovals')}</span>
                    <h3 className="text-2xl font-black text-slate-805 mt-0.5 mb-0">{metrics.pendingStaffApprovals}</h3>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6 col-lg-3">
                <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 d-flex align-items-center gap-3 h-100 bg-white">
                  <div className="h-12 w-12 rounded-xl bg-emerald-50 border border-emerald-100 d-flex align-items-center justify-content-center text-emerald-600 shrink-0">
                    {/* ICON USED HERE: Package */}
                    <Package className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-widest d-block">{t('statLowStockItems')}</span>
                    <h3 className="text-2xl font-black text-slate-805 mt-0.5 mb-0">{metrics.lowStockItemsCount}</h3>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Health Alerts Summary */}
          <div className="d-flex flex-column gap-3">
            <h3 className="text-xs font-bold text-slate-500 text-uppercase tracking-widest d-flex align-items-center gap-2 pl-1 mb-0">
              {/* ICON USED HERE: ShieldAlert */}
              <ShieldAlert className="h-4.5 w-4.5 text-rose-500 animate-bounce" />
              <span>Active Medical Emergency Briefings</span>
            </h3>
            
            {alerts.filter(a => a.status === 'OPEN').length === 0 ? (
              <div className="glass-premium p-4 rounded-2xl d-flex align-items-center gap-3 border border-slate-200 text-slate-655 text-xs font-semibold bg-white">
                {/* ICON USED HERE: Check */}
                <Check className="h-5 w-5 text-emerald-600 p-0.5 bg-emerald-50 rounded-full border border-emerald-200" />
                <span>All residential school healthcare metrics are currently normal and stable.</span>
              </div>
            ) : (
              <div className="row g-3">
                {alerts.filter(a => a.status === 'OPEN').map((alert) => (
                  <div key={alert.id} className="col-12 col-md-6">
                    <div className="glass-premium p-4 rounded-2xl border border-rose-200 bg-rose-50/[0.15] shadow-sm position-relative overflow-hidden d-flex flex-column justify-content-between h-100 glow-rose bg-white">
                      <div className="position-absolute start-0 top-0 bottom-0 bg-rose-500" style={{ width: '6px' }} />
                      <div className="ps-2">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h4 className="font-extrabold text-slate-800 m-0">{alert.student.firstName} {alert.student.lastName}</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5 mb-0 font-bold">Class: {alert.student.gradeLevel} • Room: {alert.student.roomNumber || "N/A"}</p>
                          </div>
                          <span className="px-2.5 py-0.5 bg-rose-50 border border-rose-150 text-rose-600 text-[9px] font-black uppercase rounded-full">{alert.severity}</span>
                        </div>
                        <p className="text-xs text-slate-705 bg-white p-3 rounded-xl border border-rose-100 mt-3 font-medium mb-0">"{alert.description}"</p>
                      </div>
                      <p className="text-[9px] text-slate-450 font-bold mt-4 ps-2 mb-0">Raised on: {new Date(alert.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Student Registry Tab */}
      {subTab === 'students' && (
        <div className="row g-4">
          {/* Student List */}
          <div className="col-12 col-lg-8 d-flex flex-column gap-3">
            <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden">
              <div className="px-4 py-4 border-b border-slate-100 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 bg-slate-50/50">
                <div>
                  <h3 className="font-extrabold text-slate-800 m-0">Student Profiles ({students.length})</h3>
                  <p className="text-xs text-slate-500 mt-1 mb-0">Filter, search, or edit academic student listings.</p>
                </div>
                <div className="d-flex gap-2 align-items-center w-100 w-sm-auto">
                  <div className="position-relative flex-grow-1 flex-sm-grow-0">
                    {/* ICON USED HERE: Search */}
                    <Search className="position-absolute start-0 top-50 translate-middle-y ms-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search students..."
                      className="form-control ps-5 pe-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none"
                      style={{ minWidth: '180px' }}
                    />
                  </div>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="btn bg-indigo-600 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md d-flex align-items-center gap-1 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    {/* ICON USED HERE: Plus */}
                    <Plus className="h-4 w-4" />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 text-slate-655">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>GR Number</th>
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Name</th>
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Standard</th>
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Hostel Placement</th>
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Assigned Mentor</th>
                      <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-4 text-center text-slate-500 font-bold">{t('alertNoRecords')}</td>
                      </tr>
                    ) : (
                      filteredStudents.map(s => (
                        <tr key={s.id} className="transition-all">
                          <td className="py-3 px-4 font-bold text-indigo-655">{s.studentUniqueId}</td>
                          <td className="py-3 px-4 font-bold text-slate-800">{s.firstName} {s.lastName}</td>
                          <td className="py-3 px-4 text-slate-600">{s.gradeLevel}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {s.roomNumber ? (
                              <span className="text-slate-650">{s.hostelBuilding} • Rm {s.roomNumber}</span>
                            ) : (
                              <span className="text-slate-450 italic">Not Placed</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-purple-600 font-bold">
                            {s.mentor ? s.mentor.fullName : <span className="text-slate-450 italic">None</span>}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteStudent(s.id)}
                              className="btn p-1.5 text-slate-400 hover:text-rose-650 hover:bg-rose-50 border-0 rounded-lg transition-colors"
                            >
                              {/* ICON USED HERE: Trash2 */}
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </td>
                        </tr>
                      )))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Mentor Link Form */}
          <div className="col-12 col-lg-4 d-flex flex-column gap-3">
            <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3 bg-white">
              <h3 className="font-extrabold text-slate-800 d-flex align-items-center gap-2 m-0">
                {/* ICON USED HERE: UserPlus */}
                <UserPlus className="h-5 w-5 text-indigo-650" />
                <span>Link Mentor Teacher</span>
              </h3>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed m-0">Assign a classroom teacher as a mentor to coordinate remarks, health logs, and attendance.</p>
              
              <form onSubmit={handleAssignMentor} className="d-flex flex-column gap-3">
                <div>
                  <label className="d-block text-xs font-bold text-slate-500 text-uppercase tracking-wide mb-1.5">Select Student</label>
                  <select
                    value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none" required
                  >
                    <option value="">-- select student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentUniqueId})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="d-block text-xs font-bold text-slate-500 text-uppercase tracking-wide mb-1.5">Assign Mentor Teacher</label>
                  <select
                    value={selectedMentor} onChange={(e) => setSelectedMentor(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none" required
                  >
                    <option value="">-- select teacher --</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.fullName}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn w-100 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  Save Mentor Link
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Staff Approvals Tab */}
      {subTab === 'approvals' && (
        <div className="row">
          <div className="col-12 col-lg-8">
            <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden">
              <div className="px-4 py-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-extrabold text-slate-800 m-0">Pending Staff Registrations ({pendingUsers.length})</h3>
                <p className="text-xs text-slate-500 mt-1 mb-0">Approve new teachers or wardens to grant them portal access.</p>
              </div>
              <div className="divide-y divide-slate-100">
                {pendingUsers.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 font-bold">No pending registration requests.</div>
                ) : (
                  pendingUsers.map(u => (
                    <div key={u.id} className="p-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 transition-colors hover:bg-slate-50">
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <h4 className="font-extrabold text-slate-850 text-sm m-0">{u.fullName}</h4>
                          <span className="px-2.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-600 text-[9px] font-black rounded-full text-uppercase">
                            {u.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5 mb-0 font-semibold">Username: @{u.username} • Mobile: {u.phoneNumber || "N/A"} • Email: {u.email || "N/A"}</p>
                      </div>
                      <div className="d-flex gap-2">
                        <button
                          onClick={() => handleApprove(u.id)}
                          className="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-3 py-2 text-xs font-bold shadow-md transition-all active:scale-[0.97]"
                        >
                          {t('actionApprove')}
                        </button>
                        <button
                          onClick={() => handleReject(u.id)}
                          className="btn bg-rose-50 hover:bg-rose-100 border border-rose-150 text-rose-600 rounded-xl px-3 py-2 text-xs font-bold transition-all active:scale-[0.97]"
                        >
                          {t('actionReject')}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {subTab === 'inventory' && (
        <div className="d-flex flex-column gap-3">
          <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex align-items-center justify-content-between bg-white">
            <div>
              <h3 className="font-extrabold text-slate-800 m-0">School Property Assets Stock</h3>
              <p className="text-xs text-slate-500 mt-1 mb-0">Warden inventory levels, including bedding, textbooks, and soap bar stocks.</p>
            </div>
          </div>

          <div className="row g-4">
            {inventory.length === 0 ? (
              <div className="col-12">
                <div className="p-4 glass-premium rounded-3xl border border-slate-200 text-center text-slate-500 font-bold bg-white">No inventory items registered.</div>
              </div>
            ) : (
              inventory.map(item => {
                const isLow = item.quantityAvailable <= item.lowStockThreshold;
                return (
                  <div key={item.id} className="col-12 col-md-6 col-lg-4">
                    <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-md d-flex flex-column gap-3 glow-indigo hover:scale-[1.01] transition-all h-100 bg-white">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <span className="text-[9px] font-bold text-indigo-650 text-uppercase tracking-widest">{item.category}</span>
                          <h4 className="font-extrabold text-slate-800 text-base mt-0.5 mb-0">{item.itemName}</h4>
                        </div>
                        {isLow && (
                          <span className="d-flex align-items-center gap-1 text-[9px] font-black text-rose-600 bg-rose-50 border border-rose-150 px-2 py-0.5 rounded-full text-uppercase animate-pulse">
                            {/* ICON USED HERE: AlertCircle */}
                            <AlertCircle className="h-3 w-3 text-rose-600" />
                            <span>Low Stock</span>
                          </span>
                        )}
                      </div>

                      <div className="row g-2 text-xs font-bold text-slate-550">
                        <div className="col-6">
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[9px] text-slate-400 m-0">Total Stock</p>
                            <p className="text-slate-800 text-base mt-1 mb-0 font-black">{item.quantityTotal} {item.unit}</p>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[9px] text-slate-400 m-0">Available</p>
                            <p className="text-slate-800 text-base mt-1 mb-0 font-black">{item.quantityAvailable} {item.unit}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {subTab === 'reports' && (
        <div className="row">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3 bg-white">
              <div>
                <h3 className="font-extrabold text-slate-800 d-flex align-items-center gap-2 m-0">
                  {/* ICON USED HERE: FileText */}
                  <FileText className="h-5 w-5 text-indigo-650" />
                  <span>School Report Downloader</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 mb-0 font-semibold leading-relaxed">Download real-time audit files in Microsoft Excel spreadsheets or PDF document formats.</p>
              </div>

              <div className="d-flex flex-column gap-3 font-bold text-xs">
                {/* Daily Attendance */}
                <div className="p-3 bg-slate-50 rounded-2xl d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between border border-slate-100 gap-3">
                  <div>
                    <p className="text-slate-800 font-extrabold m-0">Student Daily Attendance Logs</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5 mb-0">Daily attendance check-ins records for today.</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button onClick={() => handleExport('attendance', 'excel')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: Download */}
                      <Download className="h-3 w-3 animate-bounce" /> XLS
                    </button>
                    <button onClick={() => handleExport('attendance', 'pdf')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: FileText */}
                      <FileText className="h-3 w-3" /> PDF
                    </button>
                  </div>
                </div>

                {/* Inventory Stock */}
                <div className="p-3 bg-slate-50 rounded-2xl d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between border border-slate-100 gap-3">
                  <div>
                    <p className="text-slate-800 font-extrabold m-0">Inventory Levels Ledger</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5 mb-0">Quantities, unit counts, and low-stock alarms report.</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button onClick={() => handleExport('inventory', 'excel')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: Download */}
                      <Download className="h-3 w-3" /> XLS
                    </button>
                    <button onClick={() => handleExport('inventory', 'pdf')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: FileText */}
                      <FileText className="h-3 w-3" /> PDF
                    </button>
                  </div>
                </div>

                {/* Welfare Schemes */}
                <div className="p-3 bg-slate-50 rounded-2xl d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between border border-slate-100 gap-3">
                  <div>
                    <p className="text-slate-805 font-extrabold m-0">Welfare schemes & Scholarship Audit</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5 mb-0">Tracking distributed textbook uniforms, and scholarships.</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button onClick={() => handleExport('welfare', 'excel')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: Download */}
                      <Download className="h-3 w-3" /> XLS
                    </button>
                    <button onClick={() => handleExport('welfare', 'pdf')} className="btn btn-sm d-flex align-items-center gap-1 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 rounded-xl text-[10px] transition-all">
                      {/* ICON USED HERE: FileText */}
                      <FileText className="h-3 w-3" /> PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '500px', maxHeight: '90vh' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-4">Register New Student Profile</h3>
            
            <form onSubmit={handleAddStudent} className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">{t('studentId')} (GR No) *</label>
                  <input
                    type="text" value={studentId} onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. GR-9921" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">{t('lblClass')} *</label>
                  <input
                    type="text" value={grade} onChange={(e) => setGrade(e.target.value)}
                    placeholder="e.g. 5th Standard" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">First Name *</label>
                  <input
                    type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Last Name *</label>
                  <input
                    type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Date of Birth *</label>
                  <input
                    type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Gender *</label>
                  <select
                    value={gender} onChange={(e) => setGender(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="Boy">Boy</option>
                    <option value="Girl">Girl</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 d-flex flex-column gap-3">
                <h4 className="text-xs font-extrabold text-indigo-650 uppercase tracking-widest m-0">Guardian Info</h4>
                <div className="row g-2">
                  <div className="col-8">
                    <input
                      type="text" value={guardianName} onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Guardian Full Name" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold" required
                    />
                  </div>
                  <div className="col-4">
                    <select
                      value={guardianRelation} onChange={(e) => setGuardianRelation(e.target.value)}
                      className="form-select px-2 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Uncle">Uncle</option>
                      <option value="Aunt">Aunt</option>
                    </select>
                  </div>
                </div>
                <input
                  type="text" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="Guardian Phone Number" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold" required
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowAddModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  {t('actionCancel')}
                </button>
                <button
                  type="submit"
                  className="btn bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
                >
                  {t('actionSave')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
