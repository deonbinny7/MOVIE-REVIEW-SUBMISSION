import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let mailerPromise = null;

const buildGmailMailer = () => ({
  transporter: nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD, // Use App Password, not regular password
    },
  }),
  mode: 'gmail',
  fromAddress: `"${process.env.FROM_NAME || 'Movie Reviews'}" <${process.env.GMAIL_USER}>`,
  adminEmail: process.env.ADMIN_EMAIL || process.env.GMAIL_USER,
});

const buildEtherealMailer = async () => {
  const testAccount = await nodemailer.createTestAccount();

  console.warn('⚠️  GMAIL_USER/GMAIL_APP_PASSWORD not found. Falling back to Ethereal test SMTP.');
  console.warn(`    Login: ${testAccount.user}`);
  console.warn(`    Password: ${testAccount.pass}`);

  return {
    transporter: nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    }),
    mode: 'ethereal',
    testAccount,
    fromAddress: `"${process.env.FROM_NAME || 'Movie Reviews'} (Test)" <${testAccount.user}>`,
    adminEmail: process.env.ADMIN_EMAIL || testAccount.user,
  };
};

const getMailer = async () => {
  if (mailerPromise) {
    return mailerPromise;
  }

  mailerPromise = (async () => {
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      return buildGmailMailer();
    }

    if (isProduction) {
      throw new Error(
        'Email service not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in the environment variables.'
      );
    }

    return buildEtherealMailer();
  })();

  return mailerPromise;
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Submit movie review endpoint
app.post('/api/submit-review', async (req, res) => {
  try {
    const { userEmail, movieTitle, rating, review } = req.body;

    // Validation
    if (!userEmail || !movieTitle || !review) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userEmail, movieTitle, and review are required',
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address',
      });
    }

    const mailer = await getMailer();
    const transporter = mailer.transporter;
    const adminEmail = mailer.adminEmail; // Email to receive review notifications

    // Create confirmation email HTML for the user
    const confirmationHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #7c3aed;">🎬 Review Submitted Successfully!</h2>
        <p>Thank you for submitting your movie review!</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Movie:</strong> ${movieTitle}</p>
          ${rating ? `<p><strong>Your Rating:</strong> ${rating}/10</p>` : ''}
          <p><strong>Your Review:</strong></p>
          <p style="white-space: pre-wrap;">${review}</p>
        </div>
        <p>We appreciate your feedback!</p>
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          This is an automated confirmation email.
        </p>
      </div>
    `;

    // Create notification email HTML for admin (you)
    const notificationHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #7c3aed;">📝 New Movie Review Submitted</h2>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>From:</strong> ${userEmail}</p>
          <p><strong>Movie:</strong> ${movieTitle}</p>
          ${rating ? `<p><strong>Rating:</strong> ${rating}/10</p>` : ''}
          <p><strong>Review:</strong></p>
          <p style="white-space: pre-wrap;">${review}</p>
        </div>
      </div>
    `;

    // Send confirmation email to the user
    const confirmationInfo = await transporter.sendMail({
      from: mailer.fromAddress,
      to: userEmail,
      subject: `Review Submitted Successfully - ${movieTitle}`,
      text: `Thank you for submitting your review for "${movieTitle}"!\n\nYour Review:\n${review}${rating ? `\n\nRating: ${rating}/10` : ''}`,
      html: confirmationHtml,
    });

    // Send notification email to admin (you)
    const notificationInfo = await transporter.sendMail({
      from: mailer.fromAddress,
      to: adminEmail,
      subject: `New Review: ${movieTitle} - ${userEmail}`,
      text: `New review submitted!\n\nFrom: ${userEmail}\nMovie: ${movieTitle}${rating ? `\nRating: ${rating}/10` : ''}\n\nReview:\n${review}`,
      html: notificationHtml,
    });

    console.log('Confirmation email sent: %s', confirmationInfo.messageId);
    console.log('Notification email sent: %s', notificationInfo.messageId);

    const preview =
      mailer.mode === 'ethereal'
        ? {
            confirmation: nodemailer.getTestMessageUrl(confirmationInfo),
            notification: nodemailer.getTestMessageUrl(notificationInfo),
            note: 'Emails are available in the Ethereal test inbox because Gmail credentials are not configured.',
          }
        : undefined;

    if (preview) {
      console.log('Preview confirmation email:', preview.confirmation);
      console.log('Preview notification email:', preview.notification);
    }

    res.json({
      success: true,
      message: 'Review submitted successfully! Check your email for confirmation.',
      messageId: confirmationInfo.messageId,
      preview,
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message,
    });
  }
});

// Send email endpoint (kept for backward compatibility if needed)
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, text, html } = req.body;

    // Validation
    if (!to || !subject || !text) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: to, subject, and text are required',
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address',
      });
    }

    const mailer = await getMailer();
    const transporter = mailer.transporter;

    // Send mail with defined transport object
    const info = await transporter.sendMail({
      from: mailer.fromAddress,
      to: to,
      subject: subject,
      text: text,
      html: html || text.replace(/\n/g, '<br>'),
    });

    console.log('Email sent: %s', info.messageId);

    const preview =
      mailer.mode === 'ethereal'
        ? {
            message: nodemailer.getTestMessageUrl(info),
            note: 'Emails are available in the Ethereal test inbox because Gmail credentials are not configured.',
          }
        : undefined;

    if (preview) {
      console.log('Preview email:', preview.message);
    }

    res.json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
      preview,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send email',
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

