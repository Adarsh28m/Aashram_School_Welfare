import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Carousel from '../Carousel';
// ICON/LOGO USED HERE: Importing icons from Lucide
import { 
  Building, Utensils, Package, CalendarDays, 
  Check, X, AlertTriangle, ArrowRightLeft, Plus, RefreshCw, Users
} from 'lucide-react';

const WardenDashboard = ({ initialTab }) => {
  const { t } = useLanguage();
  // Default to dashboard subTab
  const [subTab, setSubTab] = useState('dashboard'); // 'dashboard', 'rooms', 'meals', 'inventory', 'leaves'

  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'dashboard') {
        setSubTab('dashboard');
      } else if (initialTab === 'students') {
        setSubTab('rooms');
      } else if (initialTab === 'meals' || initialTab === 'inventory' || initialTab === 'leaves') {
        setSubTab(initialTab);
      } else {
        setSubTab('dashboard');
      }
    }
  }, [initialTab]);

  const [students, setStudents] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [meals, setMeals] = useState([]);
  
  const [loading, setLoading] = useState(false);

  // Room Allocation Form
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [targetStudent, setTargetStudent] = useState(null);
  const [building, setBuilding] = useState('Main Wing');
  const [roomNumber, setRoomNumber] = useState('');

  // Meal Log Form
  const [mealDate, setMealDate] = useState(new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState('BREAKFAST');
  const [mealMenu, setMealMenu] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [servedCount, setServedCount] = useState('');

  // Inventory Transaction Form
  const [showTxModal, setShowTxModal] = useState(false);
  const [targetInventory, setTargetInventory] = useState(null);
  const [txType, setTxType] = useState('STOCK_IN'); // STOCK_IN, ISSUE, RETURN, DISCARD
  const [txQty, setTxQty] = useState('');
  const [txStudentId, setTxStudentId] = useState('');
  const [txRemarks, setTxRemarks] = useState('');

  // Create Inventory Item Form
  const [showCreateInvModal, setShowCreateInvModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('BEDS');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('pcs');
  const [newItemThreshold, setNewItemThreshold] = useState('');

  const loadData = async () => {
    setLoading(true);
    
    // Fetch students
    try {
      const res = await api.get('/api/students/all');
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to load students", err);
    }

    // Fetch leaves
    try {
      const res = await api.get('/api/leaves');
      setLeaves(res.data);
    } catch (err) {
      console.error("Failed to load leave requests", err);
    }

    // Fetch inventory
    try {
      const res = await api.get('/api/inventory');
      setInventory(res.data);
    } catch (err) {
      console.error("Failed to load inventory assets", err);
    }

    // Fetch meals
    try {
      const res = await api.get('/api/meals');
      setMeals(res.data);
    } catch (err) {
      console.error("Failed to load meals roster", err);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [subTab]);

  const handleAllocateRoom = async (e) => {
    e.preventDefault();
    if (!targetStudent) return;
    try {
      await api.put(`/api/students/${targetStudent.id}/allocate-room?building=${building}&roomNumber=${roomNumber}`);
      alert("Room allocated successfully!");
      setShowAllocateModal(false);
      loadData();
    } catch (err) {
      alert("Failed to allocate room.");
    }
  };

  const handleLogMeal = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        date: mealDate,
        mealType,
        menu: mealMenu,
        calories: parseFloat(calories),
        protein: parseFloat(protein),
        studentsServed: parseInt(servedCount)
      };
      await api.post('/api/meals', payload);
      alert("Meal logged successfully!");
      setMealMenu(''); setCalories(''); setProtein(''); setServedCount('');
      loadData();
    } catch (err) {
      alert("Failed to save meal entry.");
    }
  };

  const handleCreateInventory = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        itemName: newItemName,
        category: newItemCategory,
        quantityTotal: parseFloat(newItemQty),
        unit: newItemUnit,
        lowStockThreshold: parseFloat(newItemThreshold)
      };
      await api.post('/api/inventory', payload);
      alert("Asset registered!");
      setShowCreateInvModal(false);
      setNewItemName(''); setNewItemQty(''); setNewItemThreshold('');
      loadData();
    } catch (err) {
      alert(err.response?.data || "Failed to create item");
    }
  };

  const handleLogTransaction = async (e) => {
    e.preventDefault();
    if (!targetInventory) return;
    try {
      const payload = {
        inventoryId: targetInventory.id,
        transactionType: txType,
        quantity: parseFloat(txQty),
        studentId: txStudentId ? parseInt(txStudentId) : null,
        remarks: txRemarks
      };
      await api.post('/api/inventory/transaction', payload);
      alert("Stock log successfully updated!");
      setShowTxModal(false);
      setTxQty(''); setTxRemarks(''); setTxStudentId('');
      loadData();
    } catch (err) {
      alert(err.response?.data || "Transaction failed");
    }
  };

  const handleUpdateLeave = async (leaveId, status) => {
    try {
      await api.put(`/api/leaves/${leaveId}/status?status=${status}`);
      loadData();
    } catch (err) {
      alert("Failed to update leave status.");
    }
  };

  return (
    <div className="d-flex flex-column gap-4 p-1 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 p-4 rounded-3xl text-slate-800 shadow-sm d-flex justify-content-between align-items-center border border-slate-200 glow-indigo">
        <div>
          <h2 className="text-2xl font-black tracking-tight gradient-text m-0 font-sans">Hostel & Nutrition Board</h2>
          <p className="text-slate-550 text-xs mt-1 mb-0 font-semibold">Coordinate room allocations, meal logs compliance, and student leaves.</p>
        </div>
        {/* ICON USED HERE: RefreshCw */}
        <button 
          onClick={loadData}
          className="btn p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-indigo-600 transition-all shadow-sm"
        >
          {/* ICON USED HERE: RefreshCw */}
          <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      {/* Subtab: Dashboard Overview */}
      {subTab === 'dashboard' && (
        <div className="d-flex flex-column gap-4 animate-fade-in">
          {/* Quick Metrics Grid */}
          <div className="row g-4">
            {/* Total Students Card */}
            <div className="col-12 col-md-3">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 d-flex align-items-center justify-content-center text-indigo-600 shrink-0">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">{t('statTotalStudents')}</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">{students.length}</h3>
                </div>
              </div>
            </div>

            {/* Hostel Occupancy Card */}
            <div className="col-12 col-md-3">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 d-flex align-items-center justify-content-center text-indigo-600 shrink-0">
                  <Building className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">{t('statHostelOccupancy')}</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">
                    {students.length > 0 ? Math.round((students.filter(s => s.roomNumber).length / students.length) * 100) : 0}%
                  </h3>
                  <span className="text-[9px] text-slate-500 font-bold">{students.filter(s => s.roomNumber).length} of {students.length} allocated</span>
                </div>
              </div>
            </div>

            {/* Pending Leave Requests Card */}
            <div className="col-12 col-md-3">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-100 d-flex align-items-center justify-content-center text-amber-600 shrink-0">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">{t('statPendingLeaves')}</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">
                    {leaves.filter(l => l.status === 'PENDING').length}
                  </h3>
                </div>
              </div>
            </div>

            {/* Low Stock Items Card */}
            <div className="col-12 col-md-3">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm d-flex align-items-center gap-3 bg-white h-100">
                <div className="h-12 w-12 rounded-2xl bg-rose-50 border border-rose-100 d-flex align-items-center justify-content-center text-rose-600 shrink-0">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 text-uppercase tracking-wider d-block">{t('statLowStockItems')}</span>
                  <h3 className="text-xl font-black text-slate-808 mt-0.5 mb-0">
                    {inventory.filter(item => item.quantityAvailable <= item.lowStockThreshold).length}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Today's Meals Board */}
            <div className="col-12 col-md-6">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 bg-white h-100 d-flex flex-column gap-3">
                <h4 className="font-extrabold text-slate-808 text-sm m-0 d-flex align-items-center gap-2">
                  <Utensils className="h-4.5 w-4.5 text-indigo-600" />
                  <span>Today's Meal Board</span>
                </h4>
                <div className="divide-y divide-slate-100">
                  {meals.filter(m => m.date === new Date().toISOString().slice(0, 10)).length === 0 ? (
                    <p className="text-xs text-slate-500 font-bold py-2 m-0">No meals logged for today yet.</p>
                  ) : (
                    meals.filter(m => m.date === new Date().toISOString().slice(0, 10)).map(m => (
                      <div key={m.id} className="py-2.5 d-flex justify-content-between align-items-center">
                        <div>
                          <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full text-uppercase">{m.mealType}</span>
                          <p className="text-xs font-bold text-slate-808 mt-1 mb-0">{m.menu}</p>
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold">{m.studentsServed} served</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Low Inventory Warnings */}
            <div className="col-12 col-md-6">
              <div className="glass-premium p-4 rounded-3xl border border-slate-200 bg-white h-100 d-flex flex-column gap-3">
                <h4 className="font-extrabold text-slate-808 text-sm m-0 d-flex align-items-center gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-rose-600 animate-pulse" />
                  <span>Low Stock Warnings</span>
                </h4>
                <div className="divide-y divide-slate-100">
                  {inventory.filter(item => item.quantityAvailable <= item.lowStockThreshold).length === 0 ? (
                    <p className="text-xs text-slate-500 font-bold py-2 m-0">All inventory items are sufficiently stocked.</p>
                  ) : (
                    inventory.filter(item => item.quantityAvailable <= item.lowStockThreshold).slice(0, 4).map(item => (
                      <div key={item.id} className="py-2.5 d-flex justify-content-between align-items-center">
                        <div>
                          <p className="text-xs font-bold text-slate-808 m-0">{item.itemName}</p>
                          <span className="text-[9px] text-slate-500 font-bold">Category: {item.category}</span>
                        </div>
                        <div className="text-end">
                          <span className="text-xs font-bold text-rose-600">{item.quantityAvailable} {item.unit} left</span>
                          <span className="text-[9px] text-slate-500 font-bold d-block">Threshold: {item.lowStockThreshold} {item.unit}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab: Room Allocations */}
      {subTab === 'rooms' && (
        <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-extrabold text-slate-800 m-0">Student Room Allocations</h3>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-slate-655">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>ID</th>
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>{t('lblStudentName')}</th>
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>{t('lblClass')}</th>
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Building Wing</th>
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Room Number</th>
                  <th className="py-3 px-4 font-bold text-slate-500 text-uppercase tracking-widest" style={{ fontSize: '9px' }}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                {students.map(s => (
                  <tr key={s.id} className="transition-all">
                    <td className="py-3 px-4 font-bold text-indigo-650">{s.studentUniqueId}</td>
                    <td className="py-3 px-4 text-slate-805 font-bold">{s.firstName} {s.lastName}</td>
                    <td className="py-3 px-4 text-slate-600">{s.gradeLevel}</td>
                    <td className="py-3 px-4 text-slate-600">{s.hostelBuilding || <span className="text-slate-450 italic">None</span>}</td>
                    <td className="py-3 px-4 text-slate-600">{s.roomNumber || <span className="text-slate-450 italic">None</span>}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => { setTargetStudent(s); setBuilding(s.hostelBuilding || 'Main Wing'); setRoomNumber(s.roomNumber || ''); setShowAllocateModal(true); }}
                        className="btn bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                      >
                        {s.roomNumber ? "Re-allocate" : t('actionAllocate')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab: Meals Scheduling */}
      {subTab === 'meals' && (
        <div className="row g-4 animate-fade-in">
          {/* Meal Log Form */}
          <div className="col-12 col-lg-4">
            <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex flex-column gap-3">
              <h3 className="font-extrabold text-slate-805 d-flex align-items-center gap-2 m-0">
                <Utensils className="h-5 w-5 text-indigo-650" />
                <span>Log Boarding Meal</span>
              </h3>
              <form onSubmit={handleLogMeal} className="d-flex flex-column gap-3">
                <div className="row g-2">
                  <div className="col-6">
                    <label className="d-block text-xs font-bold text-slate-550 mb-1">Date</label>
                    <input
                      type="date" value={mealDate} onChange={(e) => setMealDate(e.target.value)}
                      className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none" required
                    />
                  </div>
                  <div className="col-6">
                    <label className="d-block text-xs font-bold text-slate-550 mb-1">Meal Type</label>
                    <select
                      value={mealType} onChange={(e) => setMealType(e.target.value)}
                      className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="BREAKFAST">BREAKFAST</option>
                      <option value="LUNCH">LUNCH</option>
                      <option value="SNACK">AFTERNOON SNACK</option>
                      <option value="DINNER">DINNER</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="d-block text-xs font-bold text-slate-550 mb-1">Menu Details</label>
                  <input
                    type="text" value={mealMenu} onChange={(e) => setMealMenu(e.target.value)}
                    placeholder="e.g. Rice, Dal, Vegetable Sabji, Chapati"
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-semibold focus:outline-none" required
                  />
                </div>

                <div className="row g-2">
                  <div className="col-4">
                    <label className="d-block text-xs font-bold text-slate-550 mb-1">Cal (kcal)</label>
                    <input
                      type="number" value={calories} onChange={(e) => setCalories(e.target.value)}
                      className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold focus:outline-none" required
                    />
                  </div>
                  <div className="col-4">
                    <label className="d-block text-xs font-bold text-slate-550 mb-1">Protein (g)</label>
                    <input
                      type="number" value={protein} onChange={(e) => setProtein(e.target.value)}
                      className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-semibold focus:outline-none" required
                    />
                  </div>
                  <div className="col-4">
                    <label className="d-block text-xs font-bold text-slate-550 mb-1">Count Served</label>
                    <input
                      type="number" value={servedCount} onChange={(e) => setServedCount(e.target.value)}
                      className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-semibold focus:outline-none" required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn w-100 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Log Meal Menu
                </button>
              </form>
            </div>
          </div>

          {/* Meals Roster */}
          <div className="col-12 col-lg-8">
            <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden h-100">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-extrabold text-slate-800 m-0">Recorded Meals</h3>
              </div>
              <div className="divide-y divide-slate-150">
                {meals.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 text-xs font-semibold">No meals recorded for today.</div>
                ) : (
                  meals.map(m => (
                    <div key={m.id} className="p-3 d-flex justify-content-between align-items-center hover:bg-slate-50 transition-colors">
                      <div>
                        <span className="text-[9px] font-extrabold text-indigo-650 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full text-uppercase">{m.mealType}</span>
                        <h4 className="font-bold text-slate-800 mt-2 mb-0">{m.menu}</h4>
                        <p className="text-xs text-slate-500 mt-1 mb-0 font-semibold">Date: {m.date} • Count: {m.studentsServed} kids</p>
                      </div>
                      <div className="text-end text-xs text-slate-500 font-bold d-flex flex-column gap-1">
                        <p className="m-0">Energy: <span className="text-slate-800">{m.calories} kcal</span></p>
                        <p className="m-0">Protein: <span className="text-slate-800">{m.protein} g</span></p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab: Inventory & Stocks */}
      {subTab === 'inventory' && (
        <div className="d-flex flex-column gap-4">
          <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-md d-flex justify-content-between align-items-center bg-white">
            <h3 className="font-extrabold text-slate-800 m-0">Hostel & School Asset Inventory</h3>
            <button
              onClick={() => setShowCreateInvModal(true)}
              className="btn bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md d-flex align-items-center gap-1"
            >
              <Plus className="h-4 w-4" />
              <span>Register New Asset</span>
            </button>
          </div>

          <div className="row g-4">
            {inventory.map(item => {
              const isLow = item.quantityAvailable <= item.lowStockThreshold;
              return (
                <div key={item.id} className="col-12 col-md-6 col-lg-4">
                  <div className="glass-premium p-4 rounded-2xl border border-slate-200 shadow-md d-flex flex-column gap-3 hover:scale-[1.01] transition-all glow-indigo h-100">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <span className="text-[9px] font-bold text-indigo-650 text-uppercase tracking-widest">{item.category}</span>
                        <h4 className="font-bold text-slate-805 text-base mt-0.5 mb-0">{item.itemName}</h4>
                      </div>
                      {isLow && (
                        <span className="d-flex align-items-center gap-1 text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-150 px-2 py-0.5 rounded-full text-uppercase animate-pulse">
                          <AlertTriangle className="h-3 w-3 text-rose-600" />
                          <span>Low Stock</span>
                        </span>
                      )}
                    </div>

                    <div className="row g-2 text-xs font-bold text-slate-550">
                      <div className="col-6">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-[9px] text-slate-400 m-0">Total Stock</p>
                          <p className="text-slate-800 text-lg mt-0.5 mb-0 font-extrabold">{item.quantityTotal} {item.unit}</p>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-[9px] text-slate-400 m-0">Available</p>
                          <p className="text-slate-800 text-lg mt-0.5 mb-0 font-extrabold">{item.quantityAvailable} {item.unit}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => { setTargetInventory(item); setShowTxModal(true); }}
                      className="btn w-100 d-flex align-items-center justify-content-center gap-1.5 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-sm transition-all"
                    >
                      {/* ICON USED HERE: ArrowRightLeft */}
                      <ArrowRightLeft className="h-3.5 w-3.5 text-indigo-650" />
                      <span>Issue / Return / Add Stock</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtab: Leaves Approvals */}
      {subTab === 'leaves' && (
        <div className="glass-premium rounded-3xl border border-slate-200 shadow-md overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-extrabold text-slate-800 m-0">Student Home Visits & Leave Requests</h3>
          </div>
          <div className="divide-y divide-slate-150">
            {leaves.length === 0 ? (
              <div className="p-4 text-center text-slate-500 text-xs font-semibold">No leave applications registered.</div>
            ) : (
              leaves.map(l => (
                <div key={l.id} className="p-4 d-flex justify-content-between align-items-center hover:bg-slate-50 transition-colors">
                  <div>
                    <h4 className="font-bold text-slate-805 m-0">{l.student.firstName} {l.student.lastName}</h4>
                    <p className="text-xs text-slate-500 font-semibold mb-0">ID: {l.student.studentUniqueId} • Class: {l.student.gradeLevel}</p>
                    <p className="text-xs text-slate-700 mt-2 mb-0 font-semibold bg-indigo-50/30 border border-indigo-100 px-3 py-1.5 rounded-xl w-fit">
                      Dates: {l.startDate} to {l.endDate} • Reason: "{l.reason}"
                    </p>
                  </div>

                  <div className="d-flex gap-2">
                    {l.status === 'PENDING' ? (
                      <>
                        <button
                          onClick={() => handleUpdateLeave(l.id, 'APPROVED')}
                          className="btn p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition-all"
                        >
                          {/* ICON USED HERE: Check */}
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUpdateLeave(l.id, 'REJECTED')}
                          className="btn p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition-all"
                        >
                          {/* ICON USED HERE: X */}
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <span className={`px-3 py-1 rounded-full font-bold text-xs uppercase border ${
                        l.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600 border-emerald-250' : 'bg-rose-50 text-rose-655 border-rose-250'
                      }`}>
                        {l.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {/* Allocate Room Modal */}
      {showAllocateModal && targetStudent && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '450px' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1">Allocate Hostel Placement</h3>
            <p className="text-xs text-slate-500 mb-3 font-bold">Student: {targetStudent.firstName} {targetStudent.lastName}</p>
            <form onSubmit={handleAllocateRoom} className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Building Wing / Building</label>
                <input
                  type="text" value={building} onChange={(e) => setBuilding(e.target.value)}
                  className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-bold focus:outline-none" required
                />
              </div>

              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Room Number</label>
                <input
                  type="text" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. 102-A" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-805 rounded-xl text-xs font-bold focus:outline-none" required
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowAllocateModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Confirm Room Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Inventory Modal */}
      {showCreateInvModal && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '450px', maxHeight: '90vh' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-4">Register School Property</h3>
            <form onSubmit={handleCreateInventory} className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Item Name *</label>
                <input
                  type="text" value={newItemName} onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Cotton Blankets" className="form-control px-3 py-2 bg-white border border-slate-205 text-slate-805 rounded-xl text-xs font-bold focus:outline-none" required
                />
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Category</label>
                  <select
                    value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-705 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="BOOKS">BOOKS</option>
                    <option value="UNIFORMS">UNIFORMS</option>
                    <option value="BEDS">BEDS/BEDDING</option>
                    <option value="SPORTS">SPORTS GEAR</option>
                    <option value="LAB">LAB RESOURCES</option>
                    <option value="FOOD_GRAINS">FOOD supplies/GRAINS</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Unit (pcs/kg)</label>
                  <input
                    type="text" value={newItemUnit} onChange={(e) => setNewItemUnit(e.target.value)}
                    placeholder="pcs" className="form-control px-3 py-2 bg-white border border-slate-205 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Initial Quantity</label>
                  <input
                    type="number" value={newItemQty} onChange={(e) => setNewItemQty(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Low-Stock Alert Qty</label>
                  <input
                    type="number" value={newItemThreshold} onChange={(e) => setNewItemThreshold(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowCreateInvModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inventory Transaction Modal */}
      {showTxModal && targetInventory && (
        <div className="position-fixed z-50 d-flex align-items-center justify-content-center p-3" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="w-100 rounded-3xl p-4 p-md-5 border border-slate-150 shadow-2xl position-relative overflow-y-auto animate-slide-up bg-white" style={{ maxWidth: '450px' }}>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1">Log Inventory Transaction</h3>
            <p className="text-xs text-slate-500 mb-3 font-bold">Asset: {targetInventory.itemName} (Available: {targetInventory.quantityAvailable} {targetInventory.unit})</p>
            <form onSubmit={handleLogTransaction} className="d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Transaction Type</label>
                  <select
                    value={txType} onChange={(e) => setTxType(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="STOCK_IN">STOCK IN (Import / Refill)</option>
                    <option value="ISSUE">ISSUE (Give out/distribute)</option>
                    <option value="RETURN">RETURN (Receive back)</option>
                    <option value="DISCARD">DISCARD (Damage/waste write-off)</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Quantity ({targetInventory.unit})</label>
                  <input
                    type="number" value={txQty} onChange={(e) => setTxQty(e.target.value)}
                    className="form-control px-3 py-2 bg-white border border-slate-208 rounded-xl text-xs font-bold focus:outline-none" required
                  />
                </div>
              </div>

              {(txType === 'ISSUE' || txType === 'RETURN') && (
                <div>
                  <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Recipient Student ID (Optional)</label>
                  <select
                    value={txStudentId} onChange={(e) => setTxStudentId(e.target.value)}
                    className="form-select px-3 py-2 bg-white border border-slate-200 text-slate-705 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="">-- select student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentUniqueId})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="d-block text-xs font-bold text-slate-500 mb-1.5">Transaction Comments/Remarks</label>
                <input
                  type="text" value={txRemarks} onChange={(e) => setTxRemarks(e.target.value)}
                  placeholder="e.g. Issued for Hostel Room 12" className="form-control px-3 py-2 bg-white border border-slate-200 text-slate-808 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div className="d-flex gap-2 justify-content-end pt-3">
                <button
                  type="button" onClick={() => setShowTxModal(false)}
                  className="btn bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardenDashboard;
