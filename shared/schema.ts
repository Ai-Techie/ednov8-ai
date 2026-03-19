import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  age: integer("age").notNull(),
  school: text("school").notNull(),
  classLevel: text("class_level").notNull(),
  parentName: text("parent_name").notNull(),
  parentPhone: text("parent_phone").notNull(),
  parentEmail: text("parent_email").notNull(),
  track: text("track").notNull().default("no-code"),
  format: text("format").notNull().default("online"),
  status: text("status").notNull().default("pending"),
  enrolledAt: text("enrolled_at").notNull(),
  notes: text("notes"),
});

export const sessions = pgTable("sessions_curriculum", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionNumber: integer("session_number").notNull(),
  title: text("title").notNull(),
  phase: text("phase").notNull(),
  description: text("description").notNull(),
  activities: text("activities").notNull(),
  duration: text("duration").notNull().default("1.5-2 hours"),
});

export const studentProgress = pgTable("student_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  sessionId: varchar("session_id").notNull(),
  status: text("status").notNull().default("not-started"),
  completedAt: text("completed_at"),
  notes: text("notes"),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("NGN"),
  status: text("status").notNull().default("pending"),
  method: text("method"),
  reference: text("reference"),
  paidAt: text("paid_at"),
  createdAt: text("created_at").notNull(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentName: text("student_name").notNull(),
  studentEmail: text("student_email").notNull(),
  studentPhone: text("student_phone").notNull(),
  date: text("date").notNull(),
  timeSlot: text("time_slot").notNull(),
  sessionType: text("session_type").notNull().default("mentorship"),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({ id: true }).extend({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone number required"),
  age: z.number().min(13, "Must be at least 13 years old").max(25),
  school: z.string().min(2, "School name is required"),
  classLevel: z.string().min(1, "Class level is required"),
  parentName: z.string().min(2, "Parent/guardian name is required"),
  parentPhone: z.string().min(10, "Valid phone number required"),
  parentEmail: z.string().email("Valid parent email required"),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true });
export const insertProgressSchema = createInsertSchema(studentProgress).omit({ id: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true }).extend({
  studentName: z.string().min(2, "Name is required"),
  studentEmail: z.string().email("Valid email required"),
  studentPhone: z.string().min(10, "Valid phone number required"),
  date: z.string().min(1, "Date is required"),
  timeSlot: z.string().min(1, "Time slot is required"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type StudentProgress = typeof studentProgress.$inferSelect;
export type InsertProgress = z.infer<typeof insertProgressSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
