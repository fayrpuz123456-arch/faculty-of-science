/**
 * ================================================================
 * 📧 خدمة الإيميلات (Email Service)
 * ================================================================
 * باستخدام Nodemailer مع:
 * - HTML Templates
 * - Credentials Email
 * - Password Reset Email
 * - Attendance Alert Email
 * - Batch Email Support
 */

import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';
import config from '../../core/config';
import { logger } from '../../core/logger';
import {
  credentialsEmailTemplate,
  passwordResetEmailTemplate,
  attendanceAlertEmailTemplate,
  welcomeEmailTemplate
} from './templates';

/**
 * واجهة بيانات الإيميل
 */
export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    filename: string;
    content?: string | Buffer;
    path?: string;
    contentType?: string;
  }>;
}

/**
 * واجهة بيانات اعتماديات الحساب
 */
export interface CredentialsData {
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
  studentId?: string;
  role?: string;
  appLink?: string;
}

/**
 * واجهة بيانات استعادة كلمة المرور
 */
export interface PasswordResetData {
  email: string;
  firstName: string;
  lastName: string;
  resetToken: string;
  appLink?: string;
}

/**
 * واجهة تنبيه الحضور
 */
export interface AttendanceAlertData {
  email: string;
  firstName: string;
  lastName: string;
  courseName: string;
  attendanceRate: number;
  studentId: string;
  appLink?: string;
}

/**
 * واجهة بيانات تأكيد تغيير كلمة المرور
 */
export interface PasswordChangeConfirmationData {
  email: string;
  firstName: string;
  lastName: string;
  appLink?: string;
}

/**
 * خدمة الإيميلات
 */
export class EmailService {
  private transporter!: Transporter;
  private isConfigured: boolean = false;

  constructor() {
    this.initializeTransporter();
  }

  /**
   * تهيئة الـ Transporter
   */
  private initializeTransporter(): void {
    try {
      // ✅ التحقق من وجود إعدادات SMTP
      if (!config.smtp) {
        this.isConfigured = false;
        logger.warn('⚠️ SMTP not configured. Email service is disabled.');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.port === 465,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
        tls: {
          rejectUnauthorized: false,
        },
        pool: true,
        maxConnections: 5,
        rateDelta: 1000,
        rateLimit: 5,
      });

      // التحقق من الاتصال
      this.verifyConnection();
      this.isConfigured = true;
      logger.info('✅ Email service initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize email service:', error);
      this.isConfigured = false;
    }
  }

  /**
   * التحقق من الاتصال بخادم الإيميلات
   */
  private async verifyConnection(): Promise<void> {
    try {
      await this.transporter.verify();
      logger.info('✅ SMTP connection verified');
    } catch (error) {
      logger.error('❌ SMTP connection verification failed:', error);
      throw error;
    }
  }

  /**
   * إرسال إيميل
   */
  public async sendEmail(options: EmailOptions): Promise<void> {
    if (!this.isConfigured) {
      logger.error('❌ Email service not configured');
      throw new Error('Email service not configured');
    }

    try {
      const mailOptions: SendMailOptions = {
        from: `"${config.app.name}" <${config.smtp!.from}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        cc: options.cc,
        bcc: options.bcc,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);

      logger.info(`📧 Email sent successfully to: ${options.to}`, {
        messageId: info.messageId,
        to: options.to,
        subject: options.subject,
      });
    } catch (error) {
      logger.error('❌ Failed to send email:', error);
      throw error;
    }
  }

  /**
   * إرسال إيميل اعتماديات الحساب
   */
  public async sendCredentialsEmail(data: CredentialsData): Promise<void> {
    const html = credentialsEmailTemplate(data);
    const text = this.generateCredentialsText(data);

    await this.sendEmail({
      to: data.email,
      subject: `🎓 مرحباً بك في ${config.app.name}`,
      html,
      text,
    });
  }

  /**
   * إرسال إيميل استعادة كلمة المرور
   */
  public async sendPasswordResetEmail(data: PasswordResetData): Promise<void> {
    const html = passwordResetEmailTemplate(data);
    const text = this.generatePasswordResetText(data);

    await this.sendEmail({
      to: data.email,
      subject: '🔒 استعادة كلمة المرور',
      html,
      text,
    });
  }

  /**
   * ✅ NEW: إرسال إيميل تأكيد تغيير كلمة المرور
   */
  public async sendPasswordChangeConfirmationEmail(data: PasswordChangeConfirmationData): Promise<void> {
    const html = this.generatePasswordChangeConfirmationHTML(data);
    const text = this.generatePasswordChangeConfirmationText(data);

    await this.sendEmail({
      to: data.email,
      subject: '🔐 تأكيد تغيير كلمة المرور',
      html,
      text,
    });
  }

  /**
   * إرسال إيميل تنبيه الحضور
   */
  public async sendAttendanceAlertEmail(data: AttendanceAlertData): Promise<void> {
    const html = attendanceAlertEmailTemplate(data);
    const text = this.generateAttendanceAlertText(data);

    await this.sendEmail({
      to: data.email,
      subject: `⚠️ تنبيه: نسبة الحضور ${data.attendanceRate}% في مقرر ${data.courseName}`,
      html,
      text,
    });
  }

  /**
   * إرسال إيميل ترحيبي
   */
  public async sendWelcomeEmail(data: {
    email: string;
    firstName: string;
    lastName: string;
    appLink?: string;
  }): Promise<void> {
    const html = welcomeEmailTemplate(data);
    const text = this.generateWelcomeText(data);

    await this.sendEmail({
      to: data.email,
      subject: `👋 مرحباً بك في ${config.app.name}`,
      html,
      text,
    });
  }

  /**
   * إرسال إيميلات متعددة (Batch)
   */
  public async sendBatchEmails(
    emails: Array<{ to: string; subject: string; html: string; text?: string }>
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const email of emails) {
      try {
        await this.sendEmail(email);
        success++;
      } catch (error) {
        failed++;
        logger.error(`❌ Failed to send email to ${email.to}:`, error);
      }
    }

    return { success, failed };
  }

  /**
   * ✅ NEW: إنشاء HTML لإيميل تأكيد تغيير كلمة المرور
   */
  private generatePasswordChangeConfirmationHTML(data: PasswordChangeConfirmationData): string {
    const appLink = data.appLink || config.app.frontendUrl;
    const currentDate = new Date().toLocaleDateString('ar-EG');
    const currentTime = new Date().toLocaleTimeString('ar-EG');

    return `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>تأكيد تغيير كلمة المرور</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
            direction: rtl;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #4CAF50, #45a049);
            padding: 30px 20px;
            text-align: center;
          }
          .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
          }
          .header .subtitle {
            color: rgba(255,255,255,0.9);
            margin: 8px 0 0;
            font-size: 14px;
          }
          .content {
            padding: 30px 20px;
          }
          .content p {
            color: #333333;
            line-height: 1.8;
            font-size: 16px;
            margin-bottom: 16px;
          }
          .content .greeting {
            font-size: 18px;
            font-weight: bold;
            color: #4CAF50;
          }
          .content .message {
            background-color: #f0fdf4;
            padding: 20px;
            border-radius: 8px;
            border-right: 4px solid #4CAF50;
            margin: 20px 0;
          }
          .content .message .label {
            font-weight: bold;
            color: #4CAF50;
          }
          .content .warning {
            background-color: #fef9e7;
            padding: 15px;
            border-radius: 8px;
            border-right: 4px solid #f39c12;
            margin: 20px 0;
          }
          .content .warning strong {
            color: #e67e22;
          }
          .content .support-link {
            text-align: center;
            margin: 20px 0;
          }
          .content .support-link a {
            color: #4CAF50;
            text-decoration: none;
            font-weight: bold;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #4CAF50, #45a049);
            color: #ffffff !important;
            padding: 12px 30px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            background-color: #f8f8f8;
            padding: 20px;
            text-align: center;
            border-top: 1px solid #e0e0e0;
          }
          .footer p {
            color: #666666;
            font-size: 14px;
            margin: 5px 0;
          }
          .footer .team {
            color: #4CAF50;
            font-weight: bold;
          }
          .divider {
            border: none;
            border-top: 1px solid #e0e0e0;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <h1>🔐 تأكيد تغيير كلمة المرور</h1>
            <p class="subtitle">${config.app.name}</p>
          </div>

          <!-- Content -->
          <div class="content">
            <p class="greeting">السلام عليكم ورحمة الله وبركاته 👋</p>
            <p>السيد/ة <strong>${data.firstName} ${data.lastName}</strong>،</p>

            <div class="message">
              <p>✅ <span class="label">تم تغيير كلمة المرور الخاصة بحسابك بنجاح</span></p>
              <p>📅 التاريخ: ${currentDate}</p>
              <p>🕐 الوقت: ${currentTime}</p>
            </div>

            <p>🔒 إذا كنت أنت من قام بتغيير كلمة المرور، فلا داعي للقلق.</p>

            <div class="warning">
              <p>⚠️ <strong>إذا لم تقم بهذا التغيير</strong>، يرجى التواصل مع الدعم الفني فوراً.</p>
            </div>

            <div class="support-link">
              <p>📧 يمكنك التواصل معنا على:</p>
              <a href="mailto:support@smartattendance.com" style="color: #4CAF50; text-decoration: none; font-weight: bold;">
                support@smartattendance.com
              </a>
            </div>

            <hr class="divider">

            <p style="text-align: center;">
              <a href="${appLink}" class="button">🚀 الذهاب إلى التطبيق</a>
            </p>

            <p style="margin-top: 24px;">
              مع أطيب التحيات،<br>
              <strong style="color: #4CAF50;">فريق الحضور الذكي 🎓</strong>
            </p>
          </div>

          <!-- Footer -->
          <div class="footer">
            <p>© ${new Date().getFullYear()} <span class="team">${config.app.name}</span></p>
            <p>📧 support@smartattendance.com | 📱 +966 50 000 0000</p>
            <p style="font-size: 12px; color: #999;">هذا البريد إلكتروني آلي، يرجى عدم الرد عليه.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * ✅ NEW: إنشاء النص العادي لإيميل تأكيد تغيير كلمة المرور
   */
  private generatePasswordChangeConfirmationText(data: PasswordChangeConfirmationData): string {
    const appLink = data.appLink || config.app.frontendUrl;
    const currentDate = new Date().toLocaleDateString('ar-EG');
    const currentTime = new Date().toLocaleTimeString('ar-EG');

    return `
مرحباً ${data.firstName} ${data.lastName} 👋

🔐 تأكيد تغيير كلمة المرور

تم تغيير كلمة المرور الخاصة بحسابك بنجاح.
📅 التاريخ: ${currentDate}
🕐 الوقت: ${currentTime}

🔒 إذا كنت أنت من قام بتغيير كلمة المرور، فلا داعي للقلق.

⚠️ إذا لم تقم بهذا التغيير، يرجى التواصل مع الدعم الفني فوراً:
📧 support@smartattendance.com

🚀 رابط التطبيق: ${appLink}

مع أطيب التحيات،
فريق الحضور الذكي 🎓

© ${new Date().getFullYear()} ${config.app.name}. جميع الحقوق محفوظة.
`;
  }

  /**
   * إنشاء النص العادي لإيميل الاعتماديات
   */
  private generateCredentialsText(data: CredentialsData): string {
    return `
مرحباً ${data.firstName} ${data.lastName} 👋

تم إنشاء حسابك في ${config.app.name} بنجاح.

📧 البريد الإلكتروني: ${data.email}
🔑 كلمة المرور المؤقتة: ${data.temporaryPassword}
${data.studentId ? `🆔 الرقم الجامعي: ${data.studentId}` : ''}
👤 الدور: ${data.role || 'Student'}

⚠️ تنبيه: يرجى تغيير كلمة المرور عند أول تسجيل دخول.

رابط التطبيق: ${data.appLink || config.app.frontendUrl}

© ${new Date().getFullYear()} ${config.app.name}. جميع الحقوق محفوظة.
`;
  }

  /**
   * إنشاء النص العادي لإيميل استعادة كلمة المرور
   */
  private generatePasswordResetText(data: PasswordResetData): string {
    const resetLink = `${data.appLink || config.app.frontendUrl}/reset-password?token=${data.resetToken}`;

    return `
مرحباً ${data.firstName} ${data.lastName},

لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بك.

اضغط على الرابط التالي لإنشاء كلمة مرور جديدة:
${resetLink}

إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذا البريد الإلكتروني.

سينتهي صلاحية هذا الرابط خلال ساعة واحدة.

© ${new Date().getFullYear()} ${config.app.name}. جميع الحقوق محفوظة.
`;
  }

  /**
   * إنشاء النص العادي لتنبيه الحضور
   */
  private generateAttendanceAlertText(data: AttendanceAlertData): string {
    return `
مرحباً ${data.firstName} ${data.lastName},

⚠️ تنبيه: نسبة حضورك في مقرر ${data.courseName} هي ${data.attendanceRate}%

الرقم الجامعي: ${data.studentId}

ننصحك بتحسين حضورك لتجنب أي تأثير على مستواك الدراسي.

لمزيد من التفاصيل، يرجى الدخول إلى التطبيق:
${data.appLink || config.app.frontendUrl}

© ${new Date().getFullYear()} ${config.app.name}. جميع الحقوق محفوظة.
`;
  }

  /**
   * إنشاء النص العادي للإيميل الترحيبي
   */
  private generateWelcomeText(data: {
    email: string;
    firstName: string;
    lastName: string;
    appLink?: string;
  }): string {
    return `
مرحباً ${data.firstName} ${data.lastName} 👋

نرحب بك في ${config.app.name}!

يمكنك الآن تسجيل الدخول باستخدام بريدك الإلكتروني وكلمة المرور التي تلقيتها.

رابط التطبيق: ${data.appLink || config.app.frontendUrl}

© ${new Date().getFullYear()} ${config.app.name}. جميع الحقوق محفوظة.
`;
  }

  /**
   * التحقق من حالة الخدمة
   */
  public isServiceConfigured(): boolean {
    return this.isConfigured;
  }
}

/**
 * Singleton instance
 */
export const emailService = new EmailService();

export default emailService;