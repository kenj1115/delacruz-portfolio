import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve built frontend assets
app.use(express.static(path.join(__dirname, '../dist')));

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  try {
    const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

    if (hasSmtp) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });

      await transporter.sendMail({
        from: `Portfolio <${process.env.SMTP_FROM || 'no-reply@localhost'}>`,
        to: process.env.CONTACT_EMAIL || 'kenjidelacruz095@gmail.com',
        subject: `Portfolio contact: ${subject || 'Inquiry'}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '(none)'}\n\n${message}`,
        replyTo: email,
      });
    } else {
      // Local development: no SMTP configured, log the message instead.
      console.log('--- Contact form submission (dev mode) ---');
      console.log(`From: ${name} <${email}>`);
      console.log(`Subject: ${subject || '(none)'}`);
      console.log(`Message:\n${message}`);
      console.log('------------------------------------------');
    }

    res.status(200).json({ ok: true, message: 'Message received.' });
  } catch (err) {
    console.error('Contact form error:', err);
    res.status(500).json({ error: 'Failed to send message. Please email directly.' });
  }
});

// Serve standalone pages for direct navigation
const PAGES = new Set(['/', '/about', '/projects', '/skills', '/contact']);

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return;
  const file = PAGES.has(req.path)
    ? req.path.slice(1) || 'index.html'
    : 'index.html';
  res.sendFile(path.join(__dirname, `../dist/${file}`));
});

const server = createServer(app);
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
