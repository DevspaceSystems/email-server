// server/server.js
require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Simple POST route to receive contact form data
app.post('/send-email', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }

  try {
    // Use Gmail (app password) or your provider settings
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE !== 'false', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER, // e.g. devspacesystems@gmail.com
        pass: process.env.EMAIL_PASS, // app password
      },
    });

    const mailOptions = {
      from: `"${name}" <${email}>`, // show sender name and email
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      subject: `New contact from ${name} — DevSpace Systems`,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <div style="background:#f9f9f9;padding:12px;border-left:4px solid #007BFF;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <hr/>
        <p style="font-size:12px;color:#777;">Sent from DevSpace Systems website</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return res.json({ success: true });
  } catch (err) {
    console.error('Error sending email', err);
    return res.status(500).json({ error: 'Failed to send email' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Mail server listening on port ${PORT}`));
