import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertPaymentSchema, insertBookingSchema } from "@shared/schema";

// WhatsApp notification via CallMeBot
async function sendWhatsAppNotification(message: string) {
  const phone = process.env.CALLMEBOT_PHONE;
  const apikey = process.env.CALLMEBOT_APIKEY;
  if (!phone || !apikey) {
    console.log("[notify] WhatsApp notification skipped (CALLMEBOT_PHONE or CALLMEBOT_APIKEY not set)");
    return;
  }
  try {
    const encoded = encodeURIComponent(message);
    const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&apikey=${apikey}&text=${encoded}`;
    const res = await fetch(url);
    if (res.ok) {
      console.log("[notify] WhatsApp notification sent successfully");
    } else {
      console.error(`[notify] WhatsApp notification failed: ${res.status}`);
    }
  } catch (err) {
    console.error("[notify] WhatsApp notification error:", err);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Students
  app.get("/api/students", async (_req, res) => {
    const students = await storage.getStudents();
    res.json(students);
  });

  app.get("/api/students/:id", async (req, res) => {
    const student = await storage.getStudent(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  });

  app.post("/api/students", async (req, res) => {
    const parsed = insertStudentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation error", errors: parsed.error.flatten() });
    }
    const student = await storage.createStudent(parsed.data);

    // Send WhatsApp notification
    const msg = `*New EDNOV8 AI Enrollment*\n\nStudent: ${student.fullName}\nEmail: ${student.email}\nPhone: ${student.phone}\nAge: ${student.age}\nSchool: ${student.school}\nClass: ${student.classLevel}\nParent: ${student.parentName}\nParent Phone: ${student.parentPhone}\nTrack: ${student.track}\nFormat: ${student.format}`;
    sendWhatsAppNotification(msg).catch(() => {});

    res.status(201).json(student);
  });

  app.patch("/api/students/:id/status", async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Status required" });
    const student = await storage.updateStudentStatus(req.params.id, status);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  });

  // Sessions / Curriculum
  app.get("/api/sessions", async (_req, res) => {
    const sessions = await storage.getSessions();
    res.json(sessions);
  });

  // Student Progress
  app.get("/api/students/:id/progress", async (req, res) => {
    const progress = await storage.getProgressByStudent(req.params.id);
    res.json(progress);
  });

  app.post("/api/progress", async (req, res) => {
    const progress = await storage.updateProgress(req.body);
    res.json(progress);
  });

  // Payments
  app.get("/api/payments", async (_req, res) => {
    const payments = await storage.getPayments();
    res.json(payments);
  });

  app.get("/api/students/:id/payments", async (req, res) => {
    const payments = await storage.getPaymentsByStudent(req.params.id);
    res.json(payments);
  });

  app.post("/api/payments", async (req, res) => {
    const parsed = insertPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation error", errors: parsed.error.flatten() });
    }
    const payment = await storage.createPayment(parsed.data);
    res.status(201).json(payment);
  });

  app.patch("/api/payments/:id/status", async (req, res) => {
    const { status, reference } = req.body;
    const payment = await storage.updatePaymentStatus(req.params.id, status, reference);
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json(payment);
  });

  // Bookings
  app.get("/api/bookings", async (_req, res) => {
    const bookings = await storage.getBookings();
    res.json(bookings);
  });

  app.get("/api/bookings/date/:date", async (req, res) => {
    const bookings = await storage.getBookingsByDate(req.params.date);
    res.json(bookings);
  });

  app.post("/api/bookings", async (req, res) => {
    const parsed = insertBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation error", errors: parsed.error.flatten() });
    }
    const booking = await storage.createBooking(parsed.data);

    // Send WhatsApp notification
    const msg = `*New EDNOV8 AI Booking*\n\nStudent: ${booking.studentName}\nEmail: ${booking.studentEmail}\nPhone: ${booking.studentPhone}\nDate: ${booking.date}\nTime: ${booking.timeSlot}\nType: ${booking.sessionType}\nNotes: ${booking.notes || "None"}`;
    sendWhatsAppNotification(msg).catch(() => {});

    res.status(201).json(booking);
  });

  app.patch("/api/bookings/:id/status", async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Status required" });
    const booking = await storage.updateBookingStatus(req.params.id, status);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  });

  // Dashboard stats
  app.get("/api/stats", async (_req, res) => {
    const students = await storage.getStudents();
    const payments = await storage.getPayments();
    const sessions = await storage.getSessions();

    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.status === "active").length;
    const pendingEnrollments = students.filter((s) => s.status === "pending").length;
    const totalRevenue = payments
      .filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + p.amount, 0);
    const pendingPayments = payments.filter((p) => p.status === "pending").length;
    const totalSessions = sessions.length;

    res.json({
      totalStudents,
      activeStudents,
      pendingEnrollments,
      totalRevenue,
      pendingPayments,
      totalSessions,
    });
  });

  return httpServer;
}
