export type Role = 'super_admin' | 'inst_admin';

export interface User {
  id: number;
  email: string;
  role: Role;
  institution_id?: number;
}

export interface Institution {
  id: number;
  name: string;
  branch?: string;
  address?: string;
  contact?: string;
  email?: string;
  status: 'Active' | 'Inactive';
}

export interface Teacher {
  id: number;
  institution_id: number;
  name: string;
  mobile: string;
  instruments: string[]; // Parsed from JSON
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'Active' | 'Inactive';
}

export interface TeacherSlot {
  id: number;
  teacher_id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
}

export interface Student {
  id: number;
  institution_id: number;
  name: string;
  mobile?: string;
  instruments: string;
  grade: string;
  room_number?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  created_at?: string;
  status: 'Active' | 'Inactive';
  teacher_id?: number;
  slot_id?: number;
  teacher_name?: string;
  day_of_week?: string;
  start_time?: string;
}

export interface Attendance {
  id: number;
  student_id: number;
  student_name: string;
  date: string;
  slot_id: number;
  status: 'Present' | 'Absent' | 'Compensate';
  start_time?: string;
  day_of_week?: string;
}

export interface Payment {
  id: number;
  student_id: number;
  student_name: string;
  month: number;
  year: number;
  fee_amount: number;
  paid_amount: number;
  status: 'Paid' | 'Partially Paid' | 'Unpaid';
  payment_date?: string;
  mode?: string;
  grade?: string;
}

export interface Enquiry {
  id: number;
  institution_id: number;
  name: string;
  contact: string;
  instrument: string;
  date: string;
  status: 'Confirmed' | 'Declined' | 'Follow-up';
  remarks: string
}
