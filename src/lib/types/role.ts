/**
 * บทบาทผู้ใช้งานทั้งหมดในระบบ
 */
export type UserRole =
  | "super_admin"
  | "superadmin"
  | "admin"
  | "reporter"
  | "head"
  | "teacher"
  | "teachers"
  | "staff"
  | "student"
  | "students"
  | "guest"
  | "guests"
  | "user";

/**
 * ชื่อบทบาทที่แสดงผลในหน้าจอและอีเมล (ภาษาไทย/ทางการ)
 */
export type DisplayRole =
  | "เจ้าหน้าที่ (Staff)"
  | "ผู้ดูแลข่าวสาร (Reporter)"
  | "หัวหน้าภาควิชา (Head)"
  | "อาจารย์ (Teacher)"
  | "นักศึกษา (Student)"
  | "บุคคลภายนอก (Guest)"
  | "ผู้ใช้งาน";
