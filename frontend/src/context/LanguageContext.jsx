import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: {
    // Brand & Headers
    appName: "Mazi Shala",
    appSubName: "माझी शाळा",
    tagline: "Ashram School Management Portal",
    schoolId: "School ID",
    username: "Username",
    password: "Password",
    fullName: "Full Name",
    email: "Email",
    phone: "Phone Number",
    role: "Role",
    studentId: "Student Unique ID (GR)",
    login: "Sign In",
    register: "Register",
    logout: "Log Out",
    welcome: "Welcome",
    
    // Roles
    ADMIN: "Principal/Admin",
    TEACHER: "Teacher/Mentor",
    WARDEN: "Hostel Warden",
    PARENT: "Parent/Guardian",

    // Navigation
    navDashboard: "Dashboard",
    navStudents: "Students",
    navAttendance: "Attendance",
    navHealth: "Health Card",
    navMeals: "Meal Schedule",
    navWelfare: "Welfare Schemes",
    navInventory: "Inventory Assets",
    navNotices: "Notice Board",
    navLeaves: "Leave Tracking",
    navReports: "Export Reports",
    navApprovals: "Staff Approvals",

    // Common Buttons / Actions
    actionSubmit: "Submit",
    actionCancel: "Cancel",
    actionSave: "Save Details",
    actionAdd: "Add New",
    actionEdit: "Edit",
    actionDelete: "Delete",
    actionView: "View",
    actionApprove: "Approve",
    actionReject: "Reject",
    actionResolve: "Mark Resolved",
    actionExportExcel: "Export Excel",
    actionExportPdf: "Export PDF",
    actionAssign: "Assign Mentor",
    actionAllocate: "Allocate Room",

    // Dashboard Cards / Stats
    statTotalStudents: "Total Students",
    statActiveAlerts: "Active Health Alerts",
    statPendingApprovals: "Pending Approvals",
    statLowStockItems: "Low Stock Items",
    statPendingLeaves: "Pending Leaves",
    statHostelOccupancy: "Hostel Occupancy",
    statMenteesCount: "Assigned Mentees",

    // Core Labels
    lblStudentName: "Student Name",
    lblClass: "Grade / Standard",
    lblRoomNumber: "Room Number",
    lblBuilding: "Building Wing",
    lblGuardian: "Guardian Details",
    lblRelation: "Relation",
    lblCheckupDate: "Checkup Date",
    lblHeight: "Height (cm)",
    lblWeight: "Weight (kg)",
    lblHemoglobin: "Hemoglobin (g/dL)",
    lblBloodPressure: "Blood Pressure",
    lblAllergies: "Allergies",
    lblStatus: "Status",
    lblRemarks: "Remarks",
    lblMealType: "Meal Type",
    lblMenu: "Menu Description",
    lblCalories: "Calories (kcal)",
    lblProtein: "Protein (g)",
    lblServed: "Count Served",
    lblItemName: "Item Name",
    lblCategory: "Category",
    lblTotalStock: "Total Stock",
    lblAvailable: "Available Stock",
    lblUnit: "Unit",
    lblThreshold: "Low Stock Threshold",
    lblNoticeTitle: "Announcement Title",
    lblNoticeContent: "Content Details",
    lblAudience: "Target Audience",
    lblEmergency: "Emergency Alert",
    lblLeaveDates: "Leave Duration",
    lblLeaveReason: "Reason for Leave",

    // Alerts / States
    alertSuccess: "Action completed successfully!",
    alertError: "Something went wrong. Please check inputs.",
    alertPendingApprovalMsg: "Your registration is pending approval by the School Principal.",
    alertNoRecords: "No records found.",
    alertHealthEmergency: "EMERGENCY HEALTH ALERT",
    alertLowStockWarn: "Stock is running low!"
  },
  mr: {
    // Brand & Headers
    appName: "माझी शाळा",
    appSubName: "Mazi Shala",
    tagline: "शासकीय आश्रम शाळा व्यवस्थापन पोर्टल",
    schoolId: "शाळा आयडी (School ID)",
    username: "वापरकर्तानाव (Username)",
    password: "पासवर्ड",
    fullName: "पूर्ण नाव",
    email: "ईमेल आयडी",
    phone: "मोबाईल नंबर",
    role: "भूमिका/पद",
    studentId: "विद्यार्थी क्रमांक (GR No)",
    login: "लॉगिन करा",
    register: "नोंदणी करा",
    logout: "लॉग आउट",
    welcome: "सुस्वागतम",
    
    // Roles
    ADMIN: "मुख्याध्यापक / प्रशासक",
    TEACHER: "शिक्षक / मार्गदर्शक",
    WARDEN: "वसतिगृह गृहपाल",
    PARENT: "पालक / पालकत्व",

    // Navigation
    navDashboard: "मुख्यपृष्ठ (Dashboard)",
    navStudents: "विद्यार्थी यादी",
    navAttendance: "उपस्थिती",
    navHealth: "आरोग्य कार्ड",
    navMeals: "भोजन वेळापत्रक",
    navWelfare: "कल्याणकारी योजना",
    navInventory: "साहित्य/साठा व्यवस्था",
    navNotices: "सूचना फलक",
    navLeaves: "रजा व्यवस्थापन",
    navReports: "अहवाल डाऊनलोड",
    navApprovals: "कर्मचारी मंजुरी",

    // Common Buttons / Actions
    actionSubmit: "सादर करा",
    actionCancel: "रद्द करा",
    actionSave: "माहिती जतन करा",
    actionAdd: "नवीन जोडा",
    actionEdit: "बदला",
    actionDelete: "काढून टाका",
    actionView: "पहा",
    actionApprove: "मंजूर करा",
    actionReject: "नाकारू नका",
    actionResolve: "निवारण करा",
    actionExportExcel: "एक्सेल मध्ये काढा",
    actionExportPdf: "पीडीएफ मध्ये काढा",
    actionAssign: "मार्गदर्शक नियुक्त करा",
    actionAllocate: "खोली द्या",

    // Dashboard Cards / Stats
    statTotalStudents: "एकूण विद्यार्थी संख्या",
    statActiveAlerts: "सक्रिय आरोग्य इशारे",
    statPendingApprovals: "मंजुरी प्रलंबित कर्मचारी",
    statLowStockItems: "कमी साठा साहित्य",
    statPendingLeaves: "प्रलंबित रजा अर्ज",
    statHostelOccupancy: "वसतिगृह उपस्थिती दर",
    statMenteesCount: "माझ्या वर्गातील मुले",

    // Core Labels
    lblStudentName: "विद्यार्थ्याचे नाव",
    lblClass: "इयत्ता / तुकडी",
    lblRoomNumber: "खोली क्रमांक",
    lblBuilding: "वसतिगृह इमारत विभाग",
    lblGuardian: "पालकांची माहिती",
    lblRelation: "नाते संबंध",
    lblCheckupDate: "तपासणी दिनांक",
    lblHeight: "उंची (सेमी)",
    lblWeight: "वजन (किलो)",
    lblHemoglobin: "हिमोग्लोबिन (g/dL)",
    lblBloodPressure: "रक्तदाब (BP)",
    lblAllergies: "ऍलर्जी",
    lblStatus: "स्थिती",
    lblRemarks: "शेरा / टिप्पणी",
    lblMealType: "भोजनाचा प्रकार",
    lblMenu: "भोजन मेनू सविस्तर",
    lblCalories: "उष्मांक (kcal)",
    lblProtein: "प्रथिने (ग्रॅम)",
    lblServed: "लाभार्थी मुले संख्या",
    lblItemName: "साहित्याचे नाव",
    lblCategory: "वर्गवारी",
    lblTotalStock: "एकूण साठा",
    lblAvailable: "सध्या उपलब्ध साठा",
    lblUnit: "एकक (Unit)",
    lblThreshold: "साठा इशारा मर्यादा",
    lblNoticeTitle: "सूचनेचे शीर्षक",
    lblNoticeContent: "सविस्तर मजकूर",
    lblAudience: "लक्षित गट",
    lblEmergency: "तातडीची सूचना",
    lblLeaveDates: "रजा कालावधी",
    lblLeaveReason: "रजेचे कारण",

    // Alerts / States
    alertSuccess: "कृती यशस्वीरित्या पूर्ण झाली!",
    alertError: "काहीतरी चूक झाली. कृपया अचूक माहिती भरा.",
    alertPendingApprovalMsg: "तुमची नोंदणी मुख्याध्यापकांच्या मंजुरीसाठी प्रलंबित आहे.",
    alertNoRecords: "कोणतीही नोंद आढळली नाही.",
    alertHealthEmergency: "तातडीची वैद्यकीय अडचण!",
    alertLowStockWarn: "साठा संपत चालला आहे!"
  }
};

export const LanguageProvider = ({ children }) => {
  // Load initial language preference
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang(prev => (prev === 'en' ? 'mr' : 'en'));
  };

  const t = (key) => {
    return translations[lang][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
