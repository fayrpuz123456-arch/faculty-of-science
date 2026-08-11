/**
 * ================================================================
 * 📌 دوال مساعدة عامة
 * ================================================================
 */

import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import config from '../../core/config';

/**
 * توليد كلمة مرور عشوائية
 */
export function generateRandomPassword(
  length: number = 12,
  includeSpecial: boolean = true
): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const specialChars = '!@#$%^&*()_+-=';
  const allChars = chars + (includeSpecial ? specialChars : '');

  let password = '';
  for (let i = 0; i < length; i++) {
    password += allChars.charAt(Math.floor(Math.random() * allChars.length));
  }

  // Ensure at least one of each type
  if (includeSpecial) {
    password = password.replace(/[A-Z]/, (match) => match);
    password = password.replace(/[a-z]/, (match) => match);
    password = password.replace(/[0-9]/, (match) => match);
    password = password.replace(/[!@#$%^&*()_+-=]/, (match) => match);
  }

  return password;
}

/**
 * توليد Token عشوائي
 */
export function generateRandomToken(length: number = 32): string {
  return randomBytes(length).toString('hex');
}

/**
 * توليد UUID
 */
export function generateUUID(): string {
  return uuidv4();
}

/**
 * حساب عدد الصفحات
 */
export function calculateTotalPages(total: number, limit: number): number {
  return Math.ceil(total / limit);
}

/**
 * التحقق من ObjectId
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * تنسيق التاريخ للعرض
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD'): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  switch (format) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'YYYY-MM-DD HH:MM:SS':
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    default:
      return date.toISOString();
  }
}

/**
 * تشفير كلمة المرور
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, config.bcryptRounds);
}

/**
 * التحقق من كلمة المرور
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * استخراج الـ IP من الـ Request
 */
export function getClientIp(req: any): string {
  return (
    req.headers['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    'unknown'
  );
}

/**
 * استخراج الـ User Agent
 */
export function getUserAgent(req: any): string {
  return req.headers['user-agent'] || 'unknown';
}

/**
 * نسيج النص (Truncate)
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * تحويل الحالة إلى نص عربي
 */
export function getStatusArabic(status: string): string {
  const statusMap: Record<string, string> = {
    active: 'نشط',
    inactive: 'غير نشط',
    suspended: 'معلق',
    pending: 'قيد الانتظار',
    locked: 'مقفل',
    present: 'حاضر',
    absent: 'غائب',
    late: 'متأخر',
    excused: 'معذور',
    scheduled: 'مجدول',
    ongoing: 'قيد التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغى',
    online: 'متصل',
    offline: 'غير متصل',
    error: 'خطأ',
    maintenance: 'صيانة',
  };
  return statusMap[status] || status;
}

/**
 * تحويل الدور إلى نص عربي
 */
export function getRoleArabic(role: string): string {
  const roleMap: Record<string, string> = {
    super_admin: 'مدير النظام',
    admin: 'مدير',
    supervisor: 'مشرف',
    professor: 'أستاذ',
    student: 'طالب',
  };
  return roleMap[role] || role;
}

/**
 * تحويل اليوم إلى نص عربي
 */
export function getDayArabic(day: number): string {
  const days = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
  return days[day] || 'غير معروف';
}

/**
 * توليد كود فريد
 */
export function generateCode(
  prefix: string = '',
  length: number = 6
): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return prefix ? `${prefix}-${code}` : code;
}