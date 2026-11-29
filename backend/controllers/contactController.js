/**
 * Contact Controller
 * Stores incoming customer & contractor inquiries in MongoDB
 * and allows administrators to view and manage inquiries.
 */

import { ContactMessage } from '../models/Support.js';
import { connectDB } from '../config/db.js';

export async function submitContact(req, res, next) {
  try {
    await connectDB();
    const { name, email, phone, subject, message } = req.body || {};

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide your full name.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    if (!message || message.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide a message with at least 5 characters.' });
    }

    const record = await ContactMessage.create({
      name: name.trim().slice(0, 100),
      email: email.trim().toLowerCase().slice(0, 120),
      phone: (phone || '').trim().slice(0, 30),
      subject: (subject || 'General Inquiry').trim().slice(0, 180),
      message: message.trim().slice(0, 3000),
      status: 'new',
    });

    return res.status(201).json({
      ok: true,
      message: 'Thank you for reaching out. The SiteBridge team will contact you shortly.',
      id: record._id,
    });
  } catch (err) {
    next(err);
  }
}

export async function listContacts(req, res, next) {
  try {
    await connectDB();
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100);
    return res.json({ messages });
  } catch (err) {
    next(err);
  }
}
