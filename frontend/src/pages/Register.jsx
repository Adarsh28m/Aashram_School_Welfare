import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Globe, ArrowLeft, ShieldAlert, CheckCircle2 } from 'lucide-react';

const Register = ({ onLoginRedirect }) => {
  const { registerSchool, registerUser, loading } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();

  const [activeTab, setActiveTab] = useState('school'); // 'school' or 'user'
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // School Registration Form State
  const [schoolId, setSchoolId] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [schoolContact, setSchoolContact] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminFullName, setAdminFullName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');

  // User/Staff Registration Form State
  const [userSchoolId, setUserSchoolId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('TEACHER');
  const [studentUniqueId, setStudentUniqueId] = useState('');

  const handleSchoolRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const payload = {
      schoolId,
      schoolName,
      schoolAddress,
      schoolContact,
      adminUsername,
      adminPassword,
      adminFullName,
      adminEmail,
      adminPhone
    };

    const res = await registerSchool(payload);
    if (res.success) {
      setSuccessMessage(lang === 'en' 
        ? "School & Principal registered! Go to Sign In to log in." 
        : "शाळा आणि मुख्याध्यापक खाते नोंदणी यशस्वी! लॉगिन करण्यासाठी साइन इन वर जा.");
      // Clear inputs
      setSchoolId(''); setSchoolName(''); setAdminUsername(''); setAdminPassword(''); setAdminFullName('');
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleUserRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const payload = {
      schoolId: userSchoolId,
      username,
      password,
      fullName,
      email,
      phoneNumber: phone,
      role,
      studentUniqueId: role === 'PARENT' ? studentUniqueId : null
    };

    const res = await registerUser(payload);
    if (res.success) {
      setSuccessMessage(res.message);
      // Clear inputs
      setUserSchoolId(''); setUsername(''); setPassword(''); setFullName(''); setStudentUniqueId('');
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="min-vh-100 bg-slate-50 d-flex align-items-center justify-content-center p-3 position-relative overflow-hidden">
      <div className="w-100 rounded-3xl p-4 p-md-5 position-relative glass-premium glow-indigo" style={{ maxWidth: '680px', zIndex: 10 }}>
        {/* Navigation & Language */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <button
            onClick={onLoginRedirect}
            type="button"
            className="btn btn-link text-slate-500 hover:text-indigo-600 text-xs fw-bold d-flex align-items-center gap-2 p-0 text-decoration-none border-0 bg-transparent"
          >
            <ArrowLeft style={{ width: '16px', height: '16px' }} />
            <span>{lang === 'en' ? "Back to Sign In" : "लॉगिन पानावर मागे"}</span>
          </button>

          <button
            onClick={toggleLanguage}
            type="button"
            className="btn btn-sm btn-light border border-slate-200 rounded-pill d-flex align-items-center gap-1 text-xs text-slate-700 fw-bold px-2.5 py-1 shadow-sm"
          >
            <Globe style={{ width: '14px', height: '14px' }} className="text-secondary" />
            <span>{lang === 'en' ? 'मराठी' : 'English'}</span>
          </button>
        </div>

        {/* Header */}
        <div className="mb-4">
          <h2 className="fs-3 fw-bold gradient-text m-0" style={{ letterSpacing: '-0.02em' }}>
            {t('register')}
          </h2>
          <p className="text-slate-550 fw-bold mt-1" style={{ fontSize: '11px' }}>
            {lang === 'en' ? "Join the Ashram School welfare network" : "शासकीय आश्रम शाळा व्यवस्थापन नेटवर्कमध्ये सामील व्हा"}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="d-flex bg-slate-100 border border-slate-200 p-1.5 rounded-3 mb-4">
          <button
            type="button"
            onClick={() => { setActiveTab('school'); setSuccessMessage(''); setErrorMessage(''); }}
            className={`flex-grow-1 py-2 text-xs fw-bold rounded-xl border-0 transition-all`}
            style={{
              backgroundColor: activeTab === 'school' ? '#ffffff' : 'transparent',
              color: activeTab === 'school' ? '#1e293b' : '#64748b',
              boxShadow: activeTab === 'school' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            {lang === 'en' ? "Register School (Principal)" : "शाळेची नोंदणी (मुख्याध्यापक)"}
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('user'); setSuccessMessage(''); setErrorMessage(''); }}
            className={`flex-grow-1 py-2 text-xs fw-bold rounded-xl border-0 transition-all`}
            style={{
              backgroundColor: activeTab === 'user' ? '#ffffff' : 'transparent',
              color: activeTab === 'user' ? '#1e293b' : '#64748b',
              boxShadow: activeTab === 'user' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            {lang === 'en' ? "Register Staff / Parent" : "कर्मचारी / पालक नोंदणी"}
          </button>
        </div>

        {/* Success / Error Banners */}
        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-250 text-emerald-600 text-xs fw-semibold rounded-xl d-flex align-items-center gap-2 animate-fade-in">
            <CheckCircle2 style={{ width: '16px', height: '16px' }} className="text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-150 text-rose-600 text-xs fw-semibold rounded-xl d-flex align-items-center gap-2 animate-fade-in">
            <ShieldAlert style={{ width: '16px', height: '16px' }} className="text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* School Register Form */}
        {activeTab === 'school' && (
          <form onSubmit={handleSchoolRegister} className="d-flex flex-column gap-4 animate-fade-in">
            <div className="bg-slate-50/50 p-4 rounded-4 border border-slate-200 d-flex flex-column gap-3">
              <h4 className="text-xs fw-bold text-indigo-600 uppercase m-0" style={{ letterSpacing: '0.05em' }}>School Details</h4>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('schoolId')} (UDISE)</label>
                  <input
                    type="text"
                    value={schoolId}
                    onChange={(e) => setSchoolId(e.target.value)}
                    placeholder="e.g. UDISE272514"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">School Name</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. Govt Ashram School, Pune"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">Address</label>
                  <input
                    type="text"
                    value={schoolAddress}
                    onChange={(e) => setSchoolAddress(e.target.value)}
                    placeholder="Location"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">Contact Phone</label>
                  <input
                    type="text"
                    value={schoolContact}
                    onChange={(e) => setSchoolContact(e.target.value)}
                    placeholder="Contact Number"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-4 border border-slate-200 d-flex flex-column gap-3">
              <h4 className="text-xs fw-bold text-indigo-600 uppercase m-0" style={{ letterSpacing: '0.05em' }}>Principal Credentials</h4>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('fullName')}</label>
                  <input
                    type="text"
                    value={adminFullName}
                    onChange={(e) => setAdminFullName(e.target.value)}
                    placeholder="Principal's Name"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('username')}</label>
                  <input
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="Admin username"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('password')}</label>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('phone')}</label>
                  <input
                    type="text"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    placeholder="Mobile number"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-100 py-2.5 bg-indigo-600 border-0 fw-bold rounded-xl text-sm mt-2 shadow-sm"
            >
              {loading ? "Registering..." : "Register School & Admin Account"}
            </button>
          </form>
        )}

        {/* User/Staff Register Form */}
        {activeTab === 'user' && (
          <form onSubmit={handleUserRegister} className="d-flex flex-column gap-4 animate-fade-in">
            <div className="bg-slate-50/50 p-4 rounded-4 border border-slate-200 d-flex flex-column gap-3">
              <h4 className="text-xs fw-bold text-indigo-600 uppercase m-0" style={{ letterSpacing: '0.05em' }}>School & Role Bindings</h4>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('schoolId')} *</label>
                  <input
                    type="text"
                    value={userSchoolId}
                    onChange={(e) => setUserSchoolId(e.target.value)}
                    placeholder="Enter unique School ID"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('role')} *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="form-select py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                  >
                    <option value="TEACHER">{t('TEACHER')}</option>
                    <option value="WARDEN">{t('WARDEN')}</option>
                    <option value="PARENT">{t('PARENT')}</option>
                  </select>
                </div>
              </div>

              {/* Conditional Parent unique Student ID link input */}
              {role === 'PARENT' && (
                <div className="pt-2">
                  <label className="d-block text-xs fw-bold text-rose-600 mb-1.5">
                    {t('studentId')} *
                  </label>
                  <input
                    type="text"
                    value={studentUniqueId}
                    onChange={(e) => setStudentUniqueId(e.target.value)}
                    placeholder="e.g. GR-9982"
                    className="form-control py-2 px-3 border-rose-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                  <p className="text-slate-550 mt-1.5 fw-bold" style={{ fontSize: '10px' }}>
                    * Links you directly to your child's records. Must match a pre-registered student ID.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-slate-50/50 p-4 rounded-4 border border-slate-200 d-flex flex-column gap-3">
              <h4 className="text-xs fw-bold text-indigo-600 uppercase m-0" style={{ letterSpacing: '0.05em' }}>User Profile</h4>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('fullName')}</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('username')}</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose username"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('password')}</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="d-block text-xs fw-bold text-slate-550 mb-1.5">{t('phone')}</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile number"
                    className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-sm fw-semibold bg-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-100 py-2.5 bg-indigo-600 border-0 fw-bold rounded-xl text-sm mt-2 shadow-sm"
            >
              {loading ? "Registering..." : "Submit Registration"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;
