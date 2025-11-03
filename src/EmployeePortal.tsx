import { useState } from 'react';
import { Calendar, Target, CheckSquare, TrendingUp, Clock, Phone, LogOut, Menu, X, Award, DollarSign, Search, Filter, Edit2, Trash2, Plus, Save, XCircle, ChevronLeft, ChevronRight, Download, BarChart3, CalendarDays, UserCheck, Eye, EyeOff } from 'lucide-react';

function generateCalendarData(year: number, month: number) {
  const cal = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const today = new Date();
  const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;
  const todayDate = today.getDate();
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    cal.push({ day: null, status: 'empty' });
  }
  
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isFuture = date > today;
    
    let status = 'present';
    if (isWeekend) {
      status = 'weekend';
    } else if (isFuture) {
      status = 'future';
    } else if (i % 10 === 0) {
      status = 'absent';
    } else if (i % 7 === 0) {
      status = 'half-day';
    }
    
    cal.push({ 
      day: i, 
      status: status,
      date: date.toISOString().split('T')[0],
      isToday: isCurrentMonth && i === todayDate
    });
  }
  return cal;
}

function getMonthName(month: number) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month];
}

const EmployeePortal = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskFilterStatus, setTaskFilterStatus] = useState('all');
  const [taskFilterPriority, setTaskFilterPriority] = useState('all');
  const [editingTask, setEditingTask] = useState<any>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium', dueDate: '' });
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [attendanceSearchQuery, setAttendanceSearchQuery] = useState('');
  const [attendanceFilterStatus, setAttendanceFilterStatus] = useState('all');
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [hiddenMonths, setHiddenMonths] = useState<Set<string>>(new Set());

  // Mock data
  const mockUserData = {
    name: 'Rajesh Kumar',
    employeeId: 'EMP001',
    designation: 'Sales Executive',
    mobile: mobileNumber,
    incentiveData: {
      currentMonth: 'October 2025',
      monthlySales: 450000,
      monthlyTarget: 500000,
      incentiveEarned: 12500,
      ytdSales: 4200000,
      ytdTarget: 5000000,
      salesHistory: [
        { month: 'Apr', sales: 420000, target: 500000 },
        { month: 'May', sales: 480000, target: 500000 },
        { month: 'Jun', sales: 510000, target: 500000 },
        { month: 'Jul', sales: 440000, target: 500000 },
        { month: 'Aug', sales: 490000, target: 500000 },
        { month: 'Sep', sales: 460000, target: 500000 },
        { month: 'Oct', sales: 450000, target: 500000 }
      ]
    },
    tasks: [
      { id: 1, title: 'Follow up with ABC Corp', status: 'pending', priority: 'high', dueDate: '2025-11-02' },
      { id: 2, title: 'Submit monthly report', status: 'pending', priority: 'medium', dueDate: '2025-11-01' },
      { id: 3, title: 'Client meeting - XYZ Ltd', status: 'completed', priority: 'high', dueDate: '2025-10-30' },
      { id: 4, title: 'Product training session', status: 'pending', priority: 'low', dueDate: '2025-11-05' },
      { id: 5, title: 'Update CRM records', status: 'completed', priority: 'medium', dueDate: '2025-10-28' }
    ],
    attendance: {
      presentDays: 22,
      absentDays: 1,
      halfDays: 2,
      totalWorkingDays: 25,
      calendar: generateCalendarData(new Date().getFullYear(), new Date().getMonth())
    }
  };

  const handleSendOTP = () => {
    if (mobileNumber.length === 10) {
      setOtpSent(true);
      // Mock OTP generation
      alert('OTP sent to ' + mobileNumber + ' (Demo OTP: 123456)');
    }
  };

  const handleVerifyOTP = () => {
    if (otp === '123456' || otp === '1234') {
      setIsAuthenticated(true);
      setUserData(mockUserData);
    } else {
      alert('Invalid OTP. Please try 123456');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setOtpSent(false);
    setMobileNumber('');
    setOtp('');
    setCurrentView('dashboard');
  };

  const handleDeleteTask = (taskId: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      const updatedTasks = userData.tasks.filter((t: any) => t.id !== taskId);
      setUserData({ ...userData, tasks: updatedTasks });
    }
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setNewTask({ title: task.title, priority: task.priority, dueDate: task.dueDate });
    setShowTaskModal(true);
  };

  const handleSaveTask = () => {
    if (!newTask.title.trim()) {
      alert('Please enter a task title');
      return;
    }

    if (editingTask) {
      // Update existing task
      const updatedTasks = userData.tasks.map((t: any) =>
        t.id === editingTask.id
          ? { ...t, title: newTask.title, priority: newTask.priority, dueDate: newTask.dueDate }
          : t
      );
      setUserData({ ...userData, tasks: updatedTasks });
    } else {
      // Add new task
      const newTaskObj = {
        id: Math.max(...userData.tasks.map((t: any) => t.id)) + 1,
        title: newTask.title,
        status: 'pending',
        priority: newTask.priority,
        dueDate: newTask.dueDate
      };
      setUserData({ ...userData, tasks: [...userData.tasks, newTaskObj] });
    }

    setShowTaskModal(false);
    setEditingTask(null);
    setNewTask({ title: '', priority: 'medium', dueDate: '' });
  };

  const handleToggleTaskStatus = (taskId: number) => {
    const updatedTasks = userData.tasks.map((t: any) =>
      t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t
    );
    setUserData({ ...userData, tasks: updatedTasks });
  };

  const getFilteredTasks = () => {
    let filtered = [...userData.tasks];

    // Apply search filter
    if (taskSearchQuery) {
      filtered = filtered.filter((task: any) =>
        task.title.toLowerCase().includes(taskSearchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (taskFilterStatus !== 'all') {
      filtered = filtered.filter((task: any) => task.status === taskFilterStatus);
    }

    // Apply priority filter
    if (taskFilterPriority !== 'all') {
      filtered = filtered.filter((task: any) => task.priority === taskFilterPriority);
    }

    return filtered;
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const handleDayClick = (day: any) => {
    if (day.status === 'empty' || day.status === 'future') return;
    setSelectedDate(day);
    setShowAttendanceModal(true);
  };

  const handleUpdateAttendance = (status: string) => {
    if (!selectedDate) return;
    
    // Add/Update attendance record
    const record = {
      id: Date.now(),
      date: selectedDate.date,
      day: selectedDate.day,
      status: status,
      updatedAt: new Date().toISOString()
    };
    
    const existingRecordIndex = attendanceRecords.findIndex((r: any) => r.date === selectedDate.date);
    let updatedRecords;
    if (existingRecordIndex >= 0) {
      updatedRecords = [...attendanceRecords];
      updatedRecords[existingRecordIndex] = record;
    } else {
      updatedRecords = [...attendanceRecords, record];
    }
    setAttendanceRecords(updatedRecords);

    // Update userData attendance stats for current month
    const baseCalendar = generateCalendarData(currentYear, currentMonth);
    const updatedCalendar = baseCalendar.map((day: any) => {
      const savedRecord = updatedRecords.find((r: any) => r.date === day.date);
      if (savedRecord) {
        return { ...day, status: savedRecord.status };
      }
      return day;
    });

    const presentDays = updatedCalendar.filter((d: any) => d.status === 'present').length;
    const absentDays = updatedCalendar.filter((d: any) => d.status === 'absent').length;
    const halfDays = updatedCalendar.filter((d: any) => d.status === 'half-day').length;
    const totalWorkingDays = updatedCalendar.filter((d: any) => 
      d.status !== 'empty' && d.status !== 'future' && d.status !== 'weekend'
    ).length;

    setUserData({
      ...userData,
      attendance: {
        ...userData.attendance,
        presentDays,
        absentDays,
        halfDays,
        totalWorkingDays
      }
    });

    setShowAttendanceModal(false);
    setSelectedDate(null);
  };

  const getFilteredAttendanceRecords = () => {
    let filtered = [...attendanceRecords];

    if (attendanceSearchQuery) {
      filtered = filtered.filter((record: any) =>
        record.date.includes(attendanceSearchQuery) || 
        record.day.toString().includes(attendanceSearchQuery)
      );
    }

    if (attendanceFilterStatus !== 'all') {
      filtered = filtered.filter((record: any) => record.status === attendanceFilterStatus);
    }

    return filtered.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getAttendanceStats = () => {
    // Calculate stats from current month's calendar data
    const baseCalendar = generateCalendarData(currentYear, currentMonth);
    const calendar = baseCalendar.map((day: any) => {
      if (day.date) {
        const savedRecord = attendanceRecords.find((r: any) => r.date === day.date);
        if (savedRecord) {
          return { ...day, status: savedRecord.status };
        }
      }
      return day;
    });

    const presentDays = calendar.filter((d: any) => d.status === 'present').length;
    const absentDays = calendar.filter((d: any) => d.status === 'absent').length;
    const halfDays = calendar.filter((d: any) => d.status === 'half-day').length;
    const totalWorkingDays = calendar.filter((d: any) => 
      d.status !== 'empty' && d.status !== 'future' && d.status !== 'weekend'
    ).length;
    const attendanceRate = totalWorkingDays > 0 ? ((presentDays / totalWorkingDays) * 100).toFixed(1) : 0;
    
    return { presentDays, absentDays, halfDays, totalWorkingDays, attendanceRate };
  };

  const exportAttendance = () => {
    const stats = getAttendanceStats();
    const data = {
      employee: userData.name,
      employeeId: userData.employeeId,
      month: `${getMonthName(currentMonth)} ${currentYear}`,
      statistics: stats,
      records: attendanceRecords
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${getMonthName(currentMonth)}_${currentYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Employee Portal</h1>
            <p className="text-gray-600 mt-2">Sign in to access your dashboard</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 10-digit mobile number"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                disabled={otpSent}
              />
            </div>

            {!otpSent ? (
              <button
                onClick={handleSendOTP}
                disabled={mobileNumber.length !== 10}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Send OTP
              </button>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleVerifyOTP}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  Verify & Login
                </button>
                <button
                  onClick={() => setOtpSent(false)}
                  className="w-full text-indigo-600 py-2 rounded-lg font-medium hover:bg-indigo-50 transition"
                >
                  Change Number
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl p-6 text-white shadow-lg transform transition-all hover:shadow-xl">
        <h2 className="text-3xl font-bold mb-2">Welcome back, {userData.name}! 👋</h2>
        <p className="text-indigo-100 text-lg">{userData.designation} • {userData.employeeId}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 shadow-md border-2 border-blue-200 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-blue-500 p-3 rounded-lg">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-blue-600 font-medium">This Month</span>
          </div>
          <p className="text-3xl font-bold text-blue-700 mt-4">₹{(userData.incentiveData.monthlySales / 1000).toFixed(0)}K</p>
          <p className="text-sm text-blue-600 mt-1">Sales Achieved</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 shadow-md border-2 border-green-200 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-green-500 p-3 rounded-lg">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-green-600 font-medium">Incentive</span>
          </div>
          <p className="text-3xl font-bold text-green-700 mt-4">₹{userData.incentiveData.incentiveEarned.toLocaleString()}</p>
          <p className="text-sm text-green-600 mt-1">Earned</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 shadow-md border-2 border-orange-200 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-orange-500 p-3 rounded-lg">
              <CheckSquare className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-orange-600 font-medium">Tasks</span>
          </div>
          <p className="text-3xl font-bold text-orange-700 mt-4">
            {userData.tasks.filter((t: any) => t.status === 'pending').length}
          </p>
          <p className="text-sm text-orange-600 mt-1">Pending</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">Recent Tasks</h3>
            <button
              onClick={() => setCurrentView('tasks')}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
            >
              View All →
            </button>
          </div>
          <div className="space-y-3">
            {userData.tasks.slice(0, 3).map((task: any) => (
              <div key={task.id} className="flex items-start space-x-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:from-indigo-50 hover:to-indigo-100 transition-all cursor-pointer border border-transparent hover:border-indigo-200" onClick={() => setCurrentView('tasks')}>
                <div className={`mt-1 w-3 h-3 rounded-full ${task.status === 'completed' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                <div className="flex-1">
                  <p className={`font-medium text-gray-800 ${task.status === 'completed' ? 'line-through' : ''}`}>{task.title}</p>
                  <p className="text-xs text-gray-500 flex items-center mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    Due: {task.dueDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">Attendance Summary</h3>
            <button
              onClick={() => setCurrentView('attendance')}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
            >
              View Calendar →
            </button>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border-2 border-green-200">
              <span className="text-gray-700 font-medium">Present Days</span>
              <span className="font-bold text-green-700 text-xl">{userData.attendance.presentDays}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border-2 border-red-200">
              <span className="text-gray-700 font-medium">Absent Days</span>
              <span className="font-bold text-red-700 text-xl">{userData.attendance.absentDays}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg border-2 border-yellow-200">
              <span className="text-gray-700 font-medium">Half Days</span>
              <span className="font-bold text-yellow-700 text-xl">{userData.attendance.halfDays}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const toggleMonthVisibility = (month: string) => {
    const newHiddenMonths = new Set(hiddenMonths);
    if (newHiddenMonths.has(month)) {
      newHiddenMonths.delete(month);
    } else {
      newHiddenMonths.add(month);
    }
    setHiddenMonths(newHiddenMonths);
  };

  const IncentiveView = () => {
    const visibleSalesHistory = userData.incentiveData.salesHistory.filter((item: any) => !hiddenMonths.has(item.month));

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Incentive & Sales Dashboard</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <p className="text-blue-100 mb-2">Monthly Sales</p>
              <p className="text-4xl font-bold mb-1">₹{(userData.incentiveData.monthlySales / 1000).toFixed(0)}K</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-blue-100">Target: ₹{(userData.incentiveData.monthlyTarget / 1000).toFixed(0)}K</span>
                <span className="text-sm font-semibold">{((userData.incentiveData.monthlySales / userData.incentiveData.monthlyTarget) * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-blue-400 rounded-full h-2 mt-2">
                <div 
                  className="bg-white rounded-full h-2" 
                  style={{width: `${(userData.incentiveData.monthlySales / userData.incentiveData.monthlyTarget) * 100}%`}}
                ></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
              <p className="text-green-100 mb-2">Incentive Earned</p>
              <p className="text-4xl font-bold mb-1">₹{userData.incentiveData.incentiveEarned.toLocaleString()}</p>
              <div className="mt-4">
                <span className="text-sm text-green-100">For {userData.incentiveData.currentMonth}</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Year-to-Date Performance</h3>
              {hiddenMonths.size > 0 && (
                <button
                  onClick={() => setHiddenMonths(new Set())}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center space-x-1 px-3 py-1 hover:bg-indigo-50 rounded-lg transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>Show All Months</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">YTD Sales</p>
                <p className="text-2xl font-bold text-gray-800">₹{(userData.incentiveData.ytdSales / 100000).toFixed(1)}L</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">YTD Target</p>
                <p className="text-2xl font-bold text-gray-800">₹{(userData.incentiveData.ytdTarget / 100000).toFixed(1)}L</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-800">Monthly Sales Trend</h4>
              <span className="text-xs text-gray-500">
                {visibleSalesHistory.length} of {userData.incentiveData.salesHistory.length} months visible
              </span>
            </div>
            <div className="space-y-2">
              {userData.incentiveData.salesHistory.map((item: any, index: number) => {
                const isHidden = hiddenMonths.has(item.month);
                return (
                  <div 
                    key={index} 
                    className={`flex items-center space-x-3 transition-all duration-200 ${
                      isHidden ? 'opacity-30' : ''
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-600 w-12">{item.month}</span>
                    <div className={`flex-1 bg-gray-200 rounded-full h-6 relative transition-all duration-200 ${
                      isHidden ? 'opacity-50' : ''
                    }`}>
                      <div 
                        className="bg-indigo-600 rounded-full h-6 flex items-center justify-end pr-2 transition-all duration-200" 
                        style={{width: `${(item.sales / item.target) * 100}%`}}
                      >
                        <span className="text-xs text-white font-semibold">₹{(item.sales / 1000).toFixed(0)}K</span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleMonthVisibility(item.month)}
                      className={`p-2 rounded-lg transition-all hover:bg-gray-200 ${
                        isHidden ? 'text-gray-400' : 'text-indigo-600 hover:text-indigo-700'
                      }`}
                      title={isHidden ? 'Show this month' : 'Hide this month'}
                    >
                      {isHidden ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
            {visibleSalesHistory.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <EyeOff className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">All months are hidden</p>
                <button
                  onClick={() => setHiddenMonths(new Set())}
                  className="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                >
                  Show all months
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const TasksView = () => {
    const filteredTasks = getFilteredTasks();

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <h2 className="text-3xl font-bold text-gray-800">Tasks & Assignments</h2>
            <button
              onClick={() => {
                setEditingTask(null);
                setNewTask({ title: '', priority: 'medium', dueDate: '' });
                setShowTaskModal(true);
              }}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Add New Task</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-5 border-2 border-orange-200 shadow-sm hover:shadow-md transition-shadow">
              <p className="text-sm text-orange-600 font-medium mb-1">Pending</p>
              <p className="text-3xl font-bold text-orange-600">
                {userData.tasks.filter((t: any) => t.status === 'pending').length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5 border-2 border-green-200 shadow-sm hover:shadow-md transition-shadow">
              <p className="text-sm text-green-600 font-medium mb-1">Completed</p>
              <p className="text-3xl font-bold text-green-600">
                {userData.tasks.filter((t: any) => t.status === 'completed').length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-5 border-2 border-blue-200 shadow-sm hover:shadow-md transition-shadow">
              <p className="text-sm text-blue-600 font-medium mb-1">Total</p>
              <p className="text-3xl font-bold text-blue-600">{userData.tasks.length}</p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={taskSearchQuery}
                onChange={(e) => setTaskSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter:</span>
              </div>
              <select
                value={taskFilterStatus}
                onChange={(e) => setTaskFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={taskFilterPriority}
                onChange={(e) => setTaskFilterPriority(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              {(taskSearchQuery || taskFilterStatus !== 'all' || taskFilterPriority !== 'all') && (
                <button
                  onClick={() => {
                    setTaskSearchQuery('');
                    setTaskFilterStatus('all');
                    setTaskFilterPriority('all');
                  }}
                  className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>

            {filteredTasks.length === 0 && userData.tasks.length > 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No tasks match your search criteria.</p>
              </div>
            )}

            {userData.tasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CheckSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No tasks yet. Create your first task!</p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {filteredTasks.map((task: any) => (
              <div 
                key={task.id} 
                className={`group p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${
                  task.status === 'completed' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-white border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-start space-x-3">
                      <button
                        onClick={() => handleToggleTaskStatus(task.id)}
                        className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          task.status === 'completed'
                            ? 'bg-green-500 border-green-500'
                            : 'border-gray-300 hover:border-indigo-500'
                        }`}
                      >
                        {task.status === 'completed' && (
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                      <div className="flex-1">
                        <h3 className={`font-semibold text-gray-800 text-lg ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}>
                          {task.title}
                        </h3>
                        <div className="flex items-center space-x-3 mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            task.priority === 'high' ? 'bg-red-100 text-red-600' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {task.priority.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Due: {task.dueDate}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      task.status === 'completed' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-orange-600 text-white'
                    }`}>
                      {task.status.toUpperCase()}
                    </div>
                    <button
                      onClick={() => handleEditTask(task)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Edit task"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Task Modal */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-800">
                  {editingTask ? 'Edit Task' : 'Add New Task'}
                </h3>
                <button
                  onClick={() => {
                    setShowTaskModal(false);
                    setEditingTask(null);
                    setNewTask({ title: '', priority: 'medium', dueDate: '' });
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Enter task title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleSaveTask}
                    className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingTask ? 'Update Task' : 'Create Task'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowTaskModal(false);
                      setEditingTask(null);
                      setNewTask({ title: '', priority: 'medium', dueDate: '' });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AttendanceView = () => {
    // Generate calendar data and apply saved records
    const baseCalendar = generateCalendarData(currentYear, currentMonth);
    const calendarData = baseCalendar.map((day: any) => {
      if (day.date) {
        const savedRecord = attendanceRecords.find((r: any) => r.date === day.date);
        if (savedRecord) {
          return { ...day, status: savedRecord.status };
        }
      }
      return day;
    });

    const stats = getAttendanceStats();
    const filteredRecords = getFilteredAttendanceRecords();

    return (
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border-2 border-green-200 shadow-md hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <UserCheck className="w-6 h-6 text-green-600" />
              <span className="text-2xl font-bold text-green-700">{stats.presentDays}</span>
            </div>
            <p className="text-sm font-medium text-green-700">Present Days</p>
            <p className="text-xs text-green-600 mt-1">{stats.attendanceRate}% Attendance Rate</p>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-5 border-2 border-red-200 shadow-md hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <X className="w-6 h-6 text-red-600" />
              <span className="text-2xl font-bold text-red-700">{stats.absentDays}</span>
            </div>
            <p className="text-sm font-medium text-red-700">Absent Days</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-5 border-2 border-yellow-200 shadow-md hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-6 h-6 text-yellow-600" />
              <span className="text-2xl font-bold text-yellow-700">{stats.halfDays}</span>
            </div>
            <p className="text-sm font-medium text-yellow-700">Half Days</p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border-2 border-blue-200 shadow-md hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <span className="text-2xl font-bold text-blue-700">{stats.totalWorkingDays}</span>
            </div>
            <p className="text-sm font-medium text-blue-700">Total Working Days</p>
          </div>
        </div>

        {/* Calendar Section */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <h2 className="text-3xl font-bold text-gray-800">
              Attendance Calendar
            </h2>
            <div className="flex items-center space-x-4">
              <button
                onClick={exportAttendance}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
            <button
              onClick={() => handleMonthChange('prev')}
              className="p-2 hover:bg-white rounded-lg transition-all shadow-sm hover:shadow-md"
            >
              <ChevronLeft className="w-6 h-6 text-indigo-600" />
            </button>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800">
                {getMonthName(currentMonth)} {currentYear}
              </h3>
              <p className="text-sm text-gray-600 mt-1">Click on any day to edit attendance</p>
            </div>
            <button
              onClick={() => handleMonthChange('next')}
              className="p-2 hover:bg-white rounded-lg transition-all shadow-sm hover:shadow-md"
            >
              <ChevronRight className="w-6 h-6 text-indigo-600" />
            </button>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            <div className="flex items-center space-x-2 p-2 bg-green-50 rounded-lg">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Present</span>
            </div>
            <div className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Absent</span>
            </div>
            <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded-lg">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Half Day</span>
            </div>
            <div className="flex items-center space-x-2 p-2 bg-gray-100 rounded-lg">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Weekend</span>
            </div>
            <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
              <div className="w-4 h-4 bg-gray-200 rounded border-2 border-dashed border-gray-400"></div>
              <span className="text-sm font-medium text-gray-700">Future</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-bold text-gray-700 text-sm py-3 bg-gray-100 rounded-lg">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarData.map((day: any, index: number) => (
              <div
                key={index}
                onClick={() => handleDayClick(day)}
                className={`aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition-all cursor-pointer relative ${
                  day.status === 'empty' ? 'bg-transparent' :
                  day.status === 'present' ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md hover:scale-110 hover:shadow-lg' :
                  day.status === 'absent' ? 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-md hover:scale-110 hover:shadow-lg' :
                  day.status === 'half-day' ? 'bg-gradient-to-br from-yellow-500 to-yellow-600 text-white shadow-md hover:scale-110 hover:shadow-lg' :
                  day.status === 'weekend' ? 'bg-gray-300 text-gray-600 hover:bg-gray-400' :
                  'bg-gray-100 text-gray-400 border-2 border-dashed border-gray-300'
                } ${day.isToday ? 'ring-4 ring-indigo-400 ring-offset-2' : ''}`}
              >
                {day.day && (
                  <>
                    <span className={day.isToday ? 'font-bold text-lg' : ''}>{day.day}</span>
                    {day.status !== 'empty' && day.status !== 'weekend' && day.status !== 'future' && (
                      <Edit2 className="w-3 h-3 mt-1 opacity-70" />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Attendance Rate Progress */}
          <div className="mt-6 p-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Monthly Attendance Rate</span>
              <span className="text-xl font-bold text-indigo-700">{stats.attendanceRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${stats.attendanceRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Attendance Records Section */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <CalendarDays className="w-6 h-6 text-indigo-600" />
              <span>Attendance Records</span>
            </h3>
          </div>

          {/* Search and Filter */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by date or day..."
                value={attendanceSearchQuery}
                onChange={(e) => setAttendanceSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter:</span>
              </div>
              <select
                value={attendanceFilterStatus}
                onChange={(e) => setAttendanceFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium"
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half Day</option>
              </select>
              {(attendanceSearchQuery || attendanceFilterStatus !== 'all') && (
                <button
                  onClick={() => {
                    setAttendanceSearchQuery('');
                    setAttendanceFilterStatus('all');
                  }}
                  className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Records List */}
          <div className="space-y-3">
            {filteredRecords.length > 0 ? (
              filteredRecords.map((record: any) => (
                <div
                  key={record.id}
                  className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                    record.status === 'present' ? 'bg-green-50 border-green-200' :
                    record.status === 'absent' ? 'bg-red-50 border-red-200' :
                    'bg-yellow-50 border-yellow-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-white ${
                        record.status === 'present' ? 'bg-green-500' :
                        record.status === 'absent' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`}>
                        {record.day}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{record.date}</p>
                        <p className="text-sm text-gray-600 capitalize">{record.status}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {new Date(record.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <CalendarDays className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">No attendance records yet</p>
                <p className="text-sm mt-2">Click on calendar days to mark attendance</p>
              </div>
            )}
          </div>
        </div>

        {/* Edit Attendance Modal */}
        {showAttendanceModal && selectedDate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-800">Edit Attendance</h3>
                <button
                  onClick={() => {
                    setShowAttendanceModal(false);
                    setSelectedDate(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-4 p-4 bg-indigo-50 rounded-lg">
                <p className="text-sm text-gray-600">Selected Date</p>
                <p className="text-xl font-bold text-indigo-700">{selectedDate.date}</p>
                <p className="text-sm text-gray-500 mt-1">Day {selectedDate.day}, {getMonthName(currentMonth)} {currentYear}</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => handleUpdateAttendance('present')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedDate.status === 'present'
                      ? 'bg-green-500 border-green-600 text-white shadow-lg'
                      : 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <UserCheck className="w-5 h-5" />
                    <span className="font-semibold">Mark as Present</span>
                  </div>
                </button>

                <button
                  onClick={() => handleUpdateAttendance('absent')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedDate.status === 'absent'
                      ? 'bg-red-500 border-red-600 text-white shadow-lg'
                      : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <X className="w-5 h-5" />
                    <span className="font-semibold">Mark as Absent</span>
                  </div>
                </button>

                <button
                  onClick={() => handleUpdateAttendance('half-day')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedDate.status === 'half-day'
                      ? 'bg-yellow-500 border-yellow-600 text-white shadow-lg'
                      : 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-semibold">Mark as Half Day</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Target className="w-6 h-6" />
              <span>Employee Portal</span>
            </h1>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block text-white">
                <p className="text-sm font-medium">{userData.name}</p>
                <p className="text-xs text-indigo-200">{userData.designation}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-white text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition-all shadow-md hover:shadow-lg"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline font-medium">Logout</span>
              </button>
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden text-white hover:text-indigo-200 transition"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className={`${showMobileMenu ? 'block' : 'hidden'} md:block w-full md:w-64 bg-white rounded-xl shadow-lg border border-gray-200 p-4 h-fit sticky top-24`}>
          <nav className="space-y-2">
            <button
              onClick={() => { setCurrentView('dashboard'); setShowMobileMenu(false); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                currentView === 'dashboard' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </button>
            <button
              onClick={() => { setCurrentView('incentive'); setShowMobileMenu(false); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                currentView === 'incentive' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <DollarSign className="w-5 h-5" />
              <span className="font-medium">Incentive & Sales</span>
            </button>
            <button
              onClick={() => { setCurrentView('tasks'); setShowMobileMenu(false); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                currentView === 'tasks' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <CheckSquare className="w-5 h-5" />
              <span className="font-medium">Tasks</span>
            </button>
            <button
              onClick={() => { setCurrentView('attendance'); setShowMobileMenu(false); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                currentView === 'attendance' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="font-medium">Attendance</span>
            </button>
            <button
              onClick={handleLogout}
              className="md:hidden w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition mt-4"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {currentView === 'dashboard' && <DashboardView />}
          {currentView === 'incentive' && <IncentiveView />}
          {currentView === 'tasks' && <TasksView />}
          {currentView === 'attendance' && <AttendanceView />}
        </main>
      </div>
    </div>
  );
};

export default EmployeePortal;

