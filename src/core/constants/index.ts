/**
 * ================================================================
 * 📌 الثوابت العامة للتطبيق
 * ================================================================
 */

/**
 * أدوار المستخدمين
 */
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUPERVISOR = 'supervisor',
  PROFESSOR = 'professor',
  STUDENT = 'student',
}

/**
 * حالات المستخدم
 */
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
  LOCKED = 'locked',
}

/**
 * حالات الحضور
 */
export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  EXCUSED = 'excused',
  NOT_RECORDED = 'not_recorded',
}

/**
 * طرق تسجيل الحضور
 */
export enum AttendanceMethod {
  BLE = 'ble',
  MANUAL = 'manual',
  QR = 'qr',
  FACE = 'face',
  SYNC = 'sync',
}

/**
 * حالات الجلسات
 */
export enum SessionStatus {
  SCHEDULED = 'scheduled',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/**
 * حالات الأجهزة
 */
export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
}

/**
 * أولويات الإشعارات
 */
export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * أنواع الإشعارات
 */
export enum NotificationType {
  SYSTEM = 'system',
  ATTENDANCE = 'attendance',
  ACCOUNT = 'account',
  REPORT = 'report',
  REMINDER = 'reminder',
}

/**
 * أنواع التقارير
 */
export enum ReportType {
  ATTENDANCE = 'attendance',
  ABSENCE = 'absence',
  COURSE = 'course',
  PROFESSOR = 'professor',
  STUDENT = 'student',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  SEMESTER = 'semester',
}

/**
 * صيغ التصدير
 */
export enum ExportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  JSON = 'json',
}

/**
 * رموز الأخطاء
 */
export enum ErrorCode {
  // Auth Errors (1000-1099)
  INVALID_CREDENTIALS = 'AUTH-1001',
  ACCOUNT_LOCKED = 'AUTH-1002',
  ACCOUNT_SUSPENDED = 'AUTH-1003',
  ACCOUNT_PENDING = 'AUTH-1004',
  TOKEN_EXPIRED = 'AUTH-1005',
  TOKEN_INVALID = 'AUTH-1006',
  TOKEN_MISSING = 'AUTH-1007',
  REFRESH_TOKEN_INVALID = 'AUTH-1008',
  PASSWORD_EXPIRED = 'AUTH-1009',
  FORCE_PASSWORD_CHANGE = 'AUTH-1010',

  // User Errors (1100-1199)
  USER_NOT_FOUND = 'USER-1101',
  USER_ALREADY_EXISTS = 'USER-1102',
  USER_EMAIL_EXISTS = 'USER-1103',
  USER_INVALID_ROLE = 'USER-1104',

  // Student Errors (1200-1299)
  STUDENT_NOT_FOUND = 'STUD-1201',
  STUDENT_ID_EXISTS = 'STUD-1202',
  STUDENT_INVALID_STATUS = 'STUD-1203',

  // Attendance Errors (1300-1399)
  ATTENDANCE_NOT_FOUND = 'ATT-1301',
  ATTENDANCE_ALREADY_EXISTS = 'ATT-1302',
  ATTENDANCE_INVALID_STATUS = 'ATT-1303',
  ATTENDANCE_SESSION_INVALID = 'ATT-1304',
  ATTENDANCE_CLASSROOM_INVALID = 'ATT-1305',
  ATTENDANCE_TIMESTAMP_INVALID = 'ATT-1306',
  ATTENDANCE_DUPLICATE = 'ATT-1307',

  // Course Errors (1400-1499)
  COURSE_NOT_FOUND = 'CRS-1401',
  COURSE_CODE_EXISTS = 'CRS-1402',
  COURSE_INVALID_CREDITS = 'CRS-1403',

  // Schedule Errors (1500-1599)
  SCHEDULE_NOT_FOUND = 'SCH-1501',
  SCHEDULE_CONFLICT = 'SCH-1502',
  SCHEDULE_INVALID_TIME = 'SCH-1503',

  // Device Errors (1600-1699)
  DEVICE_NOT_FOUND = 'DEV-1601',
  DEVICE_MAC_EXISTS = 'DEV-1602',
  DEVICE_OFFLINE = 'DEV-1603',

  // Permission Errors (1700-1799)
  FORBIDDEN = 'PRM-1701',
  INSUFFICIENT_PERMISSIONS = 'PRM-1702',

  // Validation Errors (1800-1899)
  VALIDATION_ERROR = 'VAL-1801',
  INVALID_INPUT = 'VAL-1802',
  MISSING_FIELD = 'VAL-1803',

  // Database Errors (1900-1999)
  DB_CONNECTION_ERROR = 'DB-1901',
  DB_QUERY_ERROR = 'DB-1902',

  // Server Errors (5000-5999)
  INTERNAL_ERROR = 'SRV-5001',
  SERVICE_UNAVAILABLE = 'SRV-5002',
}

/**
 * رسائل الأخطاء
 */
export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.INVALID_CREDENTIALS]: 'Invalid email or password',
  [ErrorCode.ACCOUNT_LOCKED]: 'Account is locked due to multiple failed attempts',
  [ErrorCode.ACCOUNT_SUSPENDED]: 'Account is suspended',
  [ErrorCode.ACCOUNT_PENDING]: 'Account is pending activation',
  [ErrorCode.TOKEN_EXPIRED]: 'Token has expired',
  [ErrorCode.TOKEN_INVALID]: 'Invalid token',
  [ErrorCode.TOKEN_MISSING]: 'Token is missing',
  [ErrorCode.REFRESH_TOKEN_INVALID]: 'Invalid refresh token',
  [ErrorCode.PASSWORD_EXPIRED]: 'Password has expired',
  [ErrorCode.FORCE_PASSWORD_CHANGE]: 'You must change your password',
  [ErrorCode.USER_NOT_FOUND]: 'User not found',
  [ErrorCode.USER_ALREADY_EXISTS]: 'User already exists',
  [ErrorCode.USER_EMAIL_EXISTS]: 'Email already exists',
  [ErrorCode.USER_INVALID_ROLE]: 'Invalid user role',
  [ErrorCode.STUDENT_NOT_FOUND]: 'Student not found',
  [ErrorCode.STUDENT_ID_EXISTS]: 'Student ID already exists',
  [ErrorCode.STUDENT_INVALID_STATUS]: 'Invalid student status',
  [ErrorCode.ATTENDANCE_NOT_FOUND]: 'Attendance record not found',
  [ErrorCode.ATTENDANCE_ALREADY_EXISTS]: 'Attendance already recorded',
  [ErrorCode.ATTENDANCE_INVALID_STATUS]: 'Invalid attendance status',
  [ErrorCode.ATTENDANCE_SESSION_INVALID]: 'Invalid lecture session',
  [ErrorCode.ATTENDANCE_CLASSROOM_INVALID]: 'Invalid classroom',
  [ErrorCode.ATTENDANCE_TIMESTAMP_INVALID]: 'Invalid timestamp',
  [ErrorCode.ATTENDANCE_DUPLICATE]: 'Duplicate attendance record',
  [ErrorCode.COURSE_NOT_FOUND]: 'Course not found',
  [ErrorCode.COURSE_CODE_EXISTS]: 'Course code already exists',
  [ErrorCode.COURSE_INVALID_CREDITS]: 'Invalid credits value',
  [ErrorCode.SCHEDULE_NOT_FOUND]: 'Schedule not found',
  [ErrorCode.SCHEDULE_CONFLICT]: 'Schedule conflict detected',
  [ErrorCode.SCHEDULE_INVALID_TIME]: 'Invalid time range',
  [ErrorCode.DEVICE_NOT_FOUND]: 'Device not found',
  [ErrorCode.DEVICE_MAC_EXISTS]: 'Device MAC address already exists',
  [ErrorCode.DEVICE_OFFLINE]: 'Device is offline',
  [ErrorCode.FORBIDDEN]: 'Access forbidden',
  [ErrorCode.INSUFFICIENT_PERMISSIONS]: 'Insufficient permissions',
  [ErrorCode.VALIDATION_ERROR]: 'Validation error',
  [ErrorCode.INVALID_INPUT]: 'Invalid input',
  [ErrorCode.MISSING_FIELD]: 'Missing required field',
  [ErrorCode.DB_CONNECTION_ERROR]: 'Database connection error',
  [ErrorCode.DB_QUERY_ERROR]: 'Database query error',
  [ErrorCode.INTERNAL_ERROR]: 'Internal server error',
  [ErrorCode.SERVICE_UNAVAILABLE]: 'Service unavailable',
};

/**
 * HTTP Status Codes
 */
export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * أيام الأسبوع
 */
export const DaysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/**
 * الفصول الدراسية
 */
export const Semesters = ['Fall', 'Spring', 'Summer'] as const;

/**
 * المستويات الأكاديمية
 */
export const AcademicLevels = ['undergraduate', 'graduate', 'phd'] as const;