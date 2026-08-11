/**
 * ================================================================
 * 📧 قوالب الإيميلات (HTML Templates)
 * ================================================================
 */

import config from '../../core/config';

/**
 * قالب اعتماديات الحساب
 */
export function credentialsEmailTemplate(data: {
  firstName: string;
  lastName: string;
  email: string;
  temporaryPassword: string;
  studentId?: string;
  role?: string;
  appLink?: string;
}): string {
  const appLink = data.appLink || config.app.frontendUrl;
  const appName = config.app.name;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>مرحباً بك في ${appName}</title>
  <style>
    /* Reset */
    body, html { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa; }
    * { box-sizing: border-box; }

    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: hidden;
    }

    .header {
      background: linear-gradient(135deg, #1A73E8, #4285F4);
      padding: 40px 30px;
      text-align: center;
      color: white;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
    }
    .header p {
      margin: 8px 0 0 0;
      opacity: 0.85;
      font-size: 16px;
    }

    .content {
      padding: 35px 30px;
    }
    .content h2 {
      color: #1A73E8;
      margin: 0 0 8px 0;
      font-size: 22px;
    }
    .content .greeting {
      font-size: 16px;
      color: #333;
      margin-bottom: 20px;
    }

    .credentials-box {
      background-color: #f8f9fa;
      border-radius: 12px;
      padding: 20px 24px;
      margin: 20px 0;
      border-right: 4px solid #1A73E8;
    }
    .credentials-box .row {
      display: flex;
      margin: 6px 0;
    }
    .credentials-box .label {
      color: #666;
      font-size: 14px;
      min-width: 120px;
    }
    .credentials-box .value {
      font-weight: 600;
      font-size: 15px;
      color: #1A73E8;
      word-break: break-all;
    }
    .credentials-box .password-value {
      font-family: 'Courier New', monospace;
      font-size: 18px;
      background: #e8f0fe;
      padding: 4px 12px;
      border-radius: 6px;
      display: inline-block;
      letter-spacing: 1px;
    }

    .warning-box {
      background-color: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 8px;
      padding: 14px 18px;
      margin: 20px 0;
      color: #856404;
      font-size: 14px;
    }
    .warning-box strong {
      font-weight: 700;
    }

    .button-container {
      text-align: center;
      margin: 25px 0 15px 0;
    }
    .btn {
      display: inline-block;
      background: #1A73E8;
      color: white;
      padding: 14px 40px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #1557b0;
    }

    .app-links {
      text-align: center;
      margin: 15px 0;
      font-size: 14px;
      color: #666;
    }
    .app-links a {
      color: #1A73E8;
      text-decoration: none;
      margin: 0 8px;
    }
    .app-links a:hover {
      text-decoration: underline;
    }

    .footer {
      text-align: center;
      padding: 20px 30px;
      color: #888;
      font-size: 12px;
      border-top: 1px solid #eee;
    }
    .footer p {
      margin: 4px 0;
    }

    @media (max-width: 480px) {
      .container { margin: 15px; }
      .header { padding: 25px 20px; }
      .content { padding: 20px; }
      .credentials-box .row { flex-direction: column; }
      .credentials-box .label { min-width: auto; }
      .btn { padding: 12px 24px; font-size: 14px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>🎓 ${appName}</h1>
      <p>نظام الحضور الذكي للجامعة</p>
    </div>

    <!-- Content -->
    <div class="content">
      <h2>مرحباً ${data.firstName} ${data.lastName} 👋</h2>
      <p class="greeting">تم إنشاء حسابك في نظام الحضور الذكي بنجاح.</p>

      <!-- Credentials -->
      <div class="credentials-box">
        <div class="row">
          <span class="label">📧 البريد الإلكتروني:</span>
          <span class="value">${data.email}</span>
        </div>
        <div class="row">
          <span class="label">🔑 كلمة المرور المؤقتة:</span>
          <span class="value"><span class="password-value">${data.temporaryPassword}</span></span>
        </div>
        ${data.studentId ? `
        <div class="row">
          <span class="label">🆔 الرقم الجامعي:</span>
          <span class="value">${data.studentId}</span>
        </div>
        ` : ''}
        <div class="row">
          <span class="label">👤 الدور:</span>
          <span class="value">${data.role || 'طالب'}</span>
        </div>
      </div>

      <!-- Warning -->
      <div class="warning-box">
        <strong>⚠️ تنبيه:</strong> يرجى تغيير كلمة المرور عند أول تسجيل دخول.
      </div>

      <!-- Button -->
      <div class="button-container">
        <a href="${appLink}" class="btn">🚀 الذهاب إلى التطبيق</a>
      </div>

      <!-- App Links -->
      <div class="app-links">
        يمكنك تحميل التطبيق من الروابط التالية:
        <br>
        <a href="#">📱 Android</a>
        <span>|</span>
        <a href="#">🍎 iOS</a>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>© ${new Date().getFullYear()} ${appName}. جميع الحقوق محفوظة.</p>
      <p style="font-size: 11px; color: #aaa;">هذا البريد إلكتروني آلي، يرجى عدم الرد عليه.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * قالب استعادة كلمة المرور
 */
export function passwordResetEmailTemplate(data: {
  firstName: string;
  lastName: string;
  resetToken: string;
  appLink?: string;
}): string {
  const resetLink = `${data.appLink || config.app.frontendUrl}/reset-password?token=${data.resetToken}`;
  const appName = config.app.name;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>استعادة كلمة المرور</title>
  <style>
    body, html { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa; }
    * { box-sizing: border-box; }

    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: hidden;
    }

    .header {
      background: linear-gradient(135deg, #EA4335, #FF6B6B);
      padding: 35px 30px;
      text-align: center;
      color: white;
    }
    .header h1 { margin: 0; font-size: 24px; }

    .content { padding: 35px 30px; }
    .content h2 { margin: 0 0 8px 0; font-size: 20px; color: #333; }
    .content p { font-size: 15px; color: #555; line-height: 1.6; }

    .button-container { text-align: center; margin: 25px 0; }
    .btn {
      display: inline-block;
      background: #1A73E8;
      color: white;
      padding: 14px 40px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
    }
    .btn:hover { background: #1557b0; }

    .warning-text {
      color: #888;
      font-size: 13px;
      margin-top: 15px;
      text-align: center;
    }

    .footer {
      text-align: center;
      padding: 20px 30px;
      color: #888;
      font-size: 12px;
      border-top: 1px solid #eee;
    }

    @media (max-width: 480px) {
      .container { margin: 15px; }
      .header { padding: 20px; }
      .content { padding: 20px; }
      .btn { padding: 12px 24px; font-size: 14px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔒 استعادة كلمة المرور</h1>
    </div>

    <div class="content">
      <h2>مرحباً ${data.firstName} ${data.lastName}</h2>
      <p>لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بك.</p>
      <p>اضغط على الزر أدناه لإنشاء كلمة مرور جديدة:</p>

      <div class="button-container">
        <a href="${resetLink}" class="btn">🔄 إعادة تعيين كلمة المرور</a>
      </div>

      <p style="font-size: 14px; color: #666;">
        إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذا البريد الإلكتروني.
      </p>
      <p class="warning-text">
        ⏰ سينتهي صلاحية هذا الرابط خلال <strong>ساعة واحدة</strong>.
      </p>
    </div>

    <div class="footer">
      <p>© ${new Date().getFullYear()} ${appName}. جميع الحقوق محفوظة.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * قالب تنبيه الحضور
 */
export function attendanceAlertEmailTemplate(data: {
  firstName: string;
  lastName: string;
  courseName: string;
  attendanceRate: number;
  studentId: string;
  appLink?: string;
}): string {
  const appLink = data.appLink || config.app.frontendUrl;
  const appName = config.app.name;
  const isCritical = data.attendanceRate < 50;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>تنبيه الحضور</title>
  <style>
    body, html { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa; }
    * { box-sizing: border-box; }

    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: hidden;
    }

    .header {
      background: ${isCritical ? 'linear-gradient(135deg, #EA4335, #FF6B6B)' : 'linear-gradient(135deg, #FBBC04, #FFB300)'};
      padding: 35px 30px;
      text-align: center;
      color: white;
    }
    .header h1 { margin: 0; font-size: 24px; }

    .content { padding: 35px 30px; }
    .content h2 { margin: 0 0 8px 0; font-size: 20px; color: #333; }
    .content p { font-size: 15px; color: #555; line-height: 1.6; }

    .alert-box {
      background: ${isCritical ? '#fef2f2' : '#fffbeb'};
      border: 2px solid ${isCritical ? '#EF4444' : '#F59E0B'};
      border-radius: 12px;
      padding: 20px 24px;
      margin: 20px 0;
      text-align: center;
    }
    .alert-box .rate {
      font-size: 48px;
      font-weight: 700;
      color: ${isCritical ? '#EF4444' : '#F59E0B'};
    }
    .alert-box .label {
      font-size: 14px;
      color: #666;
    }

    .btn {
      display: inline-block;
      background: #1A73E8;
      color: white;
      padding: 12px 30px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
    }
    .btn:hover { background: #1557b0; }

    .button-container { text-align: center; margin: 25px 0; }

    .footer {
      text-align: center;
      padding: 20px 30px;
      color: #888;
      font-size: 12px;
      border-top: 1px solid #eee;
    }

    @media (max-width: 480px) {
      .container { margin: 15px; }
      .header { padding: 20px; }
      .content { padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${isCritical ? '🚨 تنبيه عاجل' : '⚠️ تنبيه'}</h1>
    </div>

    <div class="content">
      <h2>مرحباً ${data.firstName} ${data.lastName}</h2>

      <div class="alert-box">
        <div class="rate">${data.attendanceRate}%</div>
        <div class="label">نسبة حضورك في مقرر ${data.courseName}</div>
      </div>

      ${isCritical ? `
      <p style="color: #EF4444; font-weight: 600; text-align: center;">
        ⚠️ نسبة حضورك أقل من 50%، يرجى تحسين حضورك لتجنب أي تأثير على مستواك الدراسي.
      </p>
      ` : `
      <p style="color: #F59E0B; text-align: center;">
        ⚠️ نسبة حضورك بدأت تنخفض، ننصحك بتحسين حضورك.
      </p>
      `}

      <p style="font-size: 14px; color: #666; text-align: center;">
        الرقم الجامعي: <strong>${data.studentId}</strong>
      </p>

      <div class="button-container">
        <a href="${appLink}" class="btn">📊 عرض تقرير الحضور</a>
      </div>
    </div>

    <div class="footer">
      <p>© ${new Date().getFullYear()} ${appName}. جميع الحقوق محفوظة.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * قالب الإيميل الترحيبي
 */
export function welcomeEmailTemplate(data: {
  firstName: string;
  lastName: string;
  appLink?: string;
}): string {
  const appLink = data.appLink || config.app.frontendUrl;
  const appName = config.app.name;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>مرحباً بك في ${appName}</title>
  <style>
    body, html { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa; }
    * { box-sizing: border-box; }

    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: hidden;
    }

    .header {
      background: linear-gradient(135deg, #34A853, #66BB6A);
      padding: 40px 30px;
      text-align: center;
      color: white;
    }
    .header h1 { margin: 0; font-size: 28px; }

    .content { padding: 35px 30px; }
    .content h2 { margin: 0 0 8px 0; font-size: 22px; color: #333; }
    .content p { font-size: 16px; color: #555; line-height: 1.6; }

    .button-container { text-align: center; margin: 25px 0; }
    .btn {
      display: inline-block;
      background: #1A73E8;
      color: white;
      padding: 14px 40px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
    }
    .btn:hover { background: #1557b0; }

    .footer {
      text-align: center;
      padding: 20px 30px;
      color: #888;
      font-size: 12px;
      border-top: 1px solid #eee;
    }

    @media (max-width: 480px) {
      .container { margin: 15px; }
      .header { padding: 20px; }
      .content { padding: 20px; }
      .btn { padding: 12px 24px; font-size: 14px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>👋 مرحباً بك!</h1>
    </div>

    <div class="content">
      <h2>مرحباً ${data.firstName} ${data.lastName}</h2>
      <p>
        نرحب بك في <strong>${appName}</strong>، نظام الحضور الذكي للجامعة.
      </p>
      <p>
        يمكنك الآن تسجيل الدخول باستخدام بريدك الإلكتروني وكلمة المرور التي تلقيتها.
      </p>

      <div class="button-container">
        <a href="${appLink}" class="btn">🚀 تسجيل الدخول</a>
      </div>
    </div>

    <div class="footer">
      <p>© ${new Date().getFullYear()} ${appName}. جميع الحقوق محفوظة.</p>
    </div>
  </div>
</body>
</html>
  `;
}