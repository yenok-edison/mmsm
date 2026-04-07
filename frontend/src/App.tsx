import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  CreditCard, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Plus, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock,
  ChevronRight,
  Building2,
  Music,
  GraduationCap,
  AlertCircle,
  Edit2,
  Trash2,
  Power,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Institution, Teacher, Student, Attendance, Payment, TeacherSlot, Enquiry } from './types';
// import dotenv from "dotenv";
// dotenv.config();

// --- Components ---

// #8a1238

console.log("---------  ENV  --------------");
console.log(import.meta.env.VITE_API_URL);
const API = import.meta.env.VITE_API_URL;


const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        // ? 'bg-red-500 text-white shadow-lg shadow-red-200' 
        ?'bg-[#ac1f4e] text-white shadow-lg shadow-[#ac1f4e]/30'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const Card = ({ children, title, subtitle, action }: { children: React.ReactNode, title?: string, subtitle?: string, action?: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    {(title || action) && (
      <div className="px-6 py-4 border-bottom border-slate-50 flex items-center justify-between">
        <div>
          {title && <h3 className="text-lg font-semibold text-slate-900">{title}</h3>}
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

// --- Main App ---
export default function App() {
  localStorage.setItem("institution_id", 1);

  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<string>('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auth State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Data State
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMonth, setPaymentMonth] = useState(new Date().getMonth() + 1);
  const [paymentYear, setPaymentYear] = useState(new Date().getFullYear());
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(
    () => localStorage.getItem("institution_id") || 1
  );
  const [assignmentError, setAssignmentError] = useState<string | null>(null);

  const [categories, setCategories] = useState([]);
  const [grades, setGrades] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filteredGrades, setFilteredGrades] = useState([]);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState("");

  
  useEffect(() => {
    fetch(`${API}/api/categories`)
    .then(res => res.json())
    .then(data => setCategories(data));
    
    fetch(`${API}/api/category-grades`)
    .then(res => res.json())
    .then(data => setGrades(data));
  }, []);
  
  const [staffs, setStaffs] = useState([]);
  // const [loadingStaffs, setLoadingStaffs] = useState(false);

  useEffect(() => {
    if (selectedInstitutionId) {
      localStorage.setItem("institution_id", selectedInstitutionId);
    }
  }, [selectedInstitutionId]);

  const fetchStaffs = async () => {
    try {
      const res = await fetch(`${API}/api/staffs/${selectedInstitutionId}`);
      const data = await res.json();
      setStaffs(data);
    } catch (err) {
      console.error(err);
    }
  };


  const INSTRUMENTS = ['Vocal', 'Keyboard', 'Guitar', 'Mridangam', 'Violin', 'Flute', 'Drums', 'Piano', 'Tabla'];
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

  // Forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInstitution, setEditingInstitution] = useState<Institution | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [instForm, setInstForm] = useState({ name: '', branch: '', email: '', adminEmail: '', adminPassword: '', contact: '', address: '' });
  const [teacherForm, setTeacherForm] = useState({ name: '', mobile: '', instruments: [] as string[], level: 'Beginner' });
  const [studentForm, setStudentForm] = useState({ name: '', mobile: '', instruments: '', category: '', grades: '', room_number: '', level: 'Beginner' });
  const [enquiryForm, setEnquiryForm] = useState({
    id: undefined,
    name: '',
    contact: '',
    age: '',
    profession: '',
    instrument: 'Vocal',
    source: 'Direct Walk-in',
    date: new Date().toISOString().split('T')[0],
    category_id: '',
    staff_id: '',
    status: 'Follow-up',
    remarks: ''
  });
  const [paymentForm, setPaymentForm] = useState({ 
    student_id: 0, 
    amount: 0, 
    fee: 100, 
    month: new Date().getMonth() + 1, 
    year: new Date().getFullYear(),
    mode: 'Cash',
    payment_methods: '',
    instalment_amount: 0,
    date: new Date().toLocaleDateString('en-CA')
  });
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [selectedTeacherForSlots, setSelectedTeacherForSlots] = useState<Teacher | null>(null);
  const [slotForm, setSlotForm] = useState({ day: 'Monday', slots: [] as string[] });
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<number>(0);
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [teacherSlots, setTeacherSlots] = useState<TeacherSlot[]>([]);

  const [fees, setFees] = useState([]);
  
  useEffect(() => {
    fetch(`${API}/api/fees`)
      .then(res => res.json())
      .then(data => setFees(data))
      .catch(err => console.error(err));
  }, []);

  // Filters
  const [teacherInstrumentFilter, setTeacherInstrumentFilter] = useState('');
  const [studentInstrumentFilter, setStudentInstrumentFilter] = useState('');
  const [studentTeacherFilter, setStudentTeacherFilter] = useState('');
  const [studentAssignmentFilter, setStudentAssignmentFilter] = useState('all'); // all, assigned, unassigned
  const [paymentGradeFilter, setPaymentGradeFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [paymentCategoryFilter, setPaymentCategoryFilter] = useState("");
  const [filteredPaymentGrades, setFilteredPaymentGrades] = useState([]);
  const [enquiryDateFilter, setEnquiryDateFilter] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('');

  // Delete Confirmation State
  const [deleteConfig, setDeleteConfig] = useState<{
    show: boolean;
    id: number | null;
    type: 'institution' | 'teacher' | 'student' | 'enquiry' | null;
    title: string;
    message: string;
  }>({
    show: false,
    id: null,
    type: null,
    title: '',
    message: ''
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('edusync_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, view, selectedInstitutionId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (user?.role === 'super_admin') {
        const resStats = await fetch(`${API}/api/stats/super`);
        const statsData = await resStats.json();
        setStats(statsData);

        const resInst = await fetch(`${API}/api/institutions`);
        const instData = await resInst.json();
        setInstitutions(instData);

        // If an institution is selected, fetch its data for the "view"
        if (selectedInstitutionId) {
          const instId = selectedInstitutionId;
          if (view === 'dashboard') {
            const res = await fetch(`${API}/api/stats/inst/${instId}`);
            setStats(await res.json());
            
            const today = new Date().toLocaleDateString('en-CA');
            const resAtt = await fetch(`${API}/api/attendance?institution_id=${instId}&date=${today}`);
            setAttendance(await resAtt.json());

            // Fetch today's enquiries for dashboard
          
            const resEnq = await fetch(`${API}/api/enquiries?institution_id=${instId}`);
            const allEnq = await resEnq.json();

            const todayEnquiries = allEnq.filter((e: any) => new Date(e.date).toLocaleDateString("en-CA") === today)

            setEnquiries(todayEnquiries);
            
          } else if (view === 'teachers') {
            const res = await fetch(`${API}/api/teachers?institution_id=${instId}`);
            setTeachers(await res.json());
          } else if (view === 'students') {
            const res = await fetch(`${API}/api/students?institution_id=${instId}`);
            setStudents(await res.json());
          } else if (view === 'attendance') {
            const res = await fetch(`${API}/api/attendance?institution_id=${instId}&date=${attendanceDate}`);
            setAttendance(await res.json());
          } else if (view === 'payments') {
            const res = await fetch(`${API}/api/payments?institution_id=${instId}&month=${paymentMonth}&year=${paymentYear}`);
            setPayments(await res.json());
          } else if (view === 'enquiries') {
            const res = await fetch(`${API}/api/enquiries?institution_id=${instId}`);
            setEnquiries(await res.json());
          }
        }
      } else if (user?.role === 'inst_admin') {
        const instId = user.institution_id;
        if (view === 'dashboard') {
          const res = await fetch(`${API}/api/stats/inst/${instId}`);
          setStats(await res.json());
          // Also fetch today's classes for dashboard
          const today = new Date().toLocaleDateString('en-CA');
          const resAtt = await fetch(`${API}/api/attendance?institution_id=${instId}&date=${today}`);
          setAttendance(await resAtt.json());

         
          const resEnq = await fetch(`${API}/api/enquiries?institution_id=${instId}`);
          const allEnq = await resEnq.json();


          const todayEnquiries = allEnq.filter((e: any) => new Date(e.date).toLocaleDateString("en-CA") === today)

          setEnquiries(todayEnquiries);
          
        } else if (view === 'teachers') {
          const res = await fetch(`${API}/api/teachers?institution_id=${instId}`);
          setTeachers(await res.json());
        } else if (view === 'students') {
          const [studentsRes, teachersRes] = await Promise.all([
            fetch(`${API}/api/students?institution_id=${instId}`),
            fetch(`${API}/api/teachers?institution_id=${instId}`)
          ]);

          setStudents(await studentsRes.json());
          setTeachers(await teachersRes.json()); 
        } else if (view === 'attendance') {
          const res = await fetch(`${API}/api/attendance?institution_id=${instId}&date=${attendanceDate}`);
          setAttendance(await res.json());
        } else if (view === 'payments') {
          const res = await fetch(`${API}/api/payments?institution_id=${instId}&month=${paymentMonth}&year=${paymentYear}`);
          setPayments(await res.json());
        } else if (view === 'enquiries') {
          const [enqRes, staffRes] = await Promise.all([
            fetch(`${API}/api/enquiries?institution_id=${instId}`),
            fetch(`${API}/api/staffs?institution_id=${instId}`)
          ]);

          const enqData = await enqRes.json();
          const staffData = await staffRes.json();

          setEnquiries(enqData);
          setStaffs(staffData);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   if (user && (view === 'attendance' || view === 'payments')) {
  //     fetchData();
  //   }
  // }, [attendanceDate, paymentMonth, paymentYear]);
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, view, selectedInstitutionId, attendanceDate, paymentMonth, paymentYear]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch(`${API}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      if (res.ok) {
        const userData = await res.json();

        const sessionExpiry = Date.now() + (60 * 60 * 1000); // 1 hour

        setUser(userData);

        localStorage.setItem('edusync_user', JSON.stringify(userData));
        localStorage.setItem('edusync_session_expiry', sessionExpiry.toString());

      } else {
        setError('Invalid email or password');
      }

    } catch (err) {
      setError('Connection error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("edusync_user");
    localStorage.removeItem("edusync_session_expiry");
    setUser(null);
  };

  const handleAddInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingInstitution ? `${API}/api/institutions/${editingInstitution.id}` : `${API}/api/institutions`;
      const method = editingInstitution ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instForm)
      });
      if (res.ok) {
        setShowAddModal(false);
        setEditingInstitution(null);
        setInstForm({ name: '', branch: '', email: '', adminEmail: '', adminPassword: '', contact: '', address: '' });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteInstitution = (id: number) => {
    setDeleteConfig({
      show: true,
      id,
      type: 'institution',
      title: 'Delete Institution',
      message: 'Are you sure you want to delete this institution? This will delete all associated data including teachers, students, and records.'
    });
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const instId = user?.role === 'super_admin' ? selectedInstitutionId : user?.institution_id;
      const url = editingTeacher ? `${API}/api/teachers/${editingTeacher.id}` : '${API}/api/teachers';
      const method = editingTeacher ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...teacherForm, institution_id: instId })
      });
      if (res.ok) {
        setShowTeacherModal(false);
        setEditingTeacher(null);
        setTeacherForm({ name: '', mobile: '', instruments: [], level: 'Beginner' });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteTeacher = (id: number) => {
    setDeleteConfig({
      show: true,
      id,
      type: 'teacher',
      title: 'Delete Teacher',
      message: 'Are you sure you want to delete this teacher? Any students assigned to this teacher will become unassigned.'
    });
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const instId = user?.role === 'super_admin' ? selectedInstitutionId : user?.institution_id;
      const url = editingStudent ? `${API}/api/students/${editingStudent.id}` : `${API}/api/students`;
      const method = editingStudent ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...studentForm, institution_id: instId })
      });
      if (res.ok) {
        setShowStudentModal(false);
        setEditingStudent(null);
        setStudentForm({ name: '', mobile: '', instruments: '', category: '', grades: '', room_number: '', level: 'Beginner', is_active: 1 });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteStudent = (id: number) => {
    setDeleteConfig({
      show: true,
      id,
      type: 'student',
      title: 'Delete Student',
      message: 'Are you sure you want to delete this student? This will remove all their attendance and payment records.'
    });
  };

  const handleAddEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const instId = user?.role === 'super_admin' ? selectedInstitutionId : user?.institution_id;
      const url = enquiryForm.id ? `${API}/api/enquiries/${enquiryForm.id}` : `${API}/api/enquiries`;
    
      // const method = enquiryForm.id ? 'PATCH' : 'POST';
      const method = enquiryForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        
        // body: JSON.stringify({ ...enquiryForm, institution_id: instId })
        body: JSON.stringify({
        ...enquiryForm,
        institution_id: instId,
        age: enquiryForm.age ? Number(enquiryForm.age) : null,
        category_id: enquiryForm.category_id || null,
        staff_id: enquiryForm.staff_id || null
      })
      });
      console.log("API DATA:", enquiryForm);
      if (res.ok) {
        setShowEnquiryModal(false);
        setEnquiryForm({
          id: undefined,
          name: '',
          contact: '',
          age: '',
          profession: '',
          instrument: 'Vocal',
          source: 'Direct Walk-in',
          date: new Date().toISOString().split('T')[0],
          category_id: '',
          staff_id: '',
          status: 'Follow-up',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteEnquiry = (id: number) => {
    setDeleteConfig({
      show: true,
      id,
      type: 'enquiry',
      title: 'Delete Enquiry',
      message: 'Are you sure you want to delete this enquiry?'
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfig.id || !deleteConfig.type) return;
    
    try {
      let url = '';
      if (deleteConfig.type === 'institution') url = `${API}/api/institutions/${deleteConfig.id}`;
      else if (deleteConfig.type === 'teacher') url = `${API}/api/teachers/${deleteConfig.id}`;
      else if (deleteConfig.type === 'student') url = `${API}/api/students/${deleteConfig.id}`;
      else if (deleteConfig.type === 'enquiry') url = `${API}/api/enquiries/${deleteConfig.id}`;

      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        setDeleteConfig({ ...deleteConfig, show: false });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttendance = async () => {
    try {
      const res = await fetch(
        `${API}/api/attendance?date=${attendanceDate}&institution_id=${selectedInstitutionId}`
      );

      const data = await res.json();

      setAttendance(data);
      fetchAttendance();
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  };

  // const handleMarkAttendance = async (student_course_id, slot_id, status) => {
  //   try {
  //     await fetch(`${API}/api/attendance`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json"
  //       },
  //       body: JSON.stringify({
  //         student_course_id,
  //         slot_id,
  //         date: attendanceDate,
  //         status
  //       })
  //     });

  //     setAttendance(prev =>
  //       prev.map(a =>
  //         a.student_course_id === student_course_id && a.slot_id === slot_id
  //           ? { ...a, status }
  //           : a
  //       )
  //     );
  //     // refresh data
  //     await fetchAttendance();
  //     } catch (err) {
  //     console.error(err);
  //   }
  // };
  const handleMarkAttendance = async (student_course_id, slot_id, status) => {
    try {
      await fetch(`${API}/api/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          student_course_id,
          slot_id,
          date: attendanceDate,
          status
        })
      });

      setAttendance(prev =>
        prev.map(a => {
          if (
            Number(a.student_course_id) === Number(student_course_id) &&
            Number(a.slot_id) === Number(slot_id)
          ) {
            let newAttended = a.attended_classes;

            if (status === "Present") newAttended++;
            if (a.status === "Present" && status !== "Present") newAttended--;

            return {
              ...a,
              status,
              attended_classes: newAttended
            };
          }
          return a;
        })
      );

      // ❗ test without this first
      // await fetchAttendance();

    } catch (err) {
      console.error(err);
    }
  };


  const handleNextGrade = (student) => {
    setSelectedStudent(student);

    // auto set category
    setSelectedCategory(student.category_id);

    // filter grades for that category (only next grades)
    const relatedGrades = grades
      .filter(g => g.category_id === student.category_id)
      .filter(g => g.id > student.category_grade_id);

    setFilteredGrades(relatedGrades);
    setShowGradeModal(true);
  };

  // const fetchStudents = async () => {
  //   try {
  //     const res = await fetch(
  //       `${API}/api/students?institution_id=${selectedInstitutionId}`
  //     );

  //     const data = await res.json();
  //     console.log("NEW DATA:", data);
  //     setStudents([...data]);
  //     // setStudents(data);
  //   } catch (err) {
  //     console.error("Error fetching students:", err);
  //   }
  // };
  
  const fetchStudents = async () => {
    if (!selectedInstitutionId) {
      console.log("❌ Skipping fetch - no institution_id");
      return; // 🚫 STOP here
    }

    try {
      const res = await fetch(
        `${API}/api/students?institution_id=${selectedInstitutionId}`
      );

      const data = await res.json();
      console.log("NEW DATA:", data);
      // if (data.length > 0) {
      if (Array.isArray(data)) {
        setStudents([...data]); // ✅ ALWAYS use API result
      }
      // setStudents([...data]);
      // }
      // setStudents([...data]);
      // await fetchStudents();
      // await handleSaveNextGrade(); // updates DB
      // fetchStudents();
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const handleSaveNextGrade = async () => {
    if (!selectedGrade || !selectedStudent) {
      console.log("Missing data", selectedGrade, selectedStudent);
      return;
    }

    try {
      const res = await fetch(`${API}/api/student-course/upgrade`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          category_id: selectedStudent.category_id,
          category_grade_id: Number(selectedGrade) // 🔥 important
        })
      });

      const data = await res.json();
      console.log("API response:", data);

      if (res.ok) {
        setShowGradeModal(false);   // ✅ close modal
        setSelectedGrade("");       // ✅ reset
        // fetchStudents();            // ✅ refresh
      }
    } catch (err) {
      console.error("Error upgrading grade:", err);
    }
  };
  


  const handleViewChange = (newView: string) => {
    setView(newView);
    setSearchTerm('');
    setTeacherInstrumentFilter('');
    setStudentInstrumentFilter('');
    setStudentTeacherFilter('');
    setStudentAssignmentFilter('all');
    setPaymentGradeFilter('');
    setPaymentStatusFilter('');
    setEnquiryDateFilter('');
    setEnquiryStatusFilter('');
    setPaymentCategoryFilter('');
  };


  const handleCollectPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API}/api/payments`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: paymentForm.student_id,
          month: paymentForm.month,
          year: paymentForm.year,
          fee_amount: paymentForm.fee,
          paid_amount: paymentForm.amount,
          payment_date: paymentForm.date,
          mode: paymentForm.mode,
          payment_methods: paymentForm.payment_methods,
          instalment_amount: paymentForm.instalment_amount,
          category_grade_id: paymentForm.category_grade_id
        })
      });
      setShowPaymentModal(false);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssignmentError(null);
    try {
      const res = await fetch(`${API}/api/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent?.id,
          teacher_id: selectedTeacher,
          slot_id: selectedSlot,
          category_id: selectedCategory,
          category_grade_id: selectedGrade
        })
      });

      await fetchStudents();

      if (res.ok) {
        setShowAssignModal(false);
        fetchData();
      } else {
        const data = await res.json();
        setAssignmentError(data.error);
      }
    } catch (err) { 
      setAssignmentError('An unexpected error occurred');
    }
  };

  const fetchTeacherSlots = async (teacherId: number) => {
    const res = await fetch(`${API}/api/teachers/${teacherId}/slots`);
    setTeacherSlots(await res.json());
  };

  const handleAddSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherForSlots) return;
    try {
      // First, get currently saved slots for this day to avoid duplicates or handle removals
      // For simplicity in this version, we'll just add the selected ones.
      // A more robust version would sync the state.
      for (const slotRange of slotForm.slots) {
        const [start, end] = slotRange.split(' - ');
        // Check if already exists to avoid unique constraint errors if any (though we don't have one)
        const exists = teacherSlots.some(s => s.day_of_week === slotForm.day && s.start_time === start);
        if (!exists) {
          await fetch(`${API}/api/teachers/${selectedTeacherForSlots.id}/slots`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ day_of_week: slotForm.day, start_time: start, end_time: end })
          });
        }
      }
      await fetchTeacherSlots(selectedTeacherForSlots.id);
      setShowSlotModal(false);
      setSlotForm({ day: 'Monday', slots: [] });
    } catch (err) { console.error(err); }
  };

  const handleToggleActive = async (student) => {
    // 🔥 update UI instantly
    setStudents(prev =>
      prev.map(s =>
        s.id === student.id
          ? { ...s, is_active: s.is_active ? 0 : 1 }
          : s
      )
    );

    try {
      await fetch(`${API}/api/students/${student.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          is_active: student.is_active ? 0 : 1
        })
      });

    } catch (err) {
      console.error(err);

      // ❌ revert if error
      fetchStudents();
    }
  };


  const handlePromote = async (student) => {
    const nextGradeId = prompt("Enter next grade ID");

    await fetch(`${API}/api/promote-student`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_course_id: student.student_course_id,
        next_grade_id: nextGradeId
      })
    });
    await fetchStudents();
    alert("Student promoted!");
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("edusync_user");
    const expiry = localStorage.getItem("edusync_session_expiry");

    if (!storedUser || !expiry) {
      return;
    }

    if (Date.now() > Number(expiry)) {
      localStorage.removeItem("edusync_user");
      localStorage.removeItem("edusync_session_expiry");
      setUser(null);
    } else {
      setUser(JSON.parse(storedUser));
    }

  }, []);

  useEffect(() => {
    if (selectedTeacherForSlots && showSlotModal) {
      fetchTeacherSlots(selectedTeacherForSlots.id);
    }
  }, [selectedTeacherForSlots, showSlotModal]);

  useEffect(() => {
    if (teacherSlots.length > 0 && showSlotModal) {
      const daySlots = teacherSlots
        .filter(s => s.day_of_week === slotForm.day)
        .map(s => `${s.start_time} - ${s.end_time}`);
      setSlotForm(prev => ({ ...prev, slots: daySlots }));
    } else {
      setSlotForm(prev => ({ ...prev, slots: [] }));
    }
  }, [slotForm.day, teacherSlots, showSlotModal]);

  useEffect(() => {
    if (selectedInstitutionId) {
      fetchStudents();
    }
  }, [selectedInstitutionId]);

  

  const PREDEFINED_SLOTS = Array.from({ length: 24 }, (_, i) => {
    const start = i.toString().padStart(2, '0') + ':00';
    const end = ((i + 1) % 24).toString().padStart(2, '0') + ':00';
    return `${start} - ${end}`;
  });

  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-[#ac1f4e] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-100">
              <Building2 className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Musee</h1>
            <p className="text-slate-500">Institution Management Portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="Enter e-mail"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="Enter password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
            <button 
              type="submit"
              className="w-full bg-slate-900 text-white font-semibold py-3 rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              Sign In
            </button>
          </form>
          
          <div className="mt-8 text-center text-xs text-slate-400">
            {/* <p>Super Admin: admin@edusync.com / admin123</p> */}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-100 flex flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-[#ac1f4e] rounded-xl flex items-center justify-center shadow-md shadow-emerald-100">
            <Building2 className="text-white" size={20} />
          </div>
          <span className="text-xl font-bold text-slate-900">Musee</span>
        </div>

        <nav className="flex-1 space-y-2">
          {user.role === 'super_admin' && (
            <div className="mb-6 px-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Select Institution</label>
              <select 
                value={selectedInstitutionId || ''} 
                onChange={(e) => setSelectedInstitutionId(Number(e.target.value) || null)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:ring-2 focus:ring-[#ac1f4e]"
              >
                <option value="">All Institutions</option>
                {institutions.map(inst => (
                  <option key={inst.id} value={inst.id}>{inst.name}</option>
                ))}
              </select>
            </div>
          )}
          
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={view === 'dashboard'} 
            onClick={() => handleViewChange('dashboard')} 
          />
          
          {user.role === 'super_admin' && (
            <SidebarItem 
              icon={Building2} 
              label="Institutions" 
              active={view === 'institutions'} 
              onClick={() => handleViewChange('institutions')} 
            />
          )}

          <SidebarItem 
            icon={Users} 
            label="Teachers" 
            active={view === 'teachers'} 
            onClick={() => handleViewChange('teachers')} 
          />
          <SidebarItem 
            icon={GraduationCap} 
            label="Students" 
            active={view === 'students'} 
            onClick={() => handleViewChange('students')} 
          />
          <SidebarItem 
            icon={Calendar} 
            label="Attendance" 
            active={view === 'attendance'} 
            onClick={() => handleViewChange('attendance')} 
          />
          <SidebarItem 
            icon={CreditCard} 
            label="Payments" 
            active={view === 'payments'} 
            onClick={() => handleViewChange('payments')} 
          />
          <SidebarItem 
            icon={Search} 
            label="Enquiries" 
            active={view === 'enquiries'} 
            onClick={() => handleViewChange('enquiries')} 
          />
        </nav>

        <div className="pt-6 border-t border-slate-50">
          <div className="px-4 py-3 mb-4 bg-slate-50 rounded-xl">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
            <p className="text-sm font-bold text-slate-900 truncate">{user.email}</p>
            <p className="text-[10px] text-emerald-600 font-bold uppercase">{user.role.replace('_', ' ')}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 capitalize">{view}</h2>
            <p className="text-slate-500">
              {user.role === 'super_admin' && selectedInstitutionId 
                ? `Managing: ${institutions.find(i => i.id === selectedInstitutionId)?.name || 'Loading...'}`
                : 'Welcome back to your management dashboard.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none w-64 text-sm"
              />
            </div>
            <button className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'dashboard' && (
              <div className="space-y-8">
                {(user.role === 'super_admin' && !selectedInstitutionId) ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <StatCard label="Total Institutions" value={stats?.totalInstitutions || 0} icon={Building2} color="bg-blue-500" />
                      <StatCard label="Total Students" value={stats?.totalStudents || 0} icon={GraduationCap} color="bg-[#ac1f4e]" />
                      <StatCard label="Active Institutions" value={stats?.activeInstitutions || 0} icon={CheckCircle2} color="bg-indigo-500" />
                      <StatCard label="Inactive Institutions" value={stats?.inactiveInstitutions || 0} icon={XCircle} color="bg-slate-400" />
                    </div>
                    
                    <Card title="Institution Financial Health" subtitle="Pending payments across all branches.">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                              <th className="pb-4">Institution</th>
                              <th className="pb-4 text-right">Pending Payments</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {stats?.institutionStats?.map((inst: any) => (
                              <tr key={inst.id} className="hover:bg-slate-50/50 transition-all">
                                <td className="py-4 font-semibold text-slate-900">{inst.name}</td>
                                <td className="py-4 text-right font-bold text-red-500">₹{inst.pending_payments || 0}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Card>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <StatCard label="Total Students" value={stats?.totalStudents || 0} icon={GraduationCap} color="bg-blue-500" />
                      <StatCard label="Active Students" value={stats?.activeStudents || 0} icon={UserCheck} color="bg-[#ac1f4e]" />
                      <StatCard label="Total Teachers" value={stats?.totalTeachers || 0} icon={Users} color="bg-indigo-500" />
                      <StatCard label="Pending Payments" value={`₹${stats?.pendingPayments || 0}`} icon={CreditCard} color="bg-amber-500" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <Card title="Today's Enquiries" subtitle="Latest enquiries received today.">
                        <div className="space-y-4">
                          {enquiries.length === 0 ? (
                            <div className="py-10 text-center text-slate-400">
                              <Search className="mx-auto mb-2 opacity-20" size={32} />
                              <p className="text-sm">No enquiries received today.</p>
                            </div>
                          ) : (
                            enquiries.map(enq => (
                              <div key={enq.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer group" onClick={() => setView('enquiries')}>
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-all">
                                  <Users size={18} />
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-semibold text-slate-900">{enq.name}</p>
                                  <p className="text-xs text-slate-500">{enq.instrument} • {enq.contact}</p>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${
                                  enq.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-600' : 
                                  enq.status === 'Declined' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                                }`}>
                                  {enq.status}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </Card>
                      
                      <Card title="Upcoming Classes" subtitle="Today's scheduled sessions.">
                        <div className="space-y-4">
                          {attendance.length === 0 ? (
                            <div className="py-10 text-center text-slate-400">
                              <AlertCircle className="mx-auto mb-2" size={32} />
                              <p className="text-sm font-medium">No classes assigned today.</p>
                            </div>
                          ) : (
                            attendance.map((record: any) => (
                              <div key={`${record.student_id}-${record.slot_id}`} className="flex items-center gap-4 p-3 rounded-xl border border-slate-50">
                                <div className="text-center min-w-[60px]">
                                  <p className="text-xs font-bold text-emerald-600 uppercase">{record.start_time}</p>
                                </div>
                                <div className="flex-1 border-l-2 border-emerald-500 pl-4">
                                  <p className="text-sm font-bold text-slate-900">{record.student_name}</p>
                                  <p className="text-xs text-slate-500">{record.start_time} - {record.end_time}</p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </Card>
                    </div>
                  </>
                )}
              </div>
            )}

            {view === 'institutions' && user.role === 'super_admin' && (
              <Card 
                title="All Institutions" 
                subtitle="Manage and monitor all registered institutions."
                action={
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 bg-[#ac1f4e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#ac1f4e] transition-all shadow-md shadow-emerald-100"
                  >
                    <Plus size={18} />
                    Add Institution
                  </button>
                }
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                        <th className="pb-4">Institution</th>
                        <th className="pb-4">Branch</th>
                        <th className="pb-4">Contact</th>
                        <th className="pb-4">Status</th>
                        <th className="pb-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {institutions.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())).map(inst => (
                        <tr key={inst.id} className="group hover:bg-slate-50/50 transition-all">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                                <Building2 size={16} />
                              </div>
                              <span className="font-semibold text-slate-900">{inst.name}</span>
                            </div>
                          </td>
                          <td className="py-4 text-sm text-slate-600">{inst.branch}</td>
                          <td className="py-4 text-sm text-slate-600">{inst.email}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                              inst.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                            }`}>
                              {inst.status}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => {
                                  setSelectedInstitutionId(inst.id);
                                  setView('dashboard');
                                }}
                                className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-lg hover:bg-[#ac1f4e] hover:text-white transition-all"
                              >
                                Manage
                              </button>
                              <button 
                                onClick={() => {
                                  setEditingInstitution(inst);
                                  setInstForm({
                                    name: inst.name,
                                    branch: inst.branch || '',
                                    email: inst.email || '',
                                    adminEmail: '',
                                    adminPassword: '',
                                    contact: inst.contact || '',
                                    address: inst.address || ''
                                  });
                                  setShowAddModal(true);
                                }}
                                className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteInstitution(inst.id)}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {view === 'teachers' && (
              <Card 
                title="Teachers" 
                subtitle="Manage your teaching staff and their instruments."
                action={
                  <div className="flex items-center gap-3">
                    <select 
                      value={teacherInstrumentFilter}
                      onChange={(e) => setTeacherInstrumentFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#ac1f4e] text-sm font-bold outline-none focus:ring-2 focus:ring-[#ac1f4e]"
                    >
                      <option value="">All Instruments</option>
                      {INSTRUMENTS.map(inst => <option key={inst} value={inst}>{inst}</option>)}
                    </select>
                    <button 
                      onClick={() => setShowTeacherModal(true)}
                      className="flex items-center gap-2 bg-[#ac1f4e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#ac1f4e] transition-all"
                    >
                      <Plus size={18} />
                      Add Teacher
                    </button>
                  </div>
                }
              >
                {user.role === 'super_admin' && !selectedInstitutionId ? (
                  <div className="py-20 text-center text-slate-400">
                    <Building2 className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="text-lg font-medium">Please select an institution from the sidebar to view teachers.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {teachers
                      .filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
                      .filter(t => {
                        if (!teacherInstrumentFilter) return true;
                        const insts = JSON.parse(t.instruments as any || '[]');
                        return insts.includes(teacherInstrumentFilter);
                      })
                      .map(teacher => (
                      <div key={teacher.id} className="p-5 rounded-2xl border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all group">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-[#ac1f4e] group-hover:text-white transition-all">
                            <Users size={24} />
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setEditingTeacher(teacher);
                                setTeacherForm({
                                  name: teacher.name,
                                  mobile: teacher.mobile || '',
                                  instruments: JSON.parse(teacher.instruments as any || '[]'),
                                  level: teacher.level || 'Beginner'
                                });
                                setShowTeacherModal(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                            >
                              <Edit2 size={14} />
                            </button>
                            {(user?.role === 'inst_admin' || user?.role === 'super_admin') && (
                              <button 
                                onClick={() => handleDeleteTeacher(teacher.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                        <h4 className="font-bold text-slate-900 mb-1">{teacher.name}</h4>
                        <p className="text-xs text-slate-500 mb-2">{teacher.mobile}</p>
                       
                        <div className="mb-4 flex gap-4 items-center">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Level: </span>
                            <span className="text-[10px] font-bold text-emerald-600">{teacher.level}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Available Slots: </span>
                            <span className="text-[12px] font-bold text-emerald-500 ml-1">
                              {teacher.available_slots ?? 0}
                            </span>
                            <span className="text-[10px] text-slate-400 ml-1">
                              / {teacher.total_slots ?? 0}
                            </span>
                          </div>
                        </div>
                        {/* <div className="mb-2">
                          
                        </div> */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {JSON.parse(teacher.instruments as any || '[]').map((inst: string) => (
                            <span key={inst} className="px-2 py-1 bg-slate-50 text-slate-600 text-[10px] font-semibold rounded-md flex items-center gap-1">
                              <Music size={10} />
                              {inst}
                            </span>
                          ))}
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedTeacherForSlots(teacher);
                            setShowSlotModal(true);
                          }}
                          className="w-full py-2 border border-slate-100 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                        >
                          <Clock size={14} />
                          Manage Slots
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {view === 'students' && (
              <Card 
                title="Students" 
                subtitle="Track student progress, grades and assignments."
                action={
                  <div className="flex items-center gap-3">
                    <select 
                      value={studentInstrumentFilter}
                      onChange={(e) => setStudentInstrumentFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-[#ac1f4e]"
                    >
                      <option value="">All Instruments</option>
                      {INSTRUMENTS.map(inst => <option key={inst} value={inst}>{inst}</option>)}
                    </select>
                    <select 
                      value={studentTeacherFilter}
                      onChange={(e) => setStudentTeacherFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-[#ac1f4e]"
                    >
                      <option value="">All Teachers</option>
                      {teachers
                        .filter(t => {
                          if (!studentInstrumentFilter) return true;
                          try {
                            const teacherInstruments = typeof t.instruments === 'string' 
                              ? JSON.parse(t.instruments) 
                              : t.instruments;
                            return Array.isArray(teacherInstruments) && teacherInstruments.includes(studentInstrumentFilter);
                          } catch (e) {
                            return false;
                          }
                        })
                        .map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <select 
                      value={studentAssignmentFilter}
                      onChange={(e) => setStudentAssignmentFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="all">All Status</option>
                      <option value="assigned">Assigned</option>
                      <option value="unassigned">Unassigned</option>
                    </select>
                    <button 
                      onClick={() => setShowStudentModal(true)}
                      className="flex items-center gap-2 bg-[#ac1f4e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#ac1f4e] transition-all"
                    >
                      <Plus size={18} />
                      Add Student
                    </button>
                  </div>
                }
              >
                {user.role === 'super_admin' && !selectedInstitutionId ? (
                  <div className="py-20 text-center text-slate-400">
                    <Building2 className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="text-lg font-medium">Please select an institution from the sidebar to view students.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                          <th className="pb-4">Student</th>
                          <th className="pb-4">Contact</th>
                          <th className="pb-4">Category</th>
                          <th className="pb-4">Grades</th>
                          <th className="pb-4">Level</th>
                          <th className="pb-4">Room</th>
                          <th className="pb-4">Teacher</th>
                          <th className="pb-4">Slot</th>
                          <th className="pb-4">Progress</th>
                          <th className="pb-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {students
                          .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
                          .filter(s => !studentInstrumentFilter || s.instruments === studentInstrumentFilter)
                          .filter(s => !studentTeacherFilter || s.teacher_id === Number(studentTeacherFilter))
                          .filter(s => {
                            if (studentAssignmentFilter === 'assigned') return !!s.teacher_id;
                            if (studentAssignmentFilter === 'unassigned') return !s.teacher_id;
                            return true;
                          })
                          .map(student => (
                          <tr key={student.id} className="hover:bg-slate-50/50 transition-all">
                          
                          {/* <tr className={`${!student.is_active ? "opacity-10" : ""}`}> */}
                            <td className="py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xs">
                                  {student.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-900">{student.name}</p>
                                  <p className="text-[10px] text-slate-400">{student.instruments}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4">
                              <span className="py-4 text-sm text-slate-600">
                                {student.mobile || "N/A"}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[12px] font-bold rounded-md">
                                {student.category_name || "N/A"}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md uppercase">
                                {student.grade || "N/A"}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-md uppercase">
                                {student.level}
                              </span>
                            </td>
                            <td className="py-4 text-sm text-slate-600">{student.room_number || '-'}</td>
                            <td className="py-4 text-sm text-slate-600">{student.teacher_name || 'Unassigned'}</td>
                            {/* <td className="py-4 text-sm text-slate-600">
                              {student.day_of_week ? `${student.day_of_week} ${student.start_time}` : '-'}
                            </td> */}
                            <td className="py-4 text-sm text-slate-600">
                              {student.day_of_week 
                                ? `${student.day_of_week.slice(0,3)} - ${student.start_time}` 
                                : '-'}
                            </td>

                            <td className="py-2">
                              <div className="flex flex-col gap-1">
                                
                                {/* Progress Text */}
                                <span className="text-xs font-semibold text-slate-700">
                                  {student.progress || "0/0"}
                                </span>

                                {/* Progress Bar */}
                                <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${
                                      student.progress_status === "Completed"
                                        ? "bg-emerald-500"
                                        : "bg-blue-500"
                                    }`}
                                    style={{
                                      width: `${
                                        student.total_classes
                                          ? (student.attended_classes / student.total_classes) * 100
                                          : 0
                                      }%`
                                    }}
                                  />
                                </div>

                                {/* Status */}
                                <span
                                  className={`text-[10px] font-bold ${
                                    student.progress_status === "Completed"
                                      ? "text-emerald-600"
                                      : "text-blue-600"
                                  }`}
                                >
                                  {student.progress_status || "In Progress"}
                                </span>

                              </div>
                              {student.progress_status === "Completed" && (
                                <button
                                  onClick={() => handleNextGrade(student)}
                                  className="text-[12px] text-red-600 font-bold mt-1 hover:underline"
                                >
                                  Next Grade →
                                </button>
                              )}
                            </td>
                            
                            {showGradeModal && (
                              <div className="fixed inset-0 bg-black/10 flex items-center justify-center z-50">
                                <div className="bg-white p-6 rounded-xl w-80">
                                  <h2 className="text-sm font-bold mb-3">Select Next Grade</h2>

                                  <select
                                    value={selectedGrade}
                                    onChange={(e) => setSelectedGrade(e.target.value)}
                                    className="w-full border p-2 rounded mb-4"
                                  >
                                    <option value="">Select Grade</option>

                                    {filteredGrades.map(g => (
                                      <option key={g.id} value={g.id}>
                                        {g.grade}
                                      </option>
                                    ))}
                                  </select>

                                  <div className="flex justify-end gap-2">
                                    <button onClick={() => setShowGradeModal(false)}>
                                      Cancel
                                    </button>

                                    <button
                                      onClick={handleSaveNextGrade}
                                      className="bg-indigo-600 text-white px-3 py-1 rounded"
                                    >
                                      Save
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            <td className="py-4 text-right">
                              <div className="flex items-center justify-end gap-3">
                                {student.is_active ? (
                                  <button 
                                    onClick={() => {
                                      setSelectedStudent(student);
                                      setShowAssignModal(true);
                                    }}
                                    className="text-emerald-500 hover:text-emerald-700 font-bold text-xs"
                                  >
                                    Assign
                                  </button>
                                ) : (
                                  <span className="px-2 py-1 text-[10px] font-bold bg-slate-100 text-slate-400 rounded-md">
                                    Inactive
                                  </span>
                                )}
                                <button 
                                  onClick={() => {
                                    setEditingStudent(student);

                                    setStudentForm({
                                      name: student.name,
                                      mobile: student.mobile || '',
                                      instruments: student.instruments || '',
                                      category_id: student.category_id || '',
                                      category_grade_id: student.category_grade_id || '',
                                      room_number: student.room_number || '',
                                      level: student.level || 'Beginner',
                                      is_active: 1
                                    });

                                    setShowStudentModal(true);
                                  }}

                                  className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                                >
                                  <Edit2 size={14} />
                                </button>
                        
                                <button
                                  onClick={() => handleToggleActive(student)}
                                  title={student.is_active ? "Deactivate Student" : "Activate Student"}
                                  className={`p-1.5 rounded-lg transition-all ${
                                    student.is_active
                                      ? "text-green-500 hover:bg-green-50"
                                      : "text-slate-400 hover:text-yellow-500 hover:bg-yellow-50"
                                  }`}
                                >
                                  <Power size={14} />
                                </button>

                                <button 
                                    onClick={() => handleDeleteStudent(student.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                  >
                                    <Trash2 size={14} />
                                </button>
                               
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}

            {view === 'attendance' && (
              <Card 
                title="Attendance Calendar" 
                subtitle={`Marking attendance for ${new Date(attendanceDate).toLocaleDateString()}`}
                action={
                  <input 
                    type="date" 
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                }
              >
                {user.role === 'super_admin' && !selectedInstitutionId ? (
                  <div className="py-20 text-center text-slate-400">
                    <Building2 className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="text-lg font-medium">Please select an institution from the sidebar to view attendance.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl">
                      <Calendar className="text-emerald-500" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">
                          {new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(attendanceDate))} Schedule
                        </p>
                        <p className="text-xs text-slate-500">Only students assigned to this day are shown.</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {attendance.length === 0 && (
                        <div className="col-span-full py-10 text-center text-slate-400">
                          <AlertCircle className="mx-auto mb-2" size={32} />
                          <p>No classes scheduled for this day.</p>
                        </div>
                      )}
                      {attendance.filter(a => a.student_name.toLowerCase().includes(searchTerm.toLowerCase())).map(record => (
                        // <div key={record.student_id} className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <div key={`${record.student_course_id}-${record.slot_id}`} className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900">{record.student_name}</p>
                            <p className="text-[10px] text-slate-400">
                              {record.attended_classes}/{record.total_classes}
                            </p>
                            <p className="text-xs text-slate-500">{record.start_time} - {record.end_time}</p>
                            {record.status && (
                              <span className={`text-[10px] font-bold uppercase ${
                                record.status === 'Present' ? 'text-emerald-600' : record.status === 'Absent' ? 'text-red-600' : 'text-amber-600'
                              }`}>
                                {record.status}
                              </span>
                            )}
                          </div>
                      
                          {record.progress_status === "Completed" ? (
                            <span className="text-xs text-green-600 font-bold">
                              Course Completed
                            </span>
                          ) : (
                            <div className="flex gap-2">
                              <p className="text-[10px] text-slate-400">
                                {record.attended_classes}/{record.total_classes}
                              </p>
                              <button 
                                onClick={() => handleMarkAttendance(record.student_course_id, record.slot_id, 'Present')}
                                className={`p-2 rounded-lg transition-all ${
                                  record.status === 'Present'
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                                }`}
                              >
                                <CheckCircle2 size={18} />
                              </button>

                              <button 
                                onClick={() => handleMarkAttendance(record.student_course_id, record.slot_id, 'Absent')}
                                className={`p-2 rounded-lg transition-all ${
                                  record.status === 'Absent'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-red-50 text-red-600 hover:bg-red-500 hover:text-white'
                                }`}
                              >
                                <XCircle size={18} />
                              </button>

                              <button 
                                onClick={() => handleMarkAttendance(record.student_course_id, record.slot_id, 'Compensate')}
                                className={`p-2 rounded-lg transition-all ${
                                  record.status === 'Compensate'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white'
                                }`}
                              >
                                <Clock size={18} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}

            {view === 'payments' && (
              <Card 
                title="Fee Management" 
                subtitle="Track payments and pending dues for all students."
                action={
                  <div className="flex flex-wrap gap-2">
                  
                    <select
                      value={paymentCategoryFilter}
                      onChange={(e) => {
                        const categoryId = e.target.value ? Number(e.target.value) : "";

                        setPaymentCategoryFilter(categoryId);
                        setPaymentGradeFilter("");

                        const relatedGrades = grades.filter(
                          (g) => g.category_id === categoryId
                        );

                        setFilteredPaymentGrades(categoryId ? relatedGrades : grades);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">All Categories</option>

                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.category_name}
                        </option>
                      ))}
                    </select>


                    <select 
                      value={paymentStatusFilter}
                      onChange={(e) => setPaymentStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">All Status</option>
                      <option value="Paid">Paid</option>
                      <option value="Partially Paid">Partially Paid</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                    {/* <select 
                      value={paymentMonth}
                      onChange={(e) => setPaymentMonth(Number(e.target.value))}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                      ))}
                    </select> */}
                    <select 
                      value={paymentYear}
                      onChange={(e) => setPaymentYear(Number(e.target.value))}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none"
                    >
                      {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                }
              >
                {user.role === 'super_admin' && !selectedInstitutionId ? (
                  <div className="py-20 text-center text-slate-400">
                    <Building2 className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="text-lg font-medium">Please select an institution from the sidebar to view payments.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                          <th className="pb-4">Student</th>
                          <th className="pb-4">Category</th>
                          <th className="pb-4">Grade</th>
                          <th className="pb-4">Fee Amount</th>
                          <th className="pb-4">Due Amount</th>
                          <th className="pb-4">Instalment Amount</th>
                          <th className="pb-4">Status</th>
                          <th className="pb-4">Date</th>
                          <th className="pb-4">Payment Mode</th>
                          <th className="pb-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {payments
                          .filter(p => p.student_name.toLowerCase().includes(searchTerm.toLowerCase()))
                          .filter(p => !paymentGradeFilter || p.grade === paymentGradeFilter)
                          // .filter(p => !paymentGradeFilter || p.category_grade_id === paymentGradeFilter)
                          .filter(p => !paymentStatusFilter || (p.status || 'Unpaid') === paymentStatusFilter)
                          .map(p => (
                            <tr key={p.student_id} className="hover:bg-slate-50/50 transition-all">
                            <td className="py-4">
                              <p className="font-semibold text-slate-900">{p.student_name}</p>
                            </td>
                           
                            <td className="py-4">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">
                                  {p.category_name || "N/A"}
                                </span>
                              </div>
                            </td>
                            <td className="py-4">
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md uppercase w-fit">
                                {p.grade || "N/A"}
                              </span>
                            </td>
                            <td className="py-4 text-sm text-slate-600">₹{Number(p.fee_amount).toFixed(2) || 0}</td>
                            <td className="py-4 text-sm text-slate-600">₹{Number(p.paid_amount).toFixed(2) || 0}</td>
                            {/* <td className="py-4 text-sm text-slate-600">
                              ₹{(p.paid_amount || 0) - (p.instalment_amount || 0)}
                            </td> */}
                            <td className="py-4 text-sm text-slate-600">₹{Number(p.instalment_amount).toFixed(2) || 0}</td>
                            <td className="py-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                                p.status === 'Paid' ? 'bg-emerald-100 text-emerald-600' : 
                                p.status === 'Partially Paid' ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                              }`}>
                                {p.status || 'Unpaid'}
                              </span>
                            </td>
                            {/* <td className="py-4 text-xs text-slate-500">{p.payment_date || '-'}</td> */}
                            <td className="py-4 text-xs text-slate-500">
                              {p.payment_date
                                ? new Date(p.payment_date).toLocaleDateString('en-GB')
                                : '-'}
                            </td>
                            <td className="py-4 text-xs text-slate-500">{p.mode || '-'}</td>
                            <td className="py-4 text-right">
                             
                              <button 
                                onClick={() => {
                                  setSelectedStudent({
                                    id: p.student_id,
                                    name: p.student_name
                                  });

                                  setPaymentForm({
                                    student_id: p.student_id,

                                    fee: Number(p.fee_amount || 0),
                                    amount: Number(p.paid_amount || 0),

                                    instalment_amount: Number(p.instalment_amount || 0),
                                    payment_methods: null,

                                    month: paymentMonth,
                                    year: paymentYear,
                                    mode: 'Cash',
                                    date: new Date().toLocaleDateString('en-CA'),
                                    status: p.status,
                                    saved_payment_method: p.payment_methods ?? null,
                                    category_name: p.category_name,
                                    duration: p.duration,
                                    category_grade_id: p.category_grade_id
                                  });

                                  setShowPaymentModal(true);
                                }}

                                disabled={p.status === "Paid"}

                                className={`font-bold text-xs ${
                                  p.status === "Paid"
                                    ? "text-gray-400 cursor-not-allowed"
                                    : "text-emerald-500 hover:text-emerald-700"
                                }`}
                              >
                                {p.status === "Paid" ? "Paid" : "Collect Fee"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}

            {view === 'enquiries' && (
              <Card 
                title="Enquiries" 
                subtitle="Manage and track new student enquiries."
                action={
                  <div className="flex items-center gap-3">
                    <input 
                      type="date" 
                      value={enquiryDateFilter}
                      onChange={(e) => setEnquiryDateFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <select 
                      value={enquiryStatusFilter}
                      onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">All Status</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Declined">Declined</option>
                    </select>
                    <button 
                      onClick={() => {
                        setEnquiryForm({ id: undefined, name: '', contact: '', instrument: 'Vocal', date: new Date().toISOString().split('T')[0], status: 'Follow-up', remarks: '' });
                        setShowEnquiryModal(true);
                      }}
                      className="flex items-center gap-2 bg-[#ac1f4e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#ac1f4e] transition-all"
                    >
                      <Plus size={18} />
                      Add Enquiry
                    </button>
                  </div>
                }
              >
                {user.role === 'super_admin' && !selectedInstitutionId ? (
                  <div className="py-20 text-center text-slate-400">
                    <Building2 className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="text-lg font-medium">Please select an institution from the sidebar to view enquiries.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                          <th className="pb-4">Name</th>
                          <th className="pb-4">Contact</th>
                          <th className="pb-4">Instrument</th>
                          <th className="pb-4">Date</th>
                          <th className="pb-4">Status</th>
                          <th className="pb-4">Remarks</th>
                          <th className="pb-4">Age</th>
                          <th className="pb-4">Profession</th>
                          <th className="pb-4">Category</th>
                          <th className="pb-4">Staff</th>
                          <th className="pb-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {enquiries
                          .filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
                          .filter(e =>
                            !enquiryDateFilter ||
                            e.date?.split("T")[0] === enquiryDateFilter
                          )
                          .filter(e => !enquiryStatusFilter || e.status === enquiryStatusFilter)
                          .map(enq => (
                          <tr key={enq.id} className="hover:bg-slate-50/50 transition-all">
                            <td className="py-4 font-semibold text-slate-900">{enq.name}</td>
                            <td className="py-4 text-sm text-slate-600">{enq.contact}</td>
                            <td className="py-4 text-sm text-slate-600">{enq.instrument}</td>
                            {/* <td className="py-4 text-sm text-slate-600">{enq.date}</td> */}
                            <td className="py-4 text-sm text-slate-600">
                              {/* {new Date(enq.date).toLocaleDateString()} */}
                              {new Date(enq.date).toLocaleDateString('en-GB')}
                            </td>
                            
                            <td className="py-4">
                              <span
                                className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                                  enq.status === 'Confirmed'
                                    ? 'bg-emerald-100 text-emerald-600'
                                    : enq.status === 'Declined'
                                    ? 'bg-red-100 text-red-600'
                                    : 'bg-amber-100 text-amber-600'
                                }`}
                              >
                                {enq.status}
                              </span>
                            </td>
                            <td className="py-4 text-sm text-slate-600">{enq.remarks || '-'}</td>
                            <td className="py-4 text-sm text-slate-600">{enq.age || '-'}</td>

                            <td className="py-4 text-sm text-slate-600">
                              {enq.profession || '-'}
                            </td>

                            <td className="py-4 text-sm text-slate-600">
                              {enq.category_name || '-'}
                            </td>

                            <td className="py-4 text-sm text-slate-600">
                              {enq.staff_name || '-'}
                            </td>
                            <td className="py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                              
                                <button 
                                  onClick={() => {
                                    setEnquiryForm(enq as any);
                                    setShowEnquiryModal(true);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteEnquiry(enq.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Add Institution Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">{editingInstitution ? 'Edit Institution' : 'Add New Institution'}</h3>
              <button onClick={() => {
                setShowAddModal(false);
                setEditingInstitution(null);
                setInstForm({ name: '', branch: '', email: '', adminEmail: '', adminPassword: '', contact: '', address: '' });
              }} className="text-slate-400 hover:text-slate-900">
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleAddInstitution} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Institution Name</label>
                  <input required type="text" value={instForm.name} onChange={e => setInstForm({...instForm, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Branch Name</label>
                  <input type="text" value={instForm.branch} onChange={e => setInstForm({...instForm, branch: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
              {!editingInstitution && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Admin Email</label>
                    <input required type="email" value={instForm.adminEmail} onChange={e => setInstForm({...instForm, adminEmail: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Admin Password</label>
                    <input required type="password" value={instForm.adminPassword} onChange={e => setInstForm({...instForm, adminPassword: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Email</label>
                  <input type="email" value={instForm.email} onChange={e => setInstForm({...instForm, email: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Number</label>
                  <input type="text" value={instForm.contact} onChange={e => setInstForm({...instForm, contact: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all shadow-lg shadow-emerald-100"
              >
                {editingInstitution ? 'Update Institution' : 'Create Institution'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Teacher Modal */}
      {showTeacherModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button onClick={() => {
                setShowTeacherModal(false);
                setEditingTeacher(null);
                setTeacherForm({ name: '', mobile: '', instruments: [], level: 'Beginner' });
              }} className="text-slate-400 hover:text-slate-900"><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleAddTeacher} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Teacher Name</label>
                <input required type="text" value={teacherForm.name} onChange={e => setTeacherForm({...teacherForm, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile Number</label>
                <input type="text" value={teacherForm.mobile} onChange={e => setTeacherForm({...teacherForm, mobile: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Level</label>
                <select 
                  value={teacherForm.level} 
                  onChange={e => setTeacherForm({...teacherForm, level: e.target.value as any})} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Instruments (Multi-select)</label>
                <div className="flex flex-wrap gap-2">
                  {INSTRUMENTS.map(inst => (
                    <button
                      key={inst}
                      type="button"
                      onClick={() => {
                        if (teacherForm.instruments.includes(inst)) {
                          setTeacherForm({...teacherForm, instruments: teacherForm.instruments.filter(i => i !== inst)});
                        } else {
                          setTeacherForm({...teacherForm, instruments: [...teacherForm.instruments, inst]});
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                        teacherForm.instruments.includes(inst) ? 'bg-[#ac1f4e] text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all">
                {editingTeacher ? 'Update Teacher' : 'Add Teacher'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Student Modal */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              {/* <button onClick={() => {
                setShowStudentModal(false);
                setEditingStudent(null);
                setStudentForm({ name: '', mobile: '', instruments: '', grade: 'Grade 1', room_number: '', level: 'Beginner' });
              }} className="text-slate-400 hover:text-slate-900"><XCircle size={24} /></button> */}
              <button
                onClick={() => {
                  setShowStudentModal(false);
                  setEditingStudent(null);

                  setStudentForm({
                    name: '',
                    mobile: '',
                    instruments: '',
                    category_id: '',
                    category_grade_id: '',
                    room_number: '',
                    level: 'Beginner'
                  });
                }}

                className="text-slate-400 hover:text-slate-900"
              >
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleAddStudent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Student Name</label>
                <input required type="text" value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile Number</label>
                <input required type="text" value={studentForm.mobile} onChange={e => setStudentForm({...studentForm, mobile: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
              
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Category
                  </label>

                  <select
                    required
                    value={studentForm.category_id}
                    onChange={(e) => {
                      const categoryId = Number(e.target.value);

                      setStudentForm({
                        ...studentForm,
                        category_id: categoryId,
                        category_grade_id: ""
                      });

                      const relatedGrades = grades.filter(
                        (g) => g.category_id === categoryId
                      );

                      setFilteredGrades(relatedGrades);
                    }}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select Category</option>

                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Grade
                  </label>

                  <select
                    disabled={filteredGrades.length === 0}
                    required={filteredGrades.length > 0}
                    value={studentForm.category_grade_id}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        category_grade_id: Number(e.target.value)
                      })
                    }
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {/* <option value="">Select Grade</option> */}
                    <option value="">
                      {filteredGrades.length === 0 ? "No Grades" : "Select Grade"}
                      {/* {!filteredGrades?.length ? "No Grades" : "Select Grade"} */}
                    </option>
                    
                    {filteredGrades.map((grade) => (
                      <option key={grade.id} value={grade.id}>
                        {grade.grade}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Level</label>
                  <select value={studentForm.level} onChange={e => setStudentForm({...studentForm, level: e.target.value as any})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500">
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Room Number</label>
                <input type="text" value={studentForm.room_number} onChange={e => setStudentForm({...studentForm, room_number: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. Room 101" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Instrument</label>
                <select 
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={studentForm.instruments}
                  onChange={(e) => setStudentForm({...studentForm, instruments: e.target.value})}
                >
                  <option value="">Select Instrument</option>
                  {INSTRUMENTS.map(inst => <option key={inst} value={inst}>{inst}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all">
                {editingStudent ? 'Update Student' : 'Add Student'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Enquiry Modal */}
      {showEnquiryModal && (
        // <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        //   <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col"
          >
          
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">
                  {enquiryForm.id ? 'Edit Enquiry' : 'Add New Enquiry'}
                </h3>
                <button onClick={() => {
                  setShowEnquiryModal(false);
                  setEnquiryForm({ id: undefined, name: '', contact: '', instrument: 'Vocal', date: new Date().toISOString().split('T')[0], status: 'Follow-up', remarks: '' });
                }} className="text-slate-400 hover:text-slate-900">
                  <XCircle size={24} />
                </button>
              </div>

              {/* Scrollable Form */}
              <form 
                onSubmit={handleAddEnquiry} 
                className="p-6 space-y-4 overflow-y-auto"
              >
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Person Name</label>
                <input required type="text" value={enquiryForm.name} onChange={e => setEnquiryForm({...enquiryForm, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Number</label>
                <input required type="text" value={enquiryForm.contact} onChange={e => setEnquiryForm({...enquiryForm, contact: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Age</label>
                  <input
                    required
                    type="number"
                    value={enquiryForm.age}
                    onChange={e => setEnquiryForm({...enquiryForm, age: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Profession</label>
                  <input
                    required
                    type="text"
                    value={enquiryForm.profession}
                    onChange={e => setEnquiryForm({...enquiryForm, profession: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Instrument</label>
                <select 
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={enquiryForm.instrument}
                  onChange={(e) => setEnquiryForm({...enquiryForm, instrument: e.target.value})}
                >
                  {INSTRUMENTS.map(inst => <option key={inst} value={inst}>{inst}</option>)}
                </select>
                
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Source of Enquiry</label>
                <select 
                  value={enquiryForm.source} 
                  onChange={e => setEnquiryForm({...enquiryForm, source: e.target.value as any})} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Direct Walk-in">Direct Walk-in</option>
                  <option value="Incoming Call">Incoming Call</option>
                  <option value="Reference">Reference</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date of Enquiry</label>
                <input required type="date" value={enquiryForm.date} onChange={e => setEnquiryForm({...enquiryForm, date: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                <select 
                  value={enquiryForm.category_id} 
                  onChange={e => setEnquiryForm({...enquiryForm, category_id: e.target.value as any})} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select Category</option>

                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.category_name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Staff
                </label>

                <select
                  value={enquiryForm.staff_id || ""}
                  onChange={(e) =>
                    setEnquiryForm({
                      ...enquiryForm,
                      staff_id: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select Staff</option>

                  {/* {staffs.map((staff: any) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.staff_name}
                    </option>
                  ))} */}
                  {staffs.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.staff_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                <select 
                  value={enquiryForm.status} 
                  onChange={e => setEnquiryForm({...enquiryForm, status: e.target.value as any})} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Admission Done">Admission Done</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Pipeline">Pipeline</option>
                  <option value="Walk-in Schedule">Walk-in Schedule</option>
                  <option value="Not Now">Not Now</option>
                  <option value="Future Admission">Future Admission</option>
                  <option value="Not Interested">Not Interested</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Remarks
                </label>
                <textarea
                  rows={3}
                  placeholder="Add remarks or notes..."
                  value={enquiryForm.remarks}
                  onChange={e => setEnquiryForm({...enquiryForm, remarks: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#ac1f4e] focus:ring-2 focus:ring-[#ac1f4e]"
                />
              </div>
              <button type="submit" className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all">
                {enquiryForm.id ? 'Update Enquiry' : 'Add Enquiry'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Assign Teacher & Slot</h3>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-900"><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleAssign} className="p-6 space-y-4">
              {assignmentError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle size={16} />
                  {assignmentError}
                </div>
              )}
           
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Teacher</label>
                <select 
                  required 
                  onChange={e => {
                    setSelectedTeacher(Number(e.target.value));
                    fetchTeacherSlots(Number(e.target.value));
                  }} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select Teacher</option>
                  {teachers
                    .filter(t => {
                      if (!selectedStudent) return true;
                      try {
                        const teacherInstruments = typeof t.instruments === 'string' 
                          ? JSON.parse(t.instruments) 
                          : t.instruments;
                        return Array.isArray(teacherInstruments) && teacherInstruments.includes(selectedStudent.instruments);
                      } catch (e) {
                        return false;
                      }
                    })
                    .map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Slot</label>
                <select 
                  required 
                  onChange={e => setSelectedSlot(Number(e.target.value))} 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select Slot</option>
                  {teacherSlots.length === 0 && selectedTeacher !== 0 && <option disabled>No slots available for this teacher</option>}
                  {teacherSlots.map(s => <option key={s.id} value={s.id}>{s.day_of_week} {s.start_time} - {s.end_time}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all">Confirm Assignment</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Manage Slots Modal */}
      {showSlotModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Manage Slots: {selectedTeacherForSlots?.name}</h3>
                <p className="text-xs text-slate-500">Select weekdays and assign 1-hour time slots.</p>
              </div>
              <button onClick={() => setShowSlotModal(false)} className="text-slate-400 hover:text-slate-900"><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleAddSlots} className="p-6 space-y-6 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Select Weekday</label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSlotForm({...slotForm, day})}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        slotForm.day === day ? 'bg-[#ac1f4e] text-white shadow-md shadow-[#ac1f4e]' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Available 1-Hour Slots</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PREDEFINED_SLOTS.map(slot => (
                    <label 
                      key={slot} 
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        slotForm.slots.includes(slot) ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        className="hidden"
                        checked={slotForm.slots.includes(slot)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSlotForm({...slotForm, slots: [...slotForm.slots, slot]});
                          } else {
                            setSlotForm({...slotForm, slots: slotForm.slots.filter(s => s !== slot)});
                          }
                        }}
                      />
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                        slotForm.slots.includes(slot) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'
                      }`}>
                        {slotForm.slots.includes(slot) && <CheckCircle2 size={12} className="text-white" />}
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{slot}</span>
                    </label>
                  ))}
                </div>
              </div>
            </form>
            <div className="p-6 border-t border-slate-50 bg-slate-50/50">
              <button type="submit" onClick={handleAddSlots} className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all shadow-lg shadow-emerald-100">
                Save Selected Slots
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Collect Payment</h3>
              <button onClick={() => {
                setShowPaymentModal(false);
                setSelectedStudent(null);
                setPaymentForm({ student_id: 0, amount: 0, fee: 100, month: paymentMonth, year: paymentYear });
              }} className="text-slate-400 hover:text-slate-900"><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleCollectPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Student</label>
                {paymentForm.student_id ? (
                  <div className="px-4 py-2 bg-slate-50 rounded-xl font-bold text-slate-900 border border-slate-100">
                    {payments.find(p => p.student_id === paymentForm.student_id)?.student_name || 'Selected Student'}
                  </div>
                ) : (
                  <select required 
                  // onChange={e => setPaymentForm({...paymentForm, student_id: Number(e.target.value)})} 
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    const student = students.find(s => s.id === id);

                    setPaymentForm({
                      ...paymentForm,
                      student_id: id
                    });

                    setSelectedStudent(student || null);   // ✅ IMPORTANT
                  }}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">Select Student</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
               
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Fee Amount
                  </label>
                  <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                    {paymentForm.fee}
                  </div>
                </div>

    
                {/* <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Outstanding Amount
                  </label>
                  <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                    {paymentForm.amount}
                  </div>
                </div> */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Outstanding Amount
                  </label>

                  <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                    {
                      paymentForm.status === "Unpaid"
                        ? (paymentForm.calculated_amount ?? paymentForm.amount)
                        : paymentForm.amount
                    }
                  </div>
                </div>

                {/* instalment----------------------------------------------------------- */}
                
               
                {/* <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Payment Method
                  </label>

                  {paymentForm.payment_methods && paymentForm.payment_id ? (
                    // 🔒 LOCK only if record exists
                    <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                      {fees.find(f => f.id === paymentForm.payment_methods)?.fee_types || "Selected"}
                    </div>
                  ) : (
                    <select
                      value={paymentForm.fee_id || ""}
                      onChange={(e) => {
                        const feeId = Number(e.target.value);
                        const selectedFee = fees.find(f => f.id === feeId);

                        const percentage = selectedFee?.percentage || 0;

                        const dur = categories.find(
                          c => c.category_name === paymentForm.category_name
                        );

                        const duration = dur?.duration || 1;

                        let discountedFee = paymentForm.fee;

                        if (percentage > 0) {
                          discountedFee = paymentForm.fee - (paymentForm.fee * percentage / 100);
                        }

                        let instalmentAmount = 0;

                        if (selectedFee?.fee_types === "Instalment") {
                          instalmentAmount = discountedFee / 3;
                        } 
                        else if (selectedFee?.fee_types === "Monthly") {
                          instalmentAmount = paymentForm.fee / duration;
                        }
                        else if (selectedFee?.fee_types === "Full Fee") {
                          instalmentAmount = discountedFee;
                        }

                        setPaymentForm({
                          ...paymentForm,
                          fee_id: feeId,
                          percentage,
                          instalment_amount: instalmentAmount,
                          payment_methods: feeId, // 🔥 LOCK VALUE HERE
                          calculated_amount: discountedFee
                        });
                      }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select Fee Type</option>

                      {fees.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.fee_types} ({f.percentage}%)
                        </option>
                      ))}
                    </select>
                  )}
                </div> */}
                {/* <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Payment Method
                  </label>

                  {paymentForm.payment_id ? (
                      // 🔒 LOCKED (already saved in DB)
                    <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                      {fees.find(f => f.id === paymentForm.payment_methods)?.fee_types || "Selected"}
                    </div>
                    ) : (
                    // 🔓 FIRST TIME → allow selection
                    <select
                      // value={paymentForm.fee_id || ""}
                      value={paymentForm.payment_methods || ""}
                      onChange={(e) => {
                        const feeId = Number(e.target.value);
                        const selectedFee = fees.find(f => f.id === feeId);

                        const percentage = selectedFee?.percentage || 0;

                        const dur = categories.find(
                          c => c.category_name === paymentForm.category_name
                        );

                        const duration = dur?.duration || 1;

                        let discountedFee = paymentForm.fee;

                        if (percentage > 0) {
                          discountedFee =
                            paymentForm.fee - (paymentForm.fee * percentage / 100);
                        }

                        let instalmentAmount = 0;

                        if (selectedFee?.fee_types === "Instalment") {
                          instalmentAmount = discountedFee / 3;
                        } 
                        else if (selectedFee?.fee_types === "Monthly") {
                          instalmentAmount = paymentForm.fee / duration;
                        }
                        else if (selectedFee?.fee_types === "Full Fee") {
                          instalmentAmount = discountedFee;
                        }

                        setPaymentForm({
                          ...paymentForm,
                          fee_id: feeId,
                          percentage,
                          instalment_amount: instalmentAmount,
                          payment_methods: feeId, // 🔥 LOCK AFTER FIRST SAVE
                          calculated_amount: discountedFee
                        });
                      }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select Fee Type</option>

                      {fees.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.fee_types} ({f.percentage}%)
                        </option>
                      ))}
                    </select>
                  )}
                </div> */}
              {/* 🔐 Define this BEFORE return OR inside JSX */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Payment Method
                  </label>

                  {paymentForm.saved_payment_method ? (
                    // 🔒 LOCKED (only after DB save)
                    <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                      {
                        fees.find(f => f.id === paymentForm.saved_payment_method)?.fee_types || "Selected"
                      }
                    </div>
                  ) : (
                    // 🔓 ALLOW selection
                    <select
                      value={paymentForm.payment_methods || ""}
                      onChange={(e) => {
                        const feeId = Number(e.target.value);
                        const selectedFee = fees.find(f => f.id === feeId);

                        const percentage = selectedFee?.percentage || 0;

                        const dur = categories.find(
                          c => c.category_name === paymentForm.category_name
                        );

                        const duration = dur?.duration || 1;

                        let discountedFee = paymentForm.fee;

                        if (percentage > 0) {
                          discountedFee =
                            paymentForm.fee - (paymentForm.fee * percentage / 100);
                        }

                        let instalmentAmount = 0;

                        if (selectedFee?.fee_types === "Instalment") {
                          instalmentAmount = discountedFee / 3;
                        } 
                        else if (selectedFee?.fee_types === "Monthly") {
                          instalmentAmount = paymentForm.fee / duration;
                        }
                        else if (selectedFee?.fee_types === "Full Fee") {
                          instalmentAmount = discountedFee;
                        }

                        setPaymentForm({
                          ...paymentForm,
                          payment_methods: feeId, // temporary
                          instalment_amount: instalmentAmount,
                          calculated_amount: discountedFee,
                        });
                      }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select Fee Type</option>

                      {fees.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.fee_types} ({f.percentage}%)
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Instalment Month
                  </label>
                  <div className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                    {paymentForm.instalment_amount || 0}
                  </div>
                </div>


              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Payment Date</label>
                  <input 
                    type="date" 
                    value={paymentForm.date} 
                    onChange={e => setPaymentForm({...paymentForm, date: e.target.value})} 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Payment Mode</label>
                  <select 
                    value={paymentForm.mode} 
                    onChange={e => setPaymentForm({...paymentForm, mode: e.target.value})} 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Online">Online</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-[#ac1f4e] text-white font-bold py-3 rounded-xl hover:bg-[#ac1f4e] transition-all">Record Payment</button>
            </form>
          </motion.div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteConfig.show && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
          >
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{deleteConfig.title}</h3>
              <p className="text-slate-500 text-sm mb-6">{deleteConfig.message}</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setDeleteConfig({ ...deleteConfig, show: false })}
                  className="py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="py-3 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-all shadow-lg shadow-red-100"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}