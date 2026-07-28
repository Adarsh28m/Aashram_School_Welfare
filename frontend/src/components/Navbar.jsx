import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
// ICON/LOGO USED HERE: Importing icons from Lucide
import { 
  LayoutDashboard, Users, CheckSquare, HeartPulse, 
  Utensils, GraduationCap, Package, Bell, CalendarDays, 
  FileSpreadsheet, UserCheck, Globe, LogOut, User as UserIcon, BookOpen 
} from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();

  if (!user) return null;

  // Define horizontal nav menu items per role (removed Attendance from WARDEN, added Attendance to PARENT)
  const menuConfig = {
    ADMIN: [
      { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
      { id: 'students', label: t('navStudents'), icon: Users },
      { id: 'approvals', label: t('navApprovals'), icon: UserCheck },
      { id: 'inventory', label: t('navInventory'), icon: Package },
      { id: 'health', label: t('navHealth'), icon: HeartPulse },
      { id: 'notices', label: t('navNotices'), icon: Bell },
      { id: 'reports', label: t('navReports'), icon: FileSpreadsheet },
    ],
    TEACHER: [
      { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
      { id: 'students', label: t('navStudents'), icon: Users },
      { id: 'attendance', label: t('navAttendance'), icon: CheckSquare },
      { id: 'welfare', label: t('navWelfare'), icon: GraduationCap },
      { id: 'health', label: t('navHealth'), icon: HeartPulse },
      { id: 'notices', label: t('navNotices'), icon: Bell },
    ],
    WARDEN: [
      { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
      { id: 'students', label: t('navStudents'), icon: Users },
      { id: 'meals', label: t('navMeals'), icon: Utensils },
      { id: 'inventory', label: t('navInventory'), icon: Package },
      { id: 'health', label: t('navHealth'), icon: HeartPulse },
      { id: 'leaves', label: t('navLeaves'), icon: CalendarDays },
      { id: 'notices', label: t('navNotices'), icon: Bell },
    ],
    PARENT: [
      { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
      { id: 'attendance', label: t('navAttendance'), icon: CheckSquare },
      { id: 'health', label: t('navHealth'), icon: HeartPulse },
      { id: 'welfare', label: t('navWelfare'), icon: GraduationCap },
      { id: 'leaves', label: t('navLeaves'), icon: CalendarDays },
      { id: 'notices', label: t('navNotices'), icon: Bell },
    ]
  };

  const menuItems = menuConfig[user.role] || [];

  return (
    <header className="bg-white border-bottom border-slate-200 sticky-top shadow-sm" style={{ zIndex: 1030 }}>
      {/* Top Header Row */}
      <div className="px-4 d-flex align-items-center justify-content-between" style={{ height: '64px' }}>
        <div className="d-flex align-items-center gap-3">
          {/* LOGO USED HERE: BookOpen icon */}
          <div className="bg-indigo-600 text-white p-2 rounded-xl d-flex align-items-center justify-content-center shadow-sm" style={{ width: '32px', height: '32px' }}>
            <BookOpen style={{ width: '15px', height: '15px' }} />
          </div>
          <div>
            <h1 className="fw-bold text-slate-800 fs-6 m-0 leading-tight">
              {user.schoolName}
            </h1>
            <p className="text-slate-500 fw-bold uppercase m-0" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
              {t('appName')} • ID: {user.schoolId}
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          {/* Language Switcher */}
          {/* ICON USED HERE: Globe icon */}
          <button
            onClick={toggleLanguage}
            className="btn btn-sm btn-light border border-slate-200 rounded-pill d-flex align-items-center gap-2 text-xs text-slate-700 fw-bold px-3 py-1.5 shadow-sm"
          >
            <Globe style={{ width: '12px', height: '12px' }} className="text-secondary" />
            <span>{lang === 'en' ? 'मराठी' : 'English'}</span>
          </button>

          {/* User Card */}
          {/* ICON USED HERE: UserIcon avatar */}
          <div className="d-flex align-items-center gap-2 ps-3 border-start border-slate-200">
            <div className="rounded-circle bg-indigo-50 border border-indigo-200 text-indigo-600 d-flex align-items-center justify-content-center fw-bold" style={{ width: '30px', height: '30px' }}>
              <UserIcon style={{ width: '14px', height: '14px' }} />
            </div>
            <div className="d-none d-md-block text-start">
              <h4 className="text-xs fw-bold text-slate-700 m-0 leading-tight">
                {user.fullName}
              </h4>
              <span className="d-inline-block text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-pill border border-indigo-100 uppercase mt-1 font-monospace" style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.05em' }}>
                {t(user.role)}
              </span>
            </div>
          </div>

          {/* Log Out */}
          {/* ICON USED HERE: LogOut icon */}
          <button
            onClick={logout}
            className="btn btn-link text-slate-500 hover:text-rose-600 p-2 rounded-xl text-decoration-none border-0"
            title={t('logout')}
          >
            <LogOut style={{ width: '17px', height: '17px' }} />
          </button>
        </div>
      </div>

      {/* Bottom Sub-Navbar Navigation Row */}
      <div className="border-top border-slate-100 bg-slate-50/50 px-4 overflow-x-auto">
        <div className="d-flex align-items-center gap-2 py-2" style={{ whiteSpace: 'nowrap' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`btn btn-sm d-flex align-items-center gap-2 px-3 py-2 rounded-xl text-xs fw-bold border-0 shadow-none transition-all ${
                  isActive 
                    ? 'bg-indigo-650 text-white shadow-sm' 
                    : 'text-slate-600 hover-bg-slate-100 bg-transparent'
                }`}
                style={{
                  transition: 'all 0.2s',
                }}
              >
                {/* ICON USED HERE: Dynamic icon rendering */}
                <Icon style={{ width: '12px', height: '12px' }} className={isActive ? 'text-white' : 'text-slate-450'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
