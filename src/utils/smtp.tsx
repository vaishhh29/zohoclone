// src/utils/smtp.tsx
import RNSmtpMailer from "react-native-smtp-mailer";

export const sendMail = async ({ to, cc, bcc, subject, body }) => {
  try {
    // Validate required fields
    if (!to || !to.trim()) {
      throw new Error('Recipient email is required');
    }

    if (!subject || !subject.trim()) {
      throw new Error('Subject is required');
    }

    if (!body || !body.trim()) {
      throw new Error('Message body is required');
    }

    console.log('📧 Sending email via SMTP...');
    console.log('To:', to);
    console.log('Subject:', subject);

    const mailOptions = {
      mailhost: "mail.msrautomation.com",
      port: "587",
      ssl: false, // Use false for STARTTLS on port 587
      username: "sales@msrautomation.com",
      password: "Thir@n360@i",
      from: "sales@msrautomation.com",
      recipients: to.trim(),
      subject: subject.trim(),
      htmlBody: body.trim(),
    };

    // Add CC if provided
    if (cc && cc.trim()) {
      mailOptions.cc = cc.trim();
    }

    // Add BCC if provided
    if (bcc && bcc.trim()) {
      mailOptions.bcc = bcc.trim();
    }

    console.log('Sending with options:', {
      ...mailOptions,
      password: '***',
      htmlBody: body.substring(0, 50) + '...'
    });

    const result = await RNSmtpMailer.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!', result);
    return { success: true, result };

  } catch (error) {
    console.error('❌ Email sending failed:', error);
    
    let errorMessage = 'Failed to send email. ';
    
    if (error.message) {
      errorMessage += error.message;
    } else {
      errorMessage += 'Please check your SMTP settings and internet connection.';
    }
    
    throw new Error(errorMessage);
  }
};