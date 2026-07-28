import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Bell, ShieldAlert, Trash2, Plus, Megaphone } from 'lucide-react';

const Notices = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  
  // Notice Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState('ALL');
  const [emergency, setEmergency] = useState(false);

  const loadNotices = async () => {
    try {
      const res = await api.get('/api/notices');
      setNotices(res.data);
    } catch (err) {
      console.error("Failed to load notices", err);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handlePostNotice = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        content,
        audience,
        emergency
      };
      await api.post('/api/notices', payload);
      alert("Announcement posted successfully!");
      setShowAddForm(false);
      setTitle(''); setContent(''); setEmergency(false);
      loadNotices();
    } catch (err) {
      alert("Failed to post announcement.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        await api.delete(`/api/notices/${id}`);
        loadNotices();
      } catch (err) {
        alert("Failed to delete notice.");
      }
    }
  };

  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TEACHER' || user.role === 'WARDEN');

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      <div className="bg-indigo-50 border border-slate-200 p-4 rounded-3xl text-slate-800 shadow-sm d-flex justify-content-between align-items-center position-relative glow-indigo">
        <div className="z-1">
          <h2 className="fs-4 fw-bold gradient-text m-0">{t('navNotices')} Board</h2>
          <p className="text-slate-550 text-xs mt-1 fw-bold mb-0">Stay updated with general school notices, schedules, and emergency alerts.</p>
        </div>
        {isStaff && (
          <button
            onClick={() => setShowAddForm(prev => !prev)}
            className="btn btn-primary d-flex align-items-center gap-1 bg-indigo-600 border-0 px-3.5 py-2 rounded-xl text-xs fw-bold shadow-sm z-1"
          >
            {/* ICON USED HERE: Plus */}
            <Plus style={{ width: '16px', height: '16px' }} />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {/* Add Notice Form */}
      {showAddForm && isStaff && (
        <form onSubmit={handlePostNotice} className="glass-premium p-4 p-md-5 rounded-3xl shadow-md d-flex flex-column gap-3 animate-slide-up" style={{ maxWidth: '600px' }}>
          <h3 className="fw-bold text-slate-800 d-flex align-items-center gap-2 fs-5 m-0">
            {/* ICON USED HERE: Megaphone */}
            <Megaphone style={{ width: '20px', height: '20px' }} className="text-indigo-600" />
            <span>Draft Announcement</span>
          </h3>
          <div>
            <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">{t('lblNoticeTitle')} *</label>
            <input
              type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Health Checkup Camp Scheduled" className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" required
            />
          </div>

          <div>
            <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">{t('lblNoticeContent')} *</label>
            <textarea
              value={content} onChange={(e) => setContent(e.target.value)}
              placeholder="Write the announcement description details here..." className="form-control py-2 px-3 border-slate-200 text-slate-800 rounded-xl text-xs fw-semibold bg-white" rows="3" required
            />
          </div>

          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-6">
              <label className="d-block text-xs fw-bold text-slate-500 mb-1.5">{t('lblAudience')}</label>
              <select
                value={audience} onChange={(e) => setAudience(e.target.value)}
                className="form-select py-2 px-3 border-slate-200 text-slate-700 rounded-xl text-xs fw-semibold bg-white"
              >
                <option value="ALL">All (Teachers, Wardens, Parents)</option>
                <option value="TEACHERS">Teachers Only</option>
                <option value="WARDENS">Wardens Only</option>
                <option value="PARENTS">Parents Only</option>
              </select>
            </div>
            
            <div className="col-12 col-md-6 d-flex align-items-center gap-2 pt-md-4 ps-md-3">
              <input
                type="checkbox" checked={emergency} onChange={(e) => setEmergency(e.target.checked)}
                id="emergency" className="form-check-input mt-0" style={{ width: '16px', height: '16px' }}
              />
              <label htmlFor="emergency" className="text-xs fw-bold text-rose-600 d-flex align-items-center gap-1 cursor-pointer m-0">
                {/* ICON USED HERE: ShieldAlert */}
                <ShieldAlert style={{ width: '16px', height: '16px' }} />
                <span>Mark as Emergency Alert</span>
              </label>
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-end pt-2">
            <button
              type="button" onClick={() => setShowAddForm(false)}
              className="btn btn-light border border-slate-200 text-slate-600 text-xs fw-bold rounded-xl px-3.5 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary bg-indigo-600 border-0 text-white text-xs fw-bold rounded-xl px-3.5 py-2 shadow-sm"
            >
              Post Notice
            </button>
          </div>
        </form>
      )}

      {/* Notices Feed */}
      <div className="d-flex flex-column gap-3">
        {notices.length === 0 ? (
          <div className="glass-premium p-4 rounded-3 border border-slate-200 text-center text-slate-500 fw-bold">{t('alertNoRecords')}</div>
        ) : (
          notices.map(notice => {
            const dateStr = new Date(notice.createdAt).toLocaleString();
            return (
              <div 
                key={notice.id} 
                className={`glass-premium p-4 rounded-4 border shadow-sm ${
                  notice.emergency ? 'border-rose-200 bg-rose-50/50 glow-rose' : 'border-slate-200'
                }`}
                style={{ transition: 'all 0.2s' }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      {notice.emergency && (
                        <span className="d-flex align-items-center gap-1 bg-rose-50 border border-rose-150 px-2.5 py-0.5 rounded-pill text-rose-600 uppercase font-monospace" style={{ fontSize: '9px', fontWeight: 900 }}>
                          {/* ICON USED HERE: ShieldAlert */}
                          <ShieldAlert style={{ width: '12px', height: '12px' }} />
                          <span>Emergency</span>
                        </span>
                      )}
                      <span className="d-flex align-items-center gap-1 bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-pill text-indigo-600 uppercase font-monospace" style={{ fontSize: '9px', fontWeight: 900 }}>
                        Audience: {notice.audience}
                      </span>
                    </div>
                    <h3 className="fw-bold text-slate-800 fs-5 mt-3 mb-1">{notice.title}</h3>
                    <p className="text-slate-500 fw-semibold m-0" style={{ fontSize: '10px' }}>
                      Posted by {notice.author.fullName} ({t(notice.author.role)}) • {dateStr}
                    </p>
                  </div>

                  {(notice.author && (user.role === 'ADMIN' || user.username === notice.author.username)) && (
                    <button
                      onClick={() => handleDelete(notice.id)}
                      className="btn btn-link text-slate-450 hover:text-rose-600 p-2 rounded-xl text-decoration-none border-0 bg-transparent"
                      title="Remove Announcement"
                    >
                      {/* ICON USED HERE: Trash2 */}
                      <Trash2 style={{ width: '18px', height: '18px' }} />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-705 fw-semibold mt-3 bg-white p-3 rounded-xl border border-slate-100 mb-0 leading-relaxed">
                  {notice.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notices;
