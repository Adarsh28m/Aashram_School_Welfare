import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Globe, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

const Login = ({ onRegisterRedirect }) => {
  const { login, loading, error } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!username.trim() || !password.trim()) {
      setValidationError(t('alertError'));
      return;
    }

    const res = await login(username, password);
    if (res.success) {
      window.location.reload();
    }
  };

  return (
    <div className="min-vh-100 bg-slate-50 d-flex align-items-center justify-content-center p-3 position-relative overflow-hidden">
      <div className="w-100 rounded-3xl p-4 p-md-5 position-relative glass-premium glow-indigo" style={{ maxWidth: '440px', zIndex: 10 }}>
        {/* Card Header & Language Switcher */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h2 className="fs-3 fw-bold gradient-text m-0" style={{ letterSpacing: '-0.02em' }}>
              {t('appName')}
            </h2>
            <p className="text-slate-500 fw-bold mt-1" style={{ fontSize: '11px' }}>
              {t('tagline')}
            </p>
          </div>
          <button
            onClick={toggleLanguage}
            type="button"
            className="btn btn-sm btn-light border border-slate-200 rounded-pill d-flex align-items-center gap-1 text-xs text-slate-700 fw-bold px-2.5 py-1 shadow-sm"
          >
            <Globe style={{ width: '14px', height: '14px' }} className="text-secondary" />
            <span>{lang === 'en' ? 'मराठी' : 'English'}</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          {/* Error Message */}
          {(error || validationError) && (
            <div className="p-3 bg-rose-50 border border-rose-150 text-rose-600 text-xs fw-semibold rounded-xl d-flex align-items-center gap-2">
              <AlertCircle style={{ width: '16px', height: '16px' }} className="text-rose-600 shrink-0" />
              <span>{validationError || error}</span>
            </div>
          )}

          <div>
            <label className="d-block text-xs fw-bold text-slate-550 text-uppercase mb-2" style={{ letterSpacing: '0.05em' }}>
              {t('username')}
            </label>
            <div className="position-relative">
              <UserIcon className="position-absolute start-0 top-50 translate-middle-y ms-3 text-slate-450" style={{ width: '18px', height: '18px' }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={lang === 'en' ? "Enter your username" : "तुमचे युझरनेम टाका"}
                className="form-control ps-5 py-2.5 rounded-xl text-sm fw-semibold text-slate-800 border-slate-200 bg-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="d-block text-xs fw-bold text-slate-555 text-uppercase mb-2" style={{ letterSpacing: '0.05em' }}>
              {t('password')}
            </label>
            <div className="position-relative">
              <Lock className="position-absolute start-0 top-50 translate-middle-y ms-3 text-slate-450" style={{ width: '18px', height: '18px' }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-control ps-5 py-2.5 rounded-xl text-sm fw-semibold text-slate-800 border-slate-200 bg-white"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-100 py-2.5 bg-indigo-600 border-0 fw-bold rounded-xl text-sm mt-2 shadow-sm"
          >
            {loading ? (lang === 'en' ? "Signing In..." : "लॉगिन करत आहे...") : t('login')}
          </button>
        </form>

        {/* Redirect to Register */}
        <div className="text-center mt-4 pt-4 border-top border-slate-100">
          <p className="text-xs fw-bold text-slate-500 m-0">
            {lang === 'en' ? "New Ashram School or Staff?" : "नवीन शाळा किंवा कर्मचारी का?"}{' '}
            <button
              onClick={onRegisterRedirect}
              type="button"
              className="text-indigo-600 hover:text-indigo-700 fw-bold border-0 bg-transparent p-0 text-decoration-none"
            >
              {lang === 'en' ? "Register here" : "येथे नोंदणी करा"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
