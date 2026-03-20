import {
  type User, type InsertUser,
  type Student, type InsertStudent,
  type Session, type InsertSession,
  type StudentProgress, type InsertProgress,
  type Payment, type InsertPayment,
  type Booking, type InsertBooking,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Students
  getStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudentStatus(id: string, status: string): Promise<Student | undefined>;
  
  // Sessions / Curriculum
  getSessions(): Promise<Session[]>;
  getSession(id: string): Promise<Session | undefined>;
  createSession(session: InsertSession): Promise<Session>;
  
  // Progress
  getProgressByStudent(studentId: string): Promise<StudentProgress[]>;
  updateProgress(progress: InsertProgress): Promise<StudentProgress>;
  
  // Payments
  getPayments(): Promise<Payment[]>;
  getPaymentsByStudent(studentId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePaymentStatus(id: string, status: string, reference?: string): Promise<Payment | undefined>;

  // Bookings
  getBookings(): Promise<Booking[]>;
  getBookingsByDate(date: string): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private students: Map<string, Student>;
  private sessionsMap: Map<string, Session>;
  private progress: Map<string, StudentProgress>;
  private paymentsMap: Map<string, Payment>;
  private bookingsMap: Map<string, Booking>;

  constructor() {
    this.users = new Map();
    this.students = new Map();
    this.sessionsMap = new Map();
    this.progress = new Map();
    this.paymentsMap = new Map();
    this.bookingsMap = new Map();
    this.seedCurriculum();
    this.seedDemoData();
    this.seedBookings();
  }

  private seedCurriculum() {
    const curriculum: Omit<Session, "id">[] = [
      {
        sessionNumber: 1,
        title: "Welcome to AI: What Is It Really?",
        phase: "Foundations",
        description: "Understand what AI is (and isn't), explore real-world AI tools, and set up your digital workspace.",
        activities: "AI scavenger hunt (find 5 AI tools you already use), set up Google account + Gemini, first prompt engineering exercise",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 2,
        title: "How AI Thinks: Under the Hood",
        phase: "Foundations",
        description: "Learn how AI models process data, the basics of machine learning, and why AI makes mistakes.",
        activities: "Teachable Machine experiment, bias detection exercise, AI safety scenario discussion",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 3,
        title: "From Idea to Mini-Business",
        phase: "Critical Thinking",
        description: "Learn the entrepreneurial mindset: identifying problems, brainstorming solutions, and validating ideas.",
        activities: "Problem-solution mapping for your school/community, customer interview template, pitch your idea in 60 seconds",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 4,
        title: "AI Ethics & Safety in Practice",
        phase: "Critical Thinking",
        description: "Explore responsible AI use, data privacy, bias, and what it means to build ethically.",
        activities: "AI ethics case study, create your personal AI usage policy, debate: 'Should AI make important decisions?'",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 5,
        title: "Designing Your AI-Powered App",
        phase: "Technical Build",
        description: "Learn UI/UX basics, wireframing, and how to design a user-friendly application.",
        activities: "Paper wireframing your app, choose your no-code platform (Glide/Thunkable), set up your project",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 6,
        title: "Building with No-Code + AI (Part 1)",
        phase: "Technical Build",
        description: "Start building your app using no-code tools with AI integration.",
        activities: "Build core screens, connect data source, integrate first AI feature (chatbot/recommendation)",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 7,
        title: "Building with No-Code + AI (Part 2)",
        phase: "Technical Build",
        description: "Continue building: add advanced features, refine UI, and integrate AI-driven functionality.",
        activities: "Add notifications or recommendations, polish layout, connect external APIs or AI services",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 8,
        title: "Testing, Debugging & User Feedback",
        phase: "Technical Build",
        description: "Test your app with real users, gather feedback, fix bugs, and improve usability.",
        activities: "User testing with a classmate, feedback form creation, bug fix sprint, UI improvements based on feedback",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 9,
        title: "Advanced Features & AI Polish",
        phase: "Technical Build",
        description: "Add advanced AI features, optimize performance, and prepare your app for launch.",
        activities: "Add second AI feature (image recognition, text analysis, or data insights), optimize app speed, final functionality review",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 10,
        title: "Content, Branding & AI for Creativity",
        phase: "Launch Prep",
        description: "Create branding assets and marketing content using AI tools.",
        activities: "Generate logo concepts with AI, write copy with Gemini, create social media content plan",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 11,
        title: "Launch Strategy & Presentation Skills",
        phase: "Launch Prep",
        description: "Prepare your launch plan and practice presenting your innovation.",
        activities: "Build pitch deck, practice 5-minute presentation, peer feedback session",
        duration: "1.5-2 hours",
      },
      {
        sessionNumber: 12,
        title: "Demo Day: Present Your Innovation",
        phase: "Launch Prep",
        description: "Present your AI-powered project to an audience. Celebrate your journey and plan next steps.",
        activities: "Final presentation, Q&A, portfolio review, certificate ceremony, next steps planning",
        duration: "2 hours",
      },
    ];
    
    curriculum.forEach((s) => {
      const id = randomUUID();
      this.sessionsMap.set(id, { ...s, id });
    });
  }

  private seedDemoData() {
    // Add some demo students
    const demoStudents: Omit<Student, "id">[] = [
      {
        fullName: "Adaeze Okonkwo",
        email: "adaeze.o@school.ng",
        phone: "08012345678",
        age: 16,
        school: "Queens College Lagos",
        classLevel: "SSS 2",
        parentName: "Mrs. Chioma Okonkwo",
        parentPhone: "08098765432",
        parentEmail: "chioma.ok@gmail.com",
        track: "no-code",
        format: "online",
        status: "active",
        enrolledAt: "2026-03-01",
        notes: null,
      },
      {
        fullName: "Emeka Nnamdi",
        email: "emeka.n@school.ng",
        phone: "08087654321",
        age: 17,
        school: "King's College Lagos",
        classLevel: "SSS 3",
        parentName: "Mr. Chukwudi Nnamdi",
        parentPhone: "08076543210",
        parentEmail: "chukwudi.n@gmail.com",
        track: "no-code",
        format: "hybrid",
        status: "active",
        enrolledAt: "2026-03-05",
        notes: "Very interested in building a WAEC prep chatbot",
      },
      {
        fullName: "Fatima Abdullahi",
        email: "fatima.a@school.ng",
        phone: "08065432109",
        age: 15,
        school: "Federal Government Girls College",
        classLevel: "SSS 1",
        parentName: "Dr. Aisha Abdullahi",
        parentPhone: "08054321098",
        parentEmail: "aisha.abd@gmail.com",
        track: "no-code",
        format: "online",
        status: "pending",
        enrolledAt: "2026-03-18",
        notes: null,
      },
    ];

    demoStudents.forEach((s) => {
      const id = randomUUID();
      this.students.set(id, { ...s, id });
    });

    // Add demo payments
    const studentIds = Array.from(this.students.keys());
    const demoPayments: Omit<Payment, "id">[] = [
      {
        studentId: studentIds[0],
        amount: 75000,
        currency: "NGN",
        status: "paid",
        method: "bank_transfer",
        reference: "EDN-2026-001",
        paidAt: "2026-03-02",
        createdAt: "2026-03-01",
      },
      {
        studentId: studentIds[1],
        amount: 75000,
        currency: "NGN",
        status: "paid",
        method: "bank_transfer",
        reference: "EDN-2026-002",
        paidAt: "2026-03-06",
        createdAt: "2026-03-05",
      },
      {
        studentId: studentIds[2],
        amount: 75000,
        currency: "NGN",
        status: "pending",
        method: null,
        reference: null,
        paidAt: null,
        createdAt: "2026-03-18",
      },
    ];

    demoPayments.forEach((p) => {
      const id = randomUUID();
      this.paymentsMap.set(id, { ...p, id });
    });

    // Add some progress for active students
    const sessionIds = Array.from(this.sessionsMap.keys());
    // Adaeze completed sessions 1-4
    for (let i = 0; i < 4; i++) {
      const id = randomUUID();
      this.progress.set(id, {
        id,
        studentId: studentIds[0],
        sessionId: sessionIds[i],
        status: "completed",
        completedAt: `2026-03-${String(3 + i * 3).padStart(2, "0")}`,
        notes: null,
      });
    }
    // Adaeze in-progress on session 5
    const id5 = randomUUID();
    this.progress.set(id5, {
      id: id5,
      studentId: studentIds[0],
      sessionId: sessionIds[4],
      status: "in-progress",
      completedAt: null,
      notes: null,
    });

    // Emeka completed sessions 1-2
    for (let i = 0; i < 2; i++) {
      const id = randomUUID();
      this.progress.set(id, {
        id,
        studentId: studentIds[1],
        sessionId: sessionIds[i],
        status: "completed",
        completedAt: `2026-03-${String(7 + i * 3).padStart(2, "0")}`,
        notes: null,
      });
    }
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Students
  async getStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = { ...insertStudent, id };
    this.students.set(id, student);
    return student;
  }

  async updateStudentStatus(id: string, status: string): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;
    const updated = { ...student, status };
    this.students.set(id, updated);
    return updated;
  }

  // Sessions
  async getSessions(): Promise<Session[]> {
    return Array.from(this.sessionsMap.values()).sort((a, b) => a.sessionNumber - b.sessionNumber);
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessionsMap.get(id);
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { ...insertSession, id };
    this.sessionsMap.set(id, session);
    return session;
  }

  // Progress
  async getProgressByStudent(studentId: string): Promise<StudentProgress[]> {
    return Array.from(this.progress.values()).filter((p) => p.studentId === studentId);
  }

  async updateProgress(insertProgress: InsertProgress): Promise<StudentProgress> {
    // Find existing or create
    const existing = Array.from(this.progress.values()).find(
      (p) => p.studentId === insertProgress.studentId && p.sessionId === insertProgress.sessionId
    );
    if (existing) {
      const updated: StudentProgress = { ...existing, ...insertProgress };
      this.progress.set(existing.id, updated);
      return updated;
    }
    const id = randomUUID();
    const progress: StudentProgress = { ...insertProgress, id };
    this.progress.set(id, progress);
    return progress;
  }

  // Payments
  async getPayments(): Promise<Payment[]> {
    return Array.from(this.paymentsMap.values());
  }

  async getPaymentsByStudent(studentId: string): Promise<Payment[]> {
    return Array.from(this.paymentsMap.values()).filter((p) => p.studentId === studentId);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { ...insertPayment, id };
    this.paymentsMap.set(id, payment);
    return payment;
  }

  async updatePaymentStatus(id: string, status: string, reference?: string): Promise<Payment | undefined> {
    const payment = this.paymentsMap.get(id);
    if (!payment) return undefined;
    const updated = {
      ...payment,
      status,
      reference: reference || payment.reference,
      paidAt: status === "paid" ? new Date().toISOString().split("T")[0] : payment.paidAt,
    };
    this.paymentsMap.set(id, updated);
    return updated;
  }

  // Bookings
  private seedBookings() {
    const demoBookings: Omit<Booking, "id">[] = [
      {
        studentName: "Adaeze Okonkwo",
        studentEmail: "adaeze.o@school.ng",
        studentPhone: "08012345678",
        date: "2026-03-22",
        timeSlot: "10:00 AM",
        sessionType: "mentorship",
        notes: "Session 5 - Designing Your AI App",
        status: "confirmed",
        createdAt: "2026-03-19",
      },
      {
        studentName: "Emeka Nnamdi",
        studentEmail: "emeka.n@school.ng",
        studentPhone: "08087654321",
        date: "2026-03-22",
        timeSlot: "2:00 PM",
        sessionType: "mentorship",
        notes: "Session 3 - From Idea to Mini-Business",
        status: "confirmed",
        createdAt: "2026-03-19",
      },
      {
        studentName: "Fatima Abdullahi",
        studentEmail: "fatima.a@school.ng",
        studentPhone: "08065432109",
        date: "2026-03-24",
        timeSlot: "11:00 AM",
        sessionType: "intro_call",
        notes: "Introductory call - orientation",
        status: "pending",
        createdAt: "2026-03-19",
      },
    ];
    demoBookings.forEach((b) => {
      const id = randomUUID();
      this.bookingsMap.set(id, { ...b, id });
    });
  }

  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookingsMap.values()).sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
  }

  async getBookingsByDate(date: string): Promise<Booking[]> {
    return Array.from(this.bookingsMap.values())
      .filter((b) => b.date === date)
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = { ...insertBooking, id };
    this.bookingsMap.set(id, booking);
    return booking;
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const booking = this.bookingsMap.get(id);
    if (!booking) return undefined;
    const updated = { ...booking, status };
    this.bookingsMap.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
