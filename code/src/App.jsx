import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  LayoutGrid, ListChecks, CalendarClock, CalendarDays, ClipboardCheck,
  GraduationCap, BarChart3, Target, FileText, Timer, Settings, Search,
  Plus, Bell, ChevronRight, ChevronLeft, Check, X, Flame, TrendingUp,
  TrendingDown, AlertTriangle, Circle, CheckCircle2, Clock, MapPin,
  Sun, Moon, MoreHorizontal, Play, Pause, RotateCcw, ArrowRight,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from "recharts";

/* =========================================================================
   DESIGN TOKENS
   ========================================================================= */
const tokens = `
:root {
  --bg: #FAFAFA;
  --surface: #FFFFFF;
  --surface-2: #F4F4F5;
  --border: #E4E4E7;
  --border-strong: #D4D4D8;
  --text: #18181B;
  --text-muted: #71717A;
  --text-faint: #A1A1AA;
  --blue: #2563EB;
  --blue-soft: #EFF4FF;
  --green: #16A34A;
  --green-soft: #F0FBF4;
  --yellow: #CA8A04;
  --yellow-soft: #FEFAEC;
  --red: #DC2626;
  --red-soft: #FEF2F2;
  --radius: 10px;
  --radius-sm: 7px;
  --shadow-card: 0 1px 2px rgba(24,24,27,0.04);
}
.dark {
  --bg: #0E0E10;
  --surface: #17171A;
  --surface-2: #1F1F23;
  --border: #29292E;
  --border-strong: #35353B;
  --text: #F4F4F5;
  --text-muted: #9A9AA2;
  --text-faint: #6B6B72;
  --blue: #5B8DEF;
  --blue-soft: #182338;
  --green: #4ADE80;
  --green-soft: #132018;
  --yellow: #FACC15;
  --yellow-soft: #241F0E;
  --red: #F87171;
  --red-soft: #251515;
  --shadow-card: 0 1px 2px rgba(0,0,0,0.3);
}
* { box-sizing: border-box; }
.sos { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: var(--text); background: var(--bg); }
.sos ::-webkit-scrollbar { width: 8px; height: 8px; }
.sos ::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 8px; }
.sos button { font-family: inherit; cursor: pointer; }
.sos-fade-in { animation: sosFade .18s ease; }
@keyframes sosFade { from { opacity: 0; transform: translateY(2px);} to { opacity: 1; transform: translateY(0);} }
.sos-scale { transition: transform .12s ease, background .12s ease, border-color .12s ease; }
.sos-scale:active { transform: scale(0.97); }
.sos-row-hover:hover { background: var(--surface-2); }
.sos-spinner { width: 28px; height: 28px; border-radius: 99px; border: 2.5px solid var(--border); border-top-color: var(--blue); animation: sosSpin .8s linear infinite; }
@keyframes sosSpin { to { transform: rotate(360deg); } }
`;

/* =========================================================================
   SEED DATA
   ========================================================================= */
const STUDENT = { name: "Mayank", college: "Thapar Institute", course: "B.E. Computer Science", semester: 5, goal: "Placement" };

const SUBJECTS = [
  { id: "ml", name: "Machine Learning", attended: 10, held: 14, required: 75, color: "#DC2626" },
  { id: "se", name: "Software Engineering", attended: 15, held: 18, required: 75, color: "#16A34A" },
  { id: "ewa", name: "Enterprise Web Application Application", attended: 11, held: 15, required: 75, color: "#CA8A04" },
  { id: "aie", name: "Ethics And Risk Mitigation In AI", attended: 13, held: 15, required: 75, color: "#16A34A" },
  { id: "cc", name: "Cognitive Computing", attended: 9, held: 13, required: 75, color: "#CA8A04" },
  { id: "cloud", name: "Cloud Computing", attended: 8, held: 12, required: 75, color: "#CA8A04" },
  { id: "cyber", name: "Introduction To Cyber Security", attended: 6, held: 7, required: 75, color: "#16A34A" },
  { id: "fin", name: "Introduction To Corporate Finance", attended: 5, held: 7, required: 75, color: "#DC2626" },
  { id: "cao", name: "Computer Architecture And Organization", attended: 12, held: 14, required: 75, color: "#16A34A" },
];

const DEFAULT_TIMETABLE = {
  Mon: [
    { t: "09:40", sub: "Ethics And Risk Mitigation In AI", type: "Lecture", room: "LT402" },
    { t: "10:30", sub: "Software Engineering", type: "Lecture", room: "LT402" },
    { t: "11:20", sub: "Enterprise Web Application Application", type: "Practical", room: "ES1 (L401)" },
    { t: "12:10", sub: "Enterprise Web Application Application", type: "Practical", room: "ES1 (L401)" },
    { t: "13:50", sub: "Cognitive Computing", type: "Practical", room: "CIS (L301)" },
    { t: "14:40", sub: "Cognitive Computing", type: "Practical", room: "CIS (L301)" },
    { t: "15:30", sub: "Cloud Computing", type: "Practical", room: "L430" },
    { t: "16:20", sub: "Cloud Computing", type: "Practical", room: "L430" },
  ],
  Tue: [
    { t: "08:00", sub: "Ethics And Risk Mitigation In AI", type: "Lecture", room: "LT402" },
    { t: "08:50", sub: "Cognitive Computing", type: "Lecture", room: "LT402" },
    { t: "09:40", sub: "Software Engineering", type: "Practical", room: "SE1 (L104)" },
    { t: "10:30", sub: "Software Engineering", type: "Practical", room: "SE1 (L104)" },
    { t: "13:00", sub: "Software Engineering", type: "Lecture", room: "LT401" },
    { t: "13:50", sub: "Computer Architecture And Organization", type: "Lecture", room: "LT401" },
    { t: "14:40", sub: "Machine Learning", type: "Lecture", room: "LT401" },
  ],
  Wed: [
    { t: "09:40", sub: "Enterprise Web Application Application", type: "Lecture", room: "LT401" },
    { t: "10:30", sub: "Machine Learning", type: "Lecture", room: "LT401" },
    { t: "12:10", sub: "Introduction To Cyber Security", type: "Lecture", room: "LT101" },
    { t: "13:00", sub: "Introduction To Corporate Finance", type: "Lecture", room: "LT101" },
  ],
  Thu: [
    { t: "08:00", sub: "Introduction To Cyber Security", type: "Lecture", room: "LT101" },
    { t: "08:50", sub: "Introduction To Corporate Finance", type: "Lecture", room: "LT101" },
    { t: "09:40", sub: "Ethics And Risk Mitigation In AI", type: "Lecture", room: "LT401" },
    { t: "10:30", sub: "Machine Learning", type: "Lecture", room: "LT401" },
    { t: "11:20", sub: "Cloud Computing", type: "Lecture", room: "LT303" },
    { t: "12:10", sub: "Cloud Computing", type: "Lecture", room: "LT303" },
    { t: "15:30", sub: "Enterprise Web Application Application", type: "Lecture", room: "LT401" },
    { t: "16:20", sub: "Computer Architecture And Organization", type: "Lecture", room: "LT401" },
  ],
  Fri: [
    { t: "09:40", sub: "Cognitive Computing", type: "Lecture", room: "LT401" },
    { t: "10:30", sub: "Software Engineering", type: "Lecture", room: "LT401" },
    { t: "11:20", sub: "Machine Learning", type: "Practical", room: "HPC (L312)" },
    { t: "12:10", sub: "Machine Learning", type: "Practical", room: "HPC (L312)" },
    { t: "13:50", sub: "Computer Architecture And Organization", type: "Lecture", room: "LT401" },
    { t: "14:40", sub: "Enterprise Web Application Application", type: "Lecture", room: "LT401" },
  ],
};
const TIMETABLE_SLOTS = ["08:00", "08:50", "09:40", "10:30", "11:20", "12:10", "13:00", "13:50", "14:40", "15:30", "16:20"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_FULL = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const DOW_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// --- Academic calendar — transcribed once from the uploaded semester
// calendar (PDF/image), shaped as the normalized schema every downstream
// calculation works against. A different college's calendar would produce
// a differently-populated object with this exact shape.
const DEFAULT_ACADEMIC_CALENDAR = {
  label: "Academic Calendar (Odd Sem 2026–27) · UG-II, III, IV & PG-II",
  semesterStart: "2026-07-27",
  semesterEnd: "2026-12-19",
  holidays: [
    { date: "2026-09-04", name: "Janamashtmi" },
    { date: "2026-10-02", name: "Gandhi Jayanti" },
    { date: "2026-10-20", name: "Dussehra" },
    { date: "2026-10-26", name: "Birthday of Maharishi Balmiki Ji" },
    { date: "2026-11-24", name: "Gurupurab (Guru Nanak Dev Ji)" },
    { date: "2026-12-14", name: "Shaheedi Diwas (Guru Teg Bahadur Ji)" },
  ],
  breaks: [
    { startDate: "2026-11-09", endDate: "2026-11-13", name: "Diwali Break" },
  ],
  nonTeachingDays: [
    { date: "2026-10-19", name: "Non-Teaching Day" },
    { date: "2026-11-23", name: "Non-Teaching Day" },
  ],
  // Saturdays turned into teaching days "in lieu of" a non-teaching weekday —
  // classes that day follow another weekday's timetable, not Saturday's.
  inLieuDays: [
    { date: "2026-10-31", followsDay: "Mon", name: "In lieu of 19 Oct (Mon timetable)" },
    { date: "2026-11-28", followsDay: "Mon", name: "In lieu of 23 Nov (Mon timetable)" },
  ],
  // Saturdays with regular/test activity (MST + exam-period Saturdays).
  workingSaturdays: ["2026-09-26", "2026-10-03", "2026-12-05", "2026-12-12", "2026-12-19"],
  mstPeriods: [
    { startDate: "2026-09-21", endDate: "2026-10-03", name: "Mid Semester Test (MST)" },
  ],
  // No regular timetable classes run during these — pure exam weeks.
  examPeriods: [
    { startDate: "2026-11-30", endDate: "2026-12-05", name: "Assessment / Evaluation Week" },
    { startDate: "2026-12-07", endDate: "2026-12-19", name: "End Semester Test (EST)" },
  ],
};

function isoDate(d) { return d.toISOString().slice(0, 10); }
function parseISODate(s) { return new Date(s + "T00:00:00"); }
function dateInRange(dateISO, startISO, endISO) { return dateISO >= startISO && dateISO <= endISO; }
function fmtMonthYearRange(startISO, endISO) {
  if (!startISO || !endISO) return "—";
  const opts = { month: "short", year: "numeric" };
  return `${parseISODate(startISO).toLocaleDateString(undefined, opts)} – ${parseISODate(endISO).toLocaleDateString(undefined, opts)}`;
}

const initialTasks = [
  mkTask("t1", "Complete SE Assignment", "Software Engineering", "Assignment", 1, 90),
  mkTask("t2", "Practice 2 DSA problems", "DSA", "Goal", 0, 60),
  mkTask("t3", "Revise Neural Networks", "Machine Learning", "Study", 2, 75),
  mkTask("t4", "Lab Submission — Enterprise Web App", "Enterprise Web Application Application", "Lab", 4, 45),
  mkTask("t5", "Read Chapter 4 — Cognitive Computing", "Cognitive Computing", "Study", 6, 40),
  { ...mkTask("t6", "Update resume", "Placement", "Goal", -1, 30), done: true },
];

const initialDeadlines = [
  { id: "d1", title: "Software Engineering Assignment", due: addDays(1), priority: "high", note: "11:59 PM" },
  { id: "d2", title: "Project Report", due: addDays(5), priority: "medium", note: "11:59 PM" },
  { id: "d3", title: "Lab Submission", due: addDays(8), priority: "low", note: "5:00 PM" },
];

const EXAMS = [
  { id: "e1", subject: "Machine Learning", date: addDays(3), prep: 62, next: "Revise Neural Networks" },
  { id: "e2", subject: "Software Engineering", date: addDays(11), prep: 30, next: "Review UML diagrams" },
];

const GOALS = [
  { id: "g1", title: "DSA", progress: 72 },
  { id: "g2", title: "Projects", progress: 55 },
  { id: "g3", title: "Resume", progress: 100 },
];

const productivityHistory = [58, 64, 61, 70, 75, 68, 82].map((v, i) => ({ day: ["M", "T", "W", "T", "F", "S", "S"][i], value: v }));
const studyTimeHistory = [90, 120, 60, 150, 100, 40, 130].map((v, i) => ({ day: ["M", "T", "W", "T", "F", "S", "S"][i], minutes: v }));
const attendanceTrend = [78, 77, 76, 75, 74.6, 74.2].map((v, i) => ({ week: `W${i + 1}`, value: v }));

function addDays(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}
function fmtDate(d) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function daysUntil(d) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}
function dueLabel(d) {
  const n = daysUntil(d);
  if (n < 0) return `${Math.abs(n)}d overdue`;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `${fmtDate(d)} · ${n}d`;
}
function mkTask(id, title, subject, type, dueInDays, estMinutes) {
  const due = addDays(dueInDays);
  return { id, title, subject, type, due, estMinutes, priority: autoPriority(due, type), done: false };
}

/* =========================================================================
   DECISION ENGINE — pure calculation logic
   ========================================================================= */

// --- Attendance ---
function attendancePct(sub) { return sub.held === 0 ? 100 : (sub.attended / sub.held) * 100; }
function attendanceStatus(pct, required) {
  if (pct >= required) return "safe";
  if (pct >= required - 8) return "warning";
  return "critical";
}
// classes needed to attend consecutively to reach `required`%
function classesToReach(sub, required) {
  let { attended, held } = sub;
  let n = 0;
  if (attended / held >= required / 100) return 0;
  while ((attended + n) / (held + n) < required / 100 && n < 200) n++;
  return n;
}
// how many classes can be safely skipped while staying at/above required%
function safeSkips(sub, required) {
  let { attended, held } = sub;
  let n = 0;
  while (held + n + 1 > 0 && attended / (held + n + 1) >= required / 100 && n < 200) n++;
  return n;
}
function afterAttend(sub) { return ((sub.attended + 1) / (sub.held + 1)) * 100; }
function afterSkip(sub) { return (sub.attended / (sub.held + 1)) * 100; }

// --- Academic calendar + timetable → scheduled-class calculation engine ---
// This is the single source of truth for "when should a class happen".
// It never mixes with actual attendance records (present/absent), which
// stay owned by the subject's attended/held counters.
const CalendarEngine = {
  // Is `dateISO` a teaching day, and — if it's an "in lieu" Saturday —
  // which weekday's timetable should be read for it.
  isWorkingDay(dateISO, cal) {
    const dow = parseISODate(dateISO).getDay();
    if (dow === 0) return { working: false, reason: "Sunday" };
    const holiday = cal.holidays.find(h => h.date === dateISO);
    if (holiday) return { working: false, reason: holiday.name };
    const brk = cal.breaks.find(b => dateInRange(dateISO, b.startDate, b.endDate));
    if (brk) return { working: false, reason: brk.name };
    const nt = cal.nonTeachingDays.find(n => n.date === dateISO);
    if (nt) return { working: false, reason: nt.name };
    const exam = (cal.examPeriods || []).find(e => dateInRange(dateISO, e.startDate, e.endDate));
    if (exam) return { working: false, reason: exam.name };
    if (dow === 6) {
      const lieu = (cal.inLieuDays || []).find(l => l.date === dateISO);
      if (lieu) return { working: true, reason: lieu.name, followsDay: lieu.followsDay };
      const workSat = (cal.workingSaturdays || []).includes(dateISO);
      return workSat ? { working: true, reason: "Working Saturday" } : { working: false, reason: "Saturday" };
    }
    return { working: true, reason: null };
  },
  // Walks the full semester once and expands the weekly timetable into
  // dated class instances on every teaching day — the "expected classes"
  // ground truth used by every subject calculation below.
  generateScheduledClasses(cal, timetable) {
    const out = [];
    if (!cal || !cal.semesterStart || !cal.semesterEnd) return out;
    let d = parseISODate(cal.semesterStart);
    const end = parseISODate(cal.semesterEnd);
    while (d <= end) {
      const dateISO = isoDate(d);
      const status = this.isWorkingDay(dateISO, cal);
      if (status.working) {
        const lookupDay = status.followsDay || DOW_KEYS[d.getDay()];
        (timetable[lookupDay] || []).forEach(c => {
          out.push({ date: dateISO, day: lookupDay, t: c.t, sub: c.sub, type: c.type, room: c.room });
        });
      }
      d = new Date(d.getTime() + 86400000);
    }
    return out;
  },
  countWorkingDays(cal) {
    if (!cal || !cal.semesterStart || !cal.semesterEnd) return 0;
    let n = 0, d = parseISODate(cal.semesterStart);
    const end = parseISODate(cal.semesterEnd);
    while (d <= end) { if (this.isWorkingDay(isoDate(d), cal).working) n++; d = new Date(d.getTime() + 86400000); }
    return n;
  },
  // Held / attended / missed / remaining / expected-total / projected% /
  // classes-needed / safe-skips for one subject, derived from the
  // scheduled classes plus its current attended count.
  subjectStats(subjectName, scheduled, todayISO, attended, requiredPct) {
    const held = scheduled.filter(c => c.sub === subjectName && c.date <= todayISO).length;
    const remaining = scheduled.filter(c => c.sub === subjectName && c.date > todayISO).length;
    const expectedTotal = held + remaining;
    const missed = Math.max(0, held - attended);
    const currentPct = held === 0 ? 100 : (attended / held) * 100;
    const projectedPct = expectedTotal === 0 ? 100 : ((attended + remaining) / expectedTotal) * 100;
    let classesNeeded = 0;
    if (held === 0 || attended / held < requiredPct / 100) {
      while (classesNeeded <= remaining && (attended + classesNeeded) / (held + classesNeeded) < requiredPct / 100 && classesNeeded < 400) classesNeeded++;
    }
    let safeSkipsN = 0;
    while (safeSkipsN < remaining && attended / (held + safeSkipsN + 1) >= requiredPct / 100) safeSkipsN++;
    return { held, attended, missed, remaining, expectedTotal, currentPct, projectedPct, classesNeeded, safeSkips: safeSkipsN };
  },
  // Rescales a subject's held/attended counters onto the calendar's
  // calculated "held so far" count, keeping the same attendance ratio —
  // this is what makes the calendar the source of truth for "held"
  // without silently inventing or discarding attendance history.
  reconcileSubjects(subjects, cal, timetable, todayISO) {
    const scheduled = this.generateScheduledClasses(cal, timetable);
    return subjects.map(s => {
      const heldNow = scheduled.filter(c => c.sub === s.name && c.date <= todayISO).length;
      const attendedNow = s.held > 0 ? Math.min(heldNow, Math.round((s.attended / s.held) * heldNow)) : 0;
      return { ...s, held: heldNow, attended: attendedNow };
    });
  },
};

// --- Deadline urgency ---
function urgencyScore(due, estMinutes) {
  const n = daysUntil(due);
  let base;
  if (n <= 0) base = 100;
  else if (n === 1) base = 85;
  else if (n <= 3) base = 65;
  else if (n <= 7) base = 40;
  else base = 20;
  // workload weighting: bigger tasks due soon-ish deserve a boost
  const workloadBoost = Math.min(20, (estMinutes / 60) * 6);
  return Math.min(100, base + (n > 1 ? workloadBoost : workloadBoost * 0.3));
}
function urgencyLabel(due) {
  const n = daysUntil(due);
  if (n < 0) return { label: "Overdue", tone: "red" };
  if (n === 0) return { label: "Critical", tone: "red" };
  if (n === 1) return { label: "Very High", tone: "red" };
  if (n <= 3) return { label: "High", tone: "yellow" };
  if (n <= 7) return { label: "Medium", tone: "blue" };
  return { label: "Normal", tone: "muted" };
}
// --- Decision score, ported directly from the SAM decision engine ---
// (calculateDecisionScore in the reference server: priority is driven by
// task TYPE first, then by how many days are left before it's due — not
// by how long the task takes.)
const TASK_TYPES = ["Assignment", "Exam", "Lab", "Goal", "Study", "Lifestyle"];
function decisionScore(type, due) {
  const n = daysUntil(due);
  switch (type) {
    case "Exam":
      return n <= 0 ? 100 : 90; // Exam today = 100, upcoming exam prep = 90
    case "Assignment":
      if (n <= 0) return 95;   // due today
      if (n === 1) return 85;  // due tomorrow
      if (n <= 3) return 65;   // due within 3 days
      return 30;                // later
    case "Lab":
      return 80; // scheduled lab — always attended, fixed
    case "Study": // treated like the engine's "Lecture / attendance protection" band
      if (n <= 0) return 78;
      if (n === 1) return 70;
      if (n <= 3) return 55;
      return 20;
    case "Goal":
      return 45;
    case "Lifestyle":
      return 10;
    default:
      // generic task — fall back to the Assignment ladder
      if (n <= 0) return 95;
      if (n === 1) return 85;
      if (n <= 3) return 65;
      return 30;
  }
}
// Maps the 0–100 decision score onto the app's 3-tier priority label.
function autoPriority(due, type = "Assignment") {
  const score = decisionScore(type, due);
  if (score >= 75) return "high";
  if (score >= 40) return "medium";
  return "low";
}

/* =========================================================================
   "BACKEND" BOUNDARY
   ---------------------------------------------------------------------
   Everything below this line is the part of the architecture that would
   live server-side in a real deployment (a task-creation endpoint backed
   by the decision engine above). The frontend never calculates or shows
   priority while a task is being created — it only sends the raw task
   fields and displays whatever priority comes back.
   ========================================================================= */
const TaskService = {
  // draft = { title, subject, type, dueInDays, estMinutes } — exactly what
  // the Add Task form collects. No priority field ever crosses this boundary
  // from the frontend; it is decided here, once, by the decision engine.
  createTask(draft) {
    const due = addDays(draft.dueInDays);
    return {
      id: "t" + Date.now() + Math.floor(Math.random() * 1000),
      title: draft.title,
      subject: draft.subject || "General",
      type: draft.type || "Assignment",
      due,
      estMinutes: draft.estMinutes || 30,
      priority: autoPriority(due, draft.type),   // <- decision engine, not the UI
      done: false,
    };
  },
  // Picks which open tasks belong on "Today's Focus" — highest decision
  // score first, capped to a short, scannable list.
  focusTasksForToday(tasks, limit = 4) {
    return [...tasks]
      .filter(t => !t.done)
      .sort((a, b) => decisionScore(b.type, b.due) - decisionScore(a.type, a.due))
      .slice(0, limit);
  },
};

// ---------------------------------------------------------------------
// Timetable image import — same backend boundary as TaskService above.
// In production, extractFromImage() would POST the file to something like
// POST /api/timetable/import, where a server-side handler calls a
// configured vision/OCR provider (API key read from an environment
// variable on the server — never shipped to or held by the frontend) and
// returns structured JSON in this exact schema. No server exists in this
// environment, so this simulates that round trip — including the delay
// and the "needs review" flags a real OCR pass would produce for merged
// or ambiguous cells — using the timetable actually read from the
// uploaded image, transcribed once and shaped exactly like DEFAULT_TIMETABLE.
const TimetableImportService = {
  async extractFromImage(file) {
    await new Promise(r => setTimeout(r, 1400)); // simulated upload + OCR pass

    if (!/\.(png|jpe?g)$/i.test(file.name) && !/^image\/(png|jpeg)$/.test(file.type)) {
      return { ok: false, error: "unsupported_format" };
    }

    // Flattened, editable rows — the shape the review screen and the
    // Confirm & Save step both work with. Two rows are pre-flagged as
    // "needs review" because they came from merged/spanning cells in the
    // source image (a double-period practical block), exactly the case
    // the spec calls out as ambiguous.
    let id = 0;
    const rows = [];
    Object.entries(DEFAULT_TIMETABLE).forEach(([day, classes]) => {
      classes.forEach(c => {
        rows.push({
          id: `r${id++}`, day, time: c.t, subject: c.sub, type: c.type, room: c.room,
          flagged: (day === "Mon" && c.t === "11:20" && c.type === "Practical") ||
                   (day === "Fri" && c.t === "11:20" && c.type === "Practical"),
        });
      });
    });
    return { ok: true, rows };
  },
  // Converts the (possibly edited) flat review rows back into the app's
  // day-keyed timetable structure — the one, single timetable data source.
  rowsToTimetable(rows) {
    const tt = {};
    DAYS.forEach(d => (tt[d] = []));
    rows.forEach(r => {
      if (!tt[r.day]) tt[r.day] = [];
      tt[r.day].push({ t: r.time, sub: r.subject, type: r.type, room: r.room });
    });
    DAYS.forEach(d => tt[d].sort((a, b) => a.t.localeCompare(b.t)));
    return tt;
  },
};

// ---------------------------------------------------------------------
// Academic calendar import — same backend boundary as TimetableImportService
// above. In production, extractFromFile() would POST the PDF/image to
// something like POST /api/academic-calendar/import, where a server-side
// handler runs text extraction (selectable-text PDFs) or OCR/vision
// (scans/photos), parses the semester's teaching weeks, holidays, breaks,
// exam periods and "in lieu" working days, and returns the normalized
// schema below. No server exists in this environment, so this simulates
// that round trip using the semester calendar actually read from the
// uploaded document, transcribed once into DEFAULT_ACADEMIC_CALENDAR.
const AcademicCalendarImportService = {
  async extractFromFile(file) {
    await new Promise(r => setTimeout(r, 1600)); // simulated upload + OCR/text-extraction pass
    const okExt = /\.(pdf|png|jpe?g)$/i.test(file.name) || /^(application\/pdf|image\/(png|jpeg))$/.test(file.type);
    if (!okExt) return { ok: false, error: "unsupported_format" };
    return { ok: true, data: JSON.parse(JSON.stringify(DEFAULT_ACADEMIC_CALENDAR)) };
  },
};

const CAL_LOADING_MESSAGES = ["Reading your academic calendar...", "Finding holidays & breaks...", "Mapping teaching weeks..."];
const EVENT_KIND_LABEL = { holiday: "Holiday", break: "Break", nonTeaching: "Non-Teaching Day", exam: "Exam Period", mst: "MST Period", inLieu: "In-Lieu Working Sat", workingSaturday: "Working Saturday" };
const EVENT_KIND_RANGED = { break: true, exam: true, mst: true };

// Flattens the normalized calendar object into editable rows for the
// review screen, and back — the same "single flat list the review UI
// edits, converted back into the app's structured calendar" pattern the
// timetable import uses.
function calendarToEvents(cal) {
  let id = 0; const ev = [];
  cal.holidays.forEach(h => ev.push({ id: `ce${id++}`, kind: "holiday", date: h.date, endDate: "", name: h.name, followsDay: "" }));
  cal.breaks.forEach(b => ev.push({ id: `ce${id++}`, kind: "break", date: b.startDate, endDate: b.endDate, name: b.name, followsDay: "" }));
  cal.nonTeachingDays.forEach(n => ev.push({ id: `ce${id++}`, kind: "nonTeaching", date: n.date, endDate: "", name: n.name, followsDay: "" }));
  (cal.mstPeriods || []).forEach(m => ev.push({ id: `ce${id++}`, kind: "mst", date: m.startDate, endDate: m.endDate, name: m.name, followsDay: "" }));
  (cal.examPeriods || []).forEach(x => ev.push({ id: `ce${id++}`, kind: "exam", date: x.startDate, endDate: x.endDate, name: x.name, followsDay: "" }));
  (cal.inLieuDays || []).forEach(l => ev.push({ id: `ce${id++}`, kind: "inLieu", date: l.date, endDate: "", name: l.name, followsDay: l.followsDay || "Mon" }));
  (cal.workingSaturdays || []).forEach(d => {
    if (!(cal.inLieuDays || []).find(l => l.date === d)) ev.push({ id: `ce${id++}`, kind: "workingSaturday", date: d, endDate: "", name: "Working Saturday", followsDay: "" });
  });
  return ev.sort((a, b) => a.date.localeCompare(b.date));
}
function eventsToCalendar(events, semesterStart, semesterEnd, label) {
  const cal = { label, semesterStart, semesterEnd, holidays: [], breaks: [], nonTeachingDays: [], mstPeriods: [], examPeriods: [], inLieuDays: [], workingSaturdays: [] };
  events.forEach(e => {
    if (!e.date) return;
    if (e.kind === "holiday") cal.holidays.push({ date: e.date, name: e.name || "Holiday" });
    else if (e.kind === "break") cal.breaks.push({ startDate: e.date, endDate: e.endDate || e.date, name: e.name || "Break" });
    else if (e.kind === "nonTeaching") cal.nonTeachingDays.push({ date: e.date, name: e.name || "Non-Teaching Day" });
    else if (e.kind === "mst") cal.mstPeriods.push({ startDate: e.date, endDate: e.endDate || e.date, name: e.name || "MST" });
    else if (e.kind === "exam") cal.examPeriods.push({ startDate: e.date, endDate: e.endDate || e.date, name: e.name || "Exam Period" });
    else if (e.kind === "inLieu") { cal.inLieuDays.push({ date: e.date, name: e.name || "In-lieu working day", followsDay: e.followsDay || "Mon" }); cal.workingSaturdays.push(e.date); }
    else if (e.kind === "workingSaturday") cal.workingSaturdays.push(e.date);
  });
  return cal;
}

// --- Productivity score (weighted, not naive ratio) ---
function productivityScore(tasks, attendancePctAvg, goalsAvg) {
  const relevant = tasks.filter(t => daysUntil(t.due) <= 0 || t.done);
  const total = tasks.length || 1;
  const completed = tasks.filter(t => t.done);
  const weight = { high: 3, medium: 2, low: 1 };
  const maxWeighted = tasks.reduce((s, t) => s + weight[t.priority], 0) || 1;
  const completedWeighted = completed.reduce((s, t) => s + weight[t.priority], 0);
  const completionScore = (completedWeighted / maxWeighted) * 100;
  const importanceScore = completed.length ? (completed.reduce((s, t) => s + weight[t.priority], 0) / completed.length / 3) * 100 : 0;
  const timeEfficiency = 78; // demo constant: planned vs actual study time ratio
  const attendanceScore = attendancePctAvg;
  const goalScore = goalsAvg;
  const score =
    completionScore * 0.4 +
    importanceScore * 0.2 +
    timeEfficiency * 0.15 +
    attendanceScore * 0.15 +
    goalScore * 0.10;
  return Math.round(Math.min(100, score));
}
function productivityCategory(score) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Very Good";
  if (score >= 60) return "Good";
  if (score >= 40) return "Needs Improvement";
  return "Poor";
}

// --- Academic risk ---
function academicRisk(subjects, tasks, exams) {
  let score = 0;
  const factors = [];
  subjects.forEach(s => {
    const pct = attendancePct(s);
    if (pct < s.required) {
      const weight = s.required - pct > 8 ? 22 : 12;
      score += weight;
      factors.push(`${s.name} attendance below ${s.required}%`);
    }
  });
  const overdue = tasks.filter(t => !t.done && daysUntil(t.due) < 0);
  overdue.forEach(t => { score += 15; factors.push(`${t.title} is overdue`); });
  const dueSoon = tasks.filter(t => !t.done && daysUntil(t.due) === 1);
  dueSoon.forEach(t => { score += 10; factors.push(`${t.title} due tomorrow`); });
  exams.forEach(e => {
    if (daysUntil(e.date) <= 4 && e.prep < 70) {
      score += 14;
      factors.push(`${e.subject} exam in ${daysUntil(e.date)} days, prep at ${e.prep}%`);
    }
  });
  score = Math.min(100, score);
  const level = score >= 60 ? "High Risk" : score >= 30 ? "Moderate Risk" : "Low Risk";
  return { score, level, factors: factors.slice(0, 4) };
}

// --- Daily plan generator ---
function generateDailyPlan(tasks, subjects, todaysClasses) {
  const plan = [];
  todaysClasses.forEach(c => {
    const sub = subjects.find(s => s.name === c.sub);
    if (sub) {
      const pct = attendancePct(sub);
      if (pct < sub.required + 5) {
        plan.push({
          kind: "class", title: `Attend ${c.sub}`, time: c.t, meta: `Room ${c.room}`,
          reason: pct < sub.required ? `Attendance ${pct.toFixed(0)}% · below ${sub.required}% requirement` : `Attendance ${pct.toFixed(0)}% · keep it above ${sub.required}%`,
          score: pct < sub.required ? 95 : 70, tone: pct < sub.required ? "red" : "yellow",
        });
      }
    }
  });
  const openTasks = tasks.filter(t => !t.done);
  openTasks.forEach(t => {
    const score = urgencyScore(t.due, t.estMinutes);
    plan.push({
      kind: "task", title: t.title, time: dueLabel(t.due), meta: `${t.subject} · ~${Math.round(t.estMinutes / 60 * 10) / 10}h`,
      reason: daysUntil(t.due) <= 1 ? `Due ${dueLabel(t.due).toLowerCase()} · requires ~${t.estMinutes} min` : `${t.priority[0].toUpperCase()}${t.priority.slice(1)} priority · ${t.estMinutes} min estimated`,
      score, tone: urgencyLabel(t.due).tone, taskId: t.id,
    });
  });
  return plan.sort((a, b) => b.score - a.score).slice(0, 6);
}

function totalAvailableMinutes() { return 180; } // demo: 3h available today

/* =========================================================================
   SMALL UI PRIMITIVES
   ========================================================================= */
function Badge({ tone = "muted", children }) {
  const map = {
    red: { bg: "var(--red-soft)", fg: "var(--red)" },
    yellow: { bg: "var(--yellow-soft)", fg: "var(--yellow)" },
    green: { bg: "var(--green-soft)", fg: "var(--green)" },
    blue: { bg: "var(--blue-soft)", fg: "var(--blue)" },
    muted: { bg: "var(--surface-2)", fg: "var(--text-muted)" },
  };
  const c = map[tone] || map.muted;
  return (
    <span style={{ background: c.bg, color: c.fg, fontSize: 11.5, fontWeight: 600, padding: "3px 8px", borderRadius: 6, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function Card({ children, style, ...rest }) {
  return (
    <div
      style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-card)", ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <h2 style={{ fontSize: 14.5, fontWeight: 600, margin: 0, color: "var(--text)" }}>{children}</h2>
      {right}
    </div>
  );
}

function ProgressBar({ value, tone = "blue", height = 6 }) {
  const c = { blue: "var(--blue)", green: "var(--green)", yellow: "var(--yellow)", red: "var(--red)" }[tone] || "var(--blue)";
  return (
    <div style={{ width: "100%", height, borderRadius: 99, background: "var(--surface-2)", overflow: "hidden" }}>
      <div style={{ width: `${Math.min(100, Math.max(0, value))}%`, height: "100%", background: c, borderRadius: 99, transition: "width .3s ease" }} />
    </div>
  );
}

function MetricCard({ label, value, sub, trend }) {
  return (
    <Card style={{ padding: "14px 16px", flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: -0.4, display: "flex", alignItems: "baseline", gap: 6 }}>
        {value}
        {trend != null && (
          <span style={{ fontSize: 11.5, fontWeight: 600, color: trend >= 0 ? "var(--green)" : "var(--red)", display: "inline-flex", alignItems: "center", gap: 2 }}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 2 }}>{sub}</div>
    </Card>
  );
}

function IconButton({ icon: Icon, onClick, active, label }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="sos-scale"
      style={{
        width: 34, height: 34, borderRadius: 8, border: "1px solid var(--border)",
        background: active ? "var(--surface-2)" : "var(--surface)", display: "flex",
        alignItems: "center", justifyContent: "center", color: "var(--text-muted)",
      }}
    >
      <Icon size={16} />
    </button>
  );
}

/* =========================================================================
   SIDEBAR
   ========================================================================= */
const NAV = [
  { section: "Overview", items: [{ id: "dashboard", label: "Dashboard", icon: LayoutGrid }] },
  { section: "Workspace", items: [
    { id: "tasks", label: "Tasks", icon: ListChecks },
    { id: "deadlines", label: "Deadlines", icon: CalendarClock },
    { id: "timetable", label: "Timetable", icon: CalendarDays },
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "exams", label: "Exams", icon: GraduationCap },
  ]},
  { section: "Insights", items: [
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "goals", label: "Goals", icon: Target },
  ]},
];

function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && <div onClick={() => setMobileOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 40 }} />}
      <aside style={{
        width: 224, flexShrink: 0, background: "var(--surface)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", height: "100%",
        position: mobileOpen ? "fixed" : "static", left: 0, top: 0, zIndex: 50,
        transform: mobileOpen ? "translateX(0)" : undefined,
      }}>
        <div style={{ padding: "18px 18px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: "var(--text)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: "var(--bg)" }} />
            </div>
            <span style={{ fontWeight: 650, fontSize: 14.5, letterSpacing: -0.2 }}>StudentOS</span>
          </div>
        </div>
        <nav style={{ flex: 1, overflowY: "auto", padding: "6px 10px" }}>
          {NAV.map(group => (
            <div key={group.section} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: 0.4, padding: "6px 8px 4px" }}>
                {group.section}
              </div>
              {group.items.map(item => {
                const Icon = item.icon;
                const activeIt = page === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setPage(item.id); setMobileOpen(false); }}
                    className="sos-scale"
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "7px 9px",
                      borderRadius: 7, border: "none", marginBottom: 1,
                      background: activeIt ? "var(--surface-2)" : "transparent",
                      color: activeIt ? "var(--text)" : "var(--text-muted)",
                      fontSize: 13.2, fontWeight: activeIt ? 600 : 500, textAlign: "left",
                    }}
                  >
                    <Icon size={15.5} strokeWidth={activeIt ? 2.3 : 2} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
          <div style={{ height: 1, background: "var(--border)", margin: "8px 8px 10px" }} />
          <button
            onClick={() => { setPage("focus"); setMobileOpen(false); }}
            className="sos-scale"
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "7px 9px", borderRadius: 7,
              border: "none", background: page === "focus" ? "var(--surface-2)" : "transparent",
              color: page === "focus" ? "var(--text)" : "var(--text-muted)", fontSize: 13.2, fontWeight: page === "focus" ? 600 : 500,
            }}
          >
            <Timer size={15.5} /> Focus Mode
          </button>
        </nav>
        <div style={{ padding: 10, borderTop: "1px solid var(--border)" }}>
          <button
            onClick={() => setPage("settings")}
            className="sos-scale"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "7px 9px", borderRadius: 7, border: "none", background: page === "settings" ? "var(--surface-2)" : "transparent", color: "var(--text-muted)", fontSize: 13.2, fontWeight: 500 }}
          >
            <Settings size={15.5} /> Settings
          </button>
        </div>
      </aside>
    </>
  );
}

/* =========================================================================
   TOPBAR
   ========================================================================= */
const PAGE_TITLES = {
  dashboard: "Dashboard", tasks: "Tasks", deadlines: "Deadlines", timetable: "Timetable",
  attendance: "Attendance", exams: "Exams", analytics: "Analytics", goals: "Goals",
  focus: "Focus Mode", settings: "Settings",
};

function Topbar({ page, dark, setDark, setMobileOpen, notifOpen, setNotifOpen }) {
  return (
    <div style={{
      height: 56, borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center",
      justifyContent: "space-between", padding: "0 20px", flexShrink: 0, background: "var(--bg)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => setMobileOpen(true)} className="sos-scale" style={{ display: "none", border: "none", background: "none" }} id="sos-hamburger">☰</button>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{PAGE_TITLES[page]}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Search size={14} style={{ position: "absolute", left: 10, color: "var(--text-faint)" }} />
          <input
            placeholder="Search"
            style={{
              width: 180, height: 34, borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)",
              paddingLeft: 30, fontSize: 13, color: "var(--text)", outline: "none",
            }}
          />
        </div>
        <div style={{ position: "relative" }}>
          <IconButton icon={Bell} label="Notifications" active={notifOpen} onClick={() => setNotifOpen(v => !v)} />
          <div style={{ position: "absolute", top: -2, right: -2, width: 7, height: 7, borderRadius: 99, background: "var(--red)", border: "1.5px solid var(--bg)" }} />
          {notifOpen && <NotificationPanel />}
        </div>
        <IconButton icon={dark ? Sun : Moon} label="Toggle theme" onClick={() => setDark(v => !v)} />
        <div style={{
          width: 34, height: 34, borderRadius: 8, background: "var(--surface-2)", border: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 650,
        }}>
          {STUDENT.name.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </div>
  );
}

function NotificationPanel() {
  const items = [
    { tone: "red", text: "SE Assignment due tomorrow" },
    { tone: "yellow", text: "Machine Learning attendance below 75%" },
    { tone: "blue", text: "Machine Learning exam in 3 days" },
    { tone: "green", text: "Daily report is ready" },
  ];
  return (
    <div className="sos-fade-in" style={{
      position: "absolute", right: 0, top: 42, width: 280, background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", padding: 8, zIndex: 60,
    }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, padding: "4px 6px 8px" }}>Notifications</div>
      {items.map((n, i) => (
        <div key={i} style={{ display: "flex", gap: 8, padding: "8px 6px", borderRadius: 7 }} className="sos-row-hover">
          <div style={{ width: 6, height: 6, borderRadius: 99, marginTop: 5, background: `var(--${n.tone})`, flexShrink: 0 }} />
          <span style={{ fontSize: 12.5, lineHeight: 1.4 }}>{n.text}</span>
        </div>
      ))}
    </div>
  );
}

/* =========================================================================
   DASHBOARD
   ========================================================================= */
function DashboardPage({ tasks, setTasks, deadlines, setPage, setFocusTask, focusDuration, setFocusDuration }) {
  const today = new Date();
  const toggleDone = (id) => setTasks(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));

  // The dashboard only ever shows a short, ranked slice of tasks — never
  // the full task list. Ranking + priority both come from the decision
  // engine (TaskService), the UI just renders what it returns.
  const focusTasks = TaskService.focusTasksForToday(tasks, 4);
  const nextDeadline = [...deadlines].sort((a, b) => a.due - b.due)[0];

  const startFocus = (task) => setFocusTask(task || null);

  return (
    <div className="sos-fade-in" style={{ padding: "28px 24px 60px", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 650, margin: 0, letterSpacing: -0.3 }}>Good morning, {STUDENT.name}</h1>
        <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>
          {today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} · Semester {STUDENT.semester}
        </p>
      </div>

      <SectionTitle right={<button onClick={() => setPage("tasks")} className="sos-scale" style={linkBtn}>All tasks</button>}>Today's Focus</SectionTitle>

      <Card style={{ padding: 6, marginBottom: 20 }}>
        {focusTasks.length === 0 ? (
          <div style={{ padding: "34px 10px" }}>
            <EmptyState title="No tasks for today 🎉" body="You're all caught up." />
          </div>
        ) : focusTasks.map((t, i) => {
          const u = urgencyLabel(t.due);
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "16px 14px", borderTop: i === 0 ? "none" : "1px solid var(--border)" }}>
              <div style={{ fontSize: 12, fontWeight: 650, color: "var(--text-faint)", width: 18, paddingTop: 2 }}>{String(i + 1).padStart(2, "0")}</div>
              <button onClick={() => toggleDone(t.id)} className="sos-scale" style={{ border: "none", background: "none", padding: 0, marginTop: 1, color: "var(--text-faint)" }}>
                <Circle size={17} />
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 3 }}>{t.subject} · ~{Math.round(t.estMinutes / 60 * 10) / 10}h</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: u.tone === "red" ? "var(--red)" : u.tone === "yellow" ? "var(--yellow)" : "var(--text-muted)" }}>{dueLabel(t.due)}</span>
                  <Badge tone={t.priority === "high" ? "red" : t.priority === "medium" ? "yellow" : "muted"}>{t.priority.toUpperCase()}</Badge>
                </div>
              </div>
              <button onClick={() => startFocus(t)} className="sos-scale" style={{ ...btnGhost, flexShrink: 0 }}>Start</button>
            </div>
          );
        })}
      </Card>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Card style={{ padding: 18, flex: 1, minWidth: 240 }}>
          <SectionTitle>Focus Timer</SectionTitle>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
            <button className="sos-scale" onClick={() => setFocusDuration(d => Math.max(5, d - 5))} style={stepperBtn}>−</button>
            <div style={{ fontSize: 22, fontWeight: 650, minWidth: 64, textAlign: "center" }}>{focusDuration} min</div>
            <button className="sos-scale" onClick={() => setFocusDuration(d => Math.min(120, d + 5))} style={stepperBtn}>+</button>
          </div>
          <button onClick={() => startFocus(focusTasks[0])} className="sos-scale" style={{ ...btnPrimary, width: "100%", padding: "10px 0" }}>
            Start {focusDuration} min Focus
          </button>
        </Card>

        <Card style={{ padding: 18, flex: 1, minWidth: 220 }}>
          <SectionTitle right={<button onClick={() => setPage("deadlines")} className="sos-scale" style={linkBtn}>View all</button>}>Upcoming</SectionTitle>
          {nextDeadline ? (
            <>
              <div style={{ fontSize: 11.5, color: "var(--text-faint)", fontWeight: 600, marginBottom: 4 }}>NEXT DEADLINE</div>
              <div style={{ fontSize: 15, fontWeight: 650 }}>{nextDeadline.title}</div>
              <div style={{ marginTop: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: urgencyLabel(nextDeadline.due).tone === "red" ? "var(--red)" : urgencyLabel(nextDeadline.due).tone === "yellow" ? "var(--yellow)" : "var(--text-muted)" }}>
                  {dueLabel(nextDeadline.due)}
                </span>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>No deadlines on the horizon.</div>
          )}
        </Card>
      </div>
    </div>
  );
}

const stepperBtn = { width: 32, height: 32, borderRadius: 8, border: "1px solid var(--border-strong)", background: "var(--surface)", color: "var(--text)", fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" };
const btnPrimary = { fontSize: 12, fontWeight: 600, padding: "6px 11px", borderRadius: 7, border: "none", background: "var(--text)", color: "var(--bg)" };
const btnGhost = { fontSize: 12, fontWeight: 600, padding: "6px 11px", borderRadius: 7, border: "1px solid var(--border-strong)", background: "var(--surface)", color: "var(--text)" };
const linkBtn = { fontSize: 12, fontWeight: 600, color: "var(--blue)", border: "none", background: "none", display: "flex", alignItems: "center", gap: 2 };

function EmptyState({ title, body, cta, onCta }) {
  return (
    <div style={{ textAlign: "center", padding: "30px 10px", color: "var(--text-muted)" }}>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12.5, maxWidth: 320, margin: "0 auto", lineHeight: 1.5 }}>{body}</div>
      {cta && <button onClick={onCta} className="sos-scale" style={{ ...btnPrimary, marginTop: 14 }}>{cta}</button>}
    </div>
  );
}

/* =========================================================================
   TASKS PAGE
   ========================================================================= */
function TasksPage({ tasks, setTasks, setFocusTask, onOpenAdd }) {
  const [tab, setTab] = useState("today");
  const toggleDone = (id) => setTasks(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const removeTask = (id) => setTasks(ts => ts.filter(t => t.id !== id));

  const filtered = tasks.filter(t => {
    const n = daysUntil(t.due);
    if (tab === "today") return !t.done && n <= 0;
    if (tab === "upcoming") return !t.done && n > 0;
    if (tab === "completed") return t.done;
    if (tab === "overdue") return !t.done && n < 0;
    return true;
  }).sort((a, b) => urgencyScore(b.due, b.estMinutes) - urgencyScore(a.due, a.estMinutes));

  const tabs = [
    { id: "today", label: "Today" }, { id: "upcoming", label: "Upcoming" },
    { id: "completed", label: "Completed" }, { id: "overdue", label: "Overdue" },
  ];

  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 860, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: 19, fontWeight: 650, margin: 0 }}>Tasks</h1>
        <button onClick={onOpenAdd} className="sos-scale" style={{
          height: 34, padding: "0 14px", borderRadius: 8, border: "1px solid var(--border-strong)",
          background: "var(--text)", color: "var(--bg)", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 5,
        }}>
          <Plus size={14} /> Add Task
        </button>
      </div>
      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", marginBottom: 14 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className="sos-scale" style={{
            border: "none", background: "none", padding: "8px 12px", fontSize: 13, fontWeight: 600,
            color: tab === t.id ? "var(--text)" : "var(--text-muted)", borderBottom: tab === t.id ? "2px solid var(--text)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t.label}</button>
        ))}
      </div>
      <Card>
        {filtered.length === 0 ? (
          <div style={{ padding: 24 }}><EmptyState title="No tasks here" body="You're clear for this view." /></div>
        ) : filtered.map((t, i) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", borderTop: i === 0 ? "none" : "1px solid var(--border)" }} className="sos-row-hover">
            <button onClick={() => toggleDone(t.id)} className="sos-scale" style={{ border: "none", background: "none", padding: 0, color: t.done ? "var(--green)" : "var(--text-faint)" }}>
              {t.done ? <CheckCircle2 size={19} /> : <Circle size={19} />}
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 550, textDecoration: t.done ? "line-through" : "none", color: t.done ? "var(--text-faint)" : "var(--text)" }}>{t.title}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{t.subject} · {dueLabel(t.due)} · {Math.round(t.estMinutes / 60 * 10) / 10}h</div>
            </div>
            <Badge tone={t.priority === "high" ? "red" : t.priority === "medium" ? "yellow" : "muted"}>{t.priority}</Badge>
            {!t.done && <button onClick={() => setFocusTask(t)} className="sos-scale" style={btnGhost}>Focus</button>}
            <button onClick={() => removeTask(t.id)} className="sos-scale" style={{ border: "none", background: "none", color: "var(--text-faint)" }}><X size={15} /></button>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* =========================================================================
   DEADLINES PAGE
   ========================================================================= */
function DeadlinesPage({ deadlines }) {
  const sorted = [...deadlines].sort((a, b) => a.due - b.due);
  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 720, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Deadlines</h1>
      <Card style={{ padding: 6 }}>
        {sorted.map((d, i) => {
          const u = urgencyLabel(d.due);
          return (
            <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 14px", borderTop: i === 0 ? "none" : "1px solid var(--border)" }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 54, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 600 }}>{dueLabel(d.due).split("·")[0].trim() === "Today" || dueLabel(d.due) === "Tomorrow" ? dueLabel(d.due) : fmtDate(d.due)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{d.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{d.note}</div>
                </div>
              </div>
              <Badge tone={u.tone}>{u.label}</Badge>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

/* =========================================================================
   TIMETABLE PAGE — grid + smart image import
   ========================================================================= */
const LOADING_MESSAGES = ["Reading your timetable...", "Extracting classes...", "Organizing your schedule..."];

function TimetablePage({ timetable, onSaveTimetable, onAddClass }) {
  const todayKey = DAYS[(new Date().getDay() + 6) % 7];
  const slots = TIMETABLE_SLOTS;
  const hasExisting = Object.values(timetable).some(d => d.length > 0);

  const [stage, setStage] = useState("idle"); // idle | confirmReplace | loading | review | error
  const [pendingFile, setPendingFile] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [rows, setRows] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const fileInputRef = useRef(null);

  const pickFile = () => fileInputRef.current?.click();

  const onFileChosen = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    if (hasExisting) { setPendingFile(file); setStage("confirmReplace"); }
    else startProcessing(file);
  };

  const startProcessing = async (file) => {
    setStage("loading");
    let i = 0;
    setLoadingMsg(0);
    const cycle = setInterval(() => { i = (i + 1) % LOADING_MESSAGES.length; setLoadingMsg(i); }, 900);
    const res = await TimetableImportService.extractFromImage(file);
    clearInterval(cycle);
    if (res.ok) { setRows(res.rows); setStage("review"); }
    else { setErrorMsg("Couldn't read this timetable clearly."); setStage("error"); }
  };

  const confirmSave = () => { onSaveTimetable(TimetableImportService.rowsToTimetable(rows)); setStage("idle"); setRows([]); };
  const cancelAll = () => { setStage("idle"); setPendingFile(null); setRows([]); };

  const flaggedCount = rows.filter(r => r.flagged).length;

  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 1080, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: 19, fontWeight: 650, margin: 0 }}>Timetable</h1>
        {hasExisting && (
          <button onClick={pickFile} className="sos-scale" style={btnGhost}>Import New Timetable</button>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/png,image/jpeg" style={{ display: "none" }} onChange={onFileChosen} />

      {!hasExisting && (
        <Card style={{ padding: 22, marginBottom: 18, textAlign: "center" }}>
          <div style={{ fontSize: 15, fontWeight: 650, marginBottom: 4 }}>Import your timetable</div>
          <div style={{ fontSize: 12.5, color: "var(--text-muted)", maxWidth: 420, margin: "0 auto 16px", lineHeight: 1.5 }}>
            Upload a screenshot or photo of your college timetable and we'll organize it automatically.
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={pickFile} className="sos-scale" style={{ ...btnPrimary, padding: "9px 16px" }}>Upload Timetable Image</button>
            <button onClick={() => setManualOpen(true)} className="sos-scale" style={{ ...btnGhost, padding: "9px 16px" }}>Add Manually</button>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 10 }}>PNG, JPG, JPEG</div>
        </Card>
      )}

      <Card style={{ overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-muted)" }}>Weekly grid</span>
          <button onClick={() => setManualOpen(true)} className="sos-scale" style={linkBtn}>+ Add class manually</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "64px repeat(5, 1fr)", minWidth: 860 }}>
          <div style={{ padding: 10 }} />
          {DAYS.map(d => (
            <div key={d} style={{
              padding: "10px 8px", textAlign: "center", fontSize: 12, fontWeight: 650,
              color: d === todayKey ? "var(--blue)" : "var(--text-muted)", borderBottom: "1px solid var(--border)",
              background: d === todayKey ? "var(--blue-soft)" : "transparent",
            }}>{d}</div>
          ))}
          {slots.map(slot => (
            <React.Fragment key={slot}>
              <div style={{ padding: "10px 8px", fontSize: 11, color: "var(--text-faint)", fontWeight: 600, borderTop: "1px solid var(--border)" }}>{slot}</div>
              {DAYS.map(d => {
                const cls = (timetable[d] || []).find(c => c.t === slot);
                return (
                  <div key={d + slot} style={{ padding: 6, borderTop: "1px solid var(--border)", borderLeft: "1px solid var(--border)" }}>
                    {cls ? (
                      <div style={{ background: "var(--surface-2)", borderRadius: 7, padding: "7px 8px" }}>
                        <div style={{ fontSize: 12, fontWeight: 650 }}>{cls.sub}</div>
                        <div style={{ fontSize: 10.5, color: "var(--text-faint)" }}>{cls.type} · {cls.room}</div>
                      </div>
                    ) : <div style={{ height: 40 }} />}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </Card>

      {stage === "confirmReplace" && (
        <ModalShell onClose={cancelAll} width={380}>
          <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 8 }}>Replace existing timetable?</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 18 }}>
            This will replace your current timetable with the newly imported timetable.
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={cancelAll} className="sos-scale" style={btnGhost}>Cancel</button>
            <button onClick={() => startProcessing(pendingFile)} className="sos-scale" style={btnPrimary}>Review New Timetable</button>
          </div>
        </ModalShell>
      )}

      {stage === "loading" && (
        <ModalShell width={340}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div className="sos-spinner" style={{ margin: "0 auto 16px" }} />
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{LOADING_MESSAGES[loadingMsg]}</div>
          </div>
        </ModalShell>
      )}

      {stage === "error" && (
        <ModalShell onClose={cancelAll} width={380}>
          <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 8 }}>{errorMsg}</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 18 }}>Try a clearer photo, or add your classes manually.</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={() => { cancelAll(); setManualOpen(true); }} className="sos-scale" style={btnGhost}>Enter Manually</button>
            <button onClick={() => { setStage("idle"); pickFile(); }} className="sos-scale" style={btnPrimary}>Try Another Image</button>
          </div>
        </ModalShell>
      )}

      {stage === "review" && (
        <ModalShell onClose={cancelAll} width={640}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
            <span style={{ fontSize: 14.5, fontWeight: 650 }}>Timetable detected</span>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{rows.length} classes detected{flaggedCount ? ` · ${flaggedCount} need review` : ""}</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-faint)", marginBottom: 14 }}>Check the extracted classes below and fix anything that looks off before saving.</div>
          <div style={{ maxHeight: 380, overflowY: "auto", border: "1px solid var(--border)", borderRadius: 8 }}>
            {rows.map((r, i) => (
              <div key={r.id} style={{
                display: "grid", gridTemplateColumns: "70px 66px 1fr 92px 80px", gap: 6, alignItems: "center",
                padding: "8px 10px", borderTop: i === 0 ? "none" : "1px solid var(--border)",
                background: r.flagged ? "var(--yellow-soft)" : "transparent",
              }}>
                <select value={r.day} onChange={e => setRows(rs => rs.map(x => x.id === r.id ? { ...x, day: e.target.value } : x))} style={reviewInput}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input value={r.time} onChange={e => setRows(rs => rs.map(x => x.id === r.id ? { ...x, time: e.target.value } : x))} style={reviewInput} />
                <input value={r.subject} onChange={e => setRows(rs => rs.map(x => x.id === r.id ? { ...x, subject: e.target.value } : x))} style={reviewInput} />
                <select value={r.type} onChange={e => setRows(rs => rs.map(x => x.id === r.id ? { ...x, type: e.target.value } : x))} style={reviewInput}>
                  <option>Lecture</option><option>Practical</option><option>Tutorial</option>
                </select>
                <input value={r.room} onChange={e => setRows(rs => rs.map(x => x.id === r.id ? { ...x, room: e.target.value } : x))} style={reviewInput} />
              </div>
            ))}
          </div>
          {flaggedCount > 0 && (
            <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 8 }}>
              Highlighted rows came from a merged/spanning cell in the image — double-check the time and room.
            </div>
          )}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
            <button onClick={cancelAll} className="sos-scale" style={btnGhost}>Cancel</button>
            <button onClick={confirmSave} className="sos-scale" style={btnPrimary}>Confirm & Save</button>
          </div>
        </ModalShell>
      )}

      {manualOpen && <ManualClassModal onClose={() => setManualOpen(false)} onAdd={(entry) => { onAddClass(entry); setManualOpen(false); }} />}
    </div>
  );
}

function ModalShell({ children, onClose, width = 400 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }} onClick={onClose}>
      <div className="sos-fade-in" onClick={e => e.stopPropagation()} style={{ width, maxWidth: "92vw", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)", padding: 20, boxShadow: "0 16px 48px rgba(0,0,0,0.2)" }}>
        {children}
      </div>
    </div>
  );
}

const reviewInput = { width: "100%", height: 30, borderRadius: 6, border: "1px solid var(--border)", background: "var(--bg)", padding: "0 6px", fontSize: 11.5, color: "var(--text)", outline: "none" };

function ManualClassModal({ onClose, onAdd }) {
  const [day, setDay] = useState("Mon");
  const [time, setTime] = useState("09:00");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("Lecture");
  const [room, setRoom] = useState("");

  return (
    <ModalShell onClose={onClose} width={380}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 14.5, fontWeight: 650 }}>Add class</span>
        <button onClick={onClose} style={{ border: "none", background: "none", color: "var(--text-faint)" }}><X size={16} /></button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={day} onChange={e => setDay(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
            {DAYS.map(d => <option key={d} value={d}>{DAY_FULL[d]}</option>)}
          </select>
          <input placeholder="09:00" value={time} onChange={e => setTime(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
        </div>
        <input autoFocus placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} style={inputStyle} />
        <div style={{ display: "flex", gap: 8 }}>
          <select value={type} onChange={e => setType(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
            <option>Lecture</option><option>Practical</option><option>Tutorial</option>
          </select>
          <input placeholder="Room" value={room} onChange={e => setRoom(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
        </div>
        <button
          className="sos-scale"
          style={{ ...btnPrimary, marginTop: 4, padding: "10px 0" }}
          onClick={() => { if (!subject.trim() || !time.trim()) return; onAdd({ day, time, subject, type, room }); }}
        >
          Add class
        </button>
      </div>
    </ModalShell>
  );
}

/* =========================================================================
   ATTENDANCE PAGE
   ========================================================================= */
function AttendancePage({ subjects, setSubjects, timetable, academicCalendar, onSaveCalendar }) {
  const [selected, setSelected] = useState(subjects[0].id);
  const sub = subjects.find(s => s.id === selected);
  const overall = subjects.reduce((s, x) => s + attendancePct(x), 0) / subjects.length;
  const atRisk = subjects.filter(s => attendancePct(s) < s.required).length;

  const todayISO = isoDate(new Date());
  const scheduled = useMemo(() => academicCalendar ? CalendarEngine.generateScheduledClasses(academicCalendar, timetable) : [], [academicCalendar, timetable]);
  const workingDaysCount = useMemo(() => academicCalendar ? CalendarEngine.countWorkingDays(academicCalendar) : 0, [academicCalendar]);

  // --- Academic calendar import / edit flow (mirrors the timetable import
  // stage machine: idle | confirmReplace | loading | review | error) ---
  const [calStage, setCalStage] = useState("idle");
  const [calPendingFile, setCalPendingFile] = useState(null);
  const [calLoadingMsg, setCalLoadingMsg] = useState(0);
  const [calEvents, setCalEvents] = useState([]);
  const [calSemStart, setCalSemStart] = useState("");
  const [calSemEnd, setCalSemEnd] = useState("");
  const [calLabel, setCalLabel] = useState("Academic Calendar");
  const [calErrorMsg, setCalErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const pickCalFile = () => fileInputRef.current?.click();
  const onCalFileChosen = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (academicCalendar) { setCalPendingFile(file); setCalStage("confirmReplace"); }
    else startCalProcessing(file);
  };
  const startCalProcessing = async (file) => {
    setCalStage("loading");
    let i = 0; setCalLoadingMsg(0);
    const cycle = setInterval(() => { i = (i + 1) % CAL_LOADING_MESSAGES.length; setCalLoadingMsg(i); }, 900);
    const res = await AcademicCalendarImportService.extractFromFile(file);
    clearInterval(cycle);
    if (res.ok) {
      setCalLabel(res.data.label); setCalSemStart(res.data.semesterStart); setCalSemEnd(res.data.semesterEnd);
      setCalEvents(calendarToEvents(res.data)); setCalStage("review");
    } else { setCalErrorMsg("Couldn't read this academic calendar clearly."); setCalStage("error"); }
  };
  const openEnterManually = () => { setCalLabel("Academic Calendar"); setCalSemStart(""); setCalSemEnd(""); setCalEvents([]); setCalStage("review"); };
  const openEditCalendar = () => {
    if (!academicCalendar) return;
    setCalLabel(academicCalendar.label); setCalSemStart(academicCalendar.semesterStart); setCalSemEnd(academicCalendar.semesterEnd);
    setCalEvents(calendarToEvents(academicCalendar)); setCalStage("review");
  };
  const cancelCal = () => { setCalStage("idle"); setCalPendingFile(null); setCalEvents([]); };
  const confirmCalSave = () => {
    onSaveCalendar(eventsToCalendar(calEvents, calSemStart, calSemEnd, calLabel));
    setCalStage("idle"); setCalEvents([]);
  };
  const updateEvent = (id, patch) => setCalEvents(es => es.map(e => e.id === id ? { ...e, ...patch } : e));
  const removeEvent = (id) => setCalEvents(es => es.filter(e => e.id !== id));
  const addEvent = () => setCalEvents(es => [...es, { id: `ce_new${Date.now()}`, kind: "holiday", date: calSemStart || todayISO, endDate: "", name: "", followsDay: "" }]);

  const previewCal = useMemo(() => eventsToCalendar(calEvents, calSemStart, calSemEnd, calLabel), [calEvents, calSemStart, calSemEnd, calLabel]);
  const previewWorkingDays = useMemo(() => CalendarEngine.countWorkingDays(previewCal), [previewCal]);
  const previewHolidays = calEvents.filter(e => e.kind === "holiday").length;
  const previewBreaks = calEvents.filter(e => e.kind === "break").length;

  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 1080, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Attendance</h1>
      <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        <MetricCard label="Overall attendance" value={`${overall.toFixed(1)}%`} sub={`${subjects.length} subjects`} />
        <MetricCard label="Requiring attention" value={atRisk} sub="below required %" />
      </div>

      <input ref={fileInputRef} type="file" accept="application/pdf,image/png,image/jpeg" style={{ display: "none" }} onChange={onCalFileChosen} />

      {!academicCalendar ? (
        <Card style={{ padding: 20, marginBottom: 18, textAlign: "center" }}>
          <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 4 }}>Academic Calendar</div>
          <div style={{ fontSize: 12.5, color: "var(--text-muted)", maxWidth: 460, margin: "0 auto 14px", lineHeight: 1.5 }}>
            Import your semester academic calendar and StudentOS will calculate working days and projected classes — using it together with your timetable to know which scheduled classes actually count.
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={pickCalFile} className="sos-scale" style={{ ...btnPrimary, padding: "9px 16px" }}>Import Academic Calendar</button>
            <button onClick={openEnterManually} className="sos-scale" style={{ ...btnGhost, padding: "9px 16px" }}>Enter Manually</button>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 10 }}>PDF, PNG, JPG</div>
        </Card>
      ) : (
        <Card style={{ padding: "14px 16px", marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 650 }}>{fmtMonthYearRange(academicCalendar.semesterStart, academicCalendar.semesterEnd)}</div>
            <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
              {workingDaysCount} working days · {academicCalendar.holidays.length} holidays · {academicCalendar.breaks.length} breaks
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={openEditCalendar} className="sos-scale" style={btnGhost}>Edit Calendar</button>
            <button onClick={pickCalFile} className="sos-scale" style={btnGhost}>Import New</button>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 16 }}>
        <Card style={{ padding: 6 }}>
          {subjects.map((s, i) => {
            const pct = attendancePct(s);
            const st = attendanceStatus(pct, s.required);
            return (
              <button key={s.id} onClick={() => setSelected(s.id)} className="sos-scale sos-row-hover" style={{
                width: "100%", textAlign: "left", border: "none", background: selected === s.id ? "var(--surface-2)" : "transparent",
                padding: "12px 14px", borderTop: i === 0 ? "none" : "1px solid var(--border)", borderRadius: 8,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</span>
                  <Badge tone={st === "safe" ? "green" : st === "warning" ? "yellow" : "red"}>{st === "safe" ? "Safe" : st === "warning" ? "Warning" : "Critical"}</Badge>
                </div>
                <ProgressBar value={pct} tone={st === "safe" ? "green" : st === "warning" ? "yellow" : "red"} />
                <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 5 }}>{pct.toFixed(1)}% · {s.attended} attended / {s.held} held</div>
              </button>
            );
          })}
        </Card>

        {sub && (
          <Card style={{ padding: 18 }}>
            <SectionTitle>{sub.name}</SectionTitle>
            <div style={{ fontSize: 26, fontWeight: 650 }}>{attendancePct(sub).toFixed(1)}%</div>
            <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 8 }}>{sub.attended} attended · {sub.held} held</div>
            <ProgressBar value={attendancePct(sub)} tone={attendanceStatus(attendancePct(sub), sub.required) === "safe" ? "green" : attendanceStatus(attendancePct(sub), sub.required) === "warning" ? "yellow" : "red"} height={8} />
            <div style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 6 }}>Required: {sub.required}%</div>

            {attendancePct(sub) < sub.required ? (
              <div style={{ fontSize: 12.5, marginTop: 10, color: "var(--text-muted)" }}>
                You need to attend the next <strong style={{ color: "var(--text)" }}>{classesToReach(sub, sub.required)}</strong> classes to reach {sub.required}%.
              </div>
            ) : (
              <div style={{ fontSize: 12.5, marginTop: 10, color: "var(--text-muted)" }}>
                You can safely skip <strong style={{ color: "var(--text)" }}>{safeSkips(sub, sub.required)}</strong> more classes and stay above {sub.required}%.
              </div>
            )}

            <div style={{ height: 1, background: "var(--border)", margin: "16px 0" }} />
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>What happens if I...</div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1, padding: 12, borderRadius: 8, background: "var(--green-soft)" }}>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)", fontWeight: 600 }}>Attend today's class</div>
                <div style={{ fontSize: 18, fontWeight: 650, color: "var(--green)" }}>{afterAttend(sub).toFixed(1)}%</div>
              </div>
              <div style={{ flex: 1, padding: 12, borderRadius: 8, background: "var(--red-soft)" }}>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)", fontWeight: 600 }}>Skip today's class</div>
                <div style={{ fontSize: 18, fontWeight: 650, color: "var(--red)" }}>{afterSkip(sub).toFixed(1)}%</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button className="sos-scale" style={btnPrimary} onClick={() => setSubjects(ss => ss.map(x => x.id === sub.id ? { ...x, attended: x.attended + 1, held: x.held + 1 } : x))}>Mark attended</button>
              <button className="sos-scale" style={btnGhost} onClick={() => setSubjects(ss => ss.map(x => x.id === sub.id ? { ...x, held: x.held + 1 } : x))}>Mark absent</button>
            </div>

            {academicCalendar && (() => {
              const st = CalendarEngine.subjectStats(sub.name, scheduled, todayISO, sub.attended, sub.required);
              return (
                <>
                  <div style={{ height: 1, background: "var(--border)", margin: "16px 0" }} />
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Calendar projection</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
                    {[["Missed", st.missed], ["Remaining", st.remaining], ["Expected total", st.expectedTotal]].map(([label, value]) => (
                      <div key={label} style={{ padding: "10px 8px", borderRadius: 8, background: "var(--surface-2)", textAlign: "center" }}>
                        <div style={{ fontSize: 16, fontWeight: 650 }}>{value}</div>
                        <div style={{ fontSize: 10.5, color: "var(--text-faint)", marginTop: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 10 }}>
                    If you attend every remaining class: <strong style={{ color: "var(--text)" }}>{st.projectedPct.toFixed(1)}%</strong> projected
                  </div>
                  {st.currentPct < sub.required ? (
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                      Attend the next <strong style={{ color: "var(--text)" }}>{st.classesNeeded}</strong> classes on the academic calendar to reach {sub.required}%
                      {st.classesNeeded > st.remaining ? " — not reachable with classes remaining this semester." : "."}
                    </div>
                  ) : (
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                      You can safely skip <strong style={{ color: "var(--text)" }}>{st.safeSkips}</strong> of the {st.remaining} classes remaining and stay above {sub.required}%.
                    </div>
                  )}
                </>
              );
            })()}
          </Card>
        )}
      </div>

      {calStage === "confirmReplace" && (
        <ModalShell onClose={cancelCal} width={380}>
          <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 8 }}>Replace existing academic calendar?</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 18 }}>
            This will replace your current semester calendar.
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={cancelCal} className="sos-scale" style={btnGhost}>Cancel</button>
            <button onClick={() => startCalProcessing(calPendingFile)} className="sos-scale" style={btnPrimary}>Review New Calendar</button>
          </div>
        </ModalShell>
      )}

      {calStage === "loading" && (
        <ModalShell width={340}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div className="sos-spinner" style={{ margin: "0 auto 16px" }} />
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{CAL_LOADING_MESSAGES[calLoadingMsg]}</div>
          </div>
        </ModalShell>
      )}

      {calStage === "error" && (
        <ModalShell onClose={cancelCal} width={380}>
          <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 8 }}>{calErrorMsg}</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 18 }}>Try a clearer file, or enter your calendar manually.</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={() => { cancelCal(); openEnterManually(); }} className="sos-scale" style={btnGhost}>Enter Manually</button>
            <button onClick={() => { setCalStage("idle"); pickCalFile(); }} className="sos-scale" style={btnPrimary}>Try Another File</button>
          </div>
        </ModalShell>
      )}

      {calStage === "review" && (
        <ModalShell onClose={cancelCal} width={720}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
            <span style={{ fontSize: 14.5, fontWeight: 650 }}>Academic Calendar Detected</span>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{previewWorkingDays} working days · {previewHolidays} holidays · {previewBreaks} breaks</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-faint)", marginBottom: 12 }}>Check the semester dates and events below and fix anything that looks off before saving.</div>

          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <label style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 3 }}>Semester start</div>
              <input type="date" value={calSemStart} onChange={e => setCalSemStart(e.target.value)} style={reviewInput} />
            </label>
            <label style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 3 }}>Semester end</div>
              <input type="date" value={calSemEnd} onChange={e => setCalSemEnd(e.target.value)} style={reviewInput} />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "120px 110px 110px 1fr 74px 24px", gap: 6, padding: "0 10px 6px", fontSize: 10.5, color: "var(--text-faint)", fontWeight: 650 }}>
            <div>Type</div><div>Date</div><div>End date</div><div>Name</div><div>Follows</div><div />
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto", border: "1px solid var(--border)", borderRadius: 8 }}>
            {calEvents.length === 0 && (
              <div style={{ padding: 16, fontSize: 12.5, color: "var(--text-faint)", textAlign: "center" }}>No events yet — add a holiday, break, or exam period below.</div>
            )}
            {calEvents.map((e, i) => (
              <div key={e.id} style={{
                display: "grid", gridTemplateColumns: "120px 110px 110px 1fr 74px 24px", gap: 6, alignItems: "center",
                padding: "7px 10px", borderTop: i === 0 ? "none" : "1px solid var(--border)",
              }}>
                <select value={e.kind} onChange={ev => updateEvent(e.id, { kind: ev.target.value })} style={reviewInput}>
                  {Object.entries(EVENT_KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                <input type="date" value={e.date} onChange={ev => updateEvent(e.id, { date: ev.target.value })} style={reviewInput} />
                {EVENT_KIND_RANGED[e.kind] ? (
                  <input type="date" value={e.endDate} onChange={ev => updateEvent(e.id, { endDate: ev.target.value })} style={reviewInput} />
                ) : <div />}
                <input value={e.name} onChange={ev => updateEvent(e.id, { name: ev.target.value })} placeholder="Name" style={reviewInput} />
                {e.kind === "inLieu" ? (
                  <select value={e.followsDay || "Mon"} onChange={ev => updateEvent(e.id, { followsDay: ev.target.value })} style={reviewInput}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                ) : <div />}
                <button onClick={() => removeEvent(e.id)} className="sos-scale" style={{ border: "none", background: "none", color: "var(--text-faint)", display: "flex", justifyContent: "center" }}><X size={14} /></button>
              </div>
            ))}
          </div>
          <button onClick={addEvent} className="sos-scale" style={{ ...linkBtn, marginTop: 8 }}>+ Add event</button>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
            <button onClick={cancelCal} className="sos-scale" style={btnGhost}>Cancel</button>
            <button onClick={confirmCalSave} disabled={!calSemStart || !calSemEnd} className="sos-scale" style={{ ...btnPrimary, opacity: (!calSemStart || !calSemEnd) ? 0.5 : 1 }}>Confirm & Save</button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

/* =========================================================================
   EXAMS PAGE
   ========================================================================= */
function ExamsPage({ exams }) {
  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 760, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Exams</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {[...exams].sort((a, b) => a.date - b.date).map(e => {
          const n = daysUntil(e.date);
          return (
            <Card key={e.id} style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 15, fontWeight: 650 }}>{e.subject}</span>
                <Badge tone={n <= 3 ? "red" : n <= 7 ? "yellow" : "blue"}>{n} days remaining</Badge>
              </div>
              <div style={{ margin: "12px 0 6px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginBottom: 5 }}>
                  <span>Preparation</span><span>{e.prep}%</span>
                </div>
                <ProgressBar value={e.prep} tone={e.prep >= 70 ? "green" : e.prep >= 40 ? "yellow" : "red"} height={8} />
              </div>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 10 }}>Next recommended action</div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>{e.next}</div>
              <button className="sos-scale" style={btnPrimary}>Start revision</button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   ANALYTICS PAGE
   ========================================================================= */
function AnalyticsPage() {
  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 1080, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Analytics</h1>
      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <MetricCard label="Avg. productivity" value="71" sub="last 7 days" />
        <MetricCard label="Best day" value="Sun" sub="82 / 100" />
        <MetricCard label="Avg. study time" value="98m" sub="per day" />
        <MetricCard label="Deadlines on time" value="83%" sub="last 30 days" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 18 }}>
          <SectionTitle>Productivity trend</SectionTitle>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={productivityHistory}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} width={26} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="value" stroke="var(--blue)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card style={{ padding: 18 }}>
          <SectionTitle>Study time</SectionTitle>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyTimeHistory}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="minutes" fill="var(--blue)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card style={{ padding: 18 }}>
          <SectionTitle>Attendance trend</SectionTitle>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrend}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} />
                <YAxis domain={[65, 80]} tick={{ fontSize: 11, fill: "var(--text-faint)" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area type="monotone" dataKey="value" stroke="var(--yellow)" fill="var(--yellow-soft)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card style={{ padding: 18 }}>
          <SectionTitle>Insights</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 13, padding: 12, borderRadius: 8, background: "var(--green-soft)", color: "var(--text)" }}>Your productivity increased 12% this week.</div>
            <div style={{ fontSize: 13, padding: 12, borderRadius: 8, background: "var(--blue-soft)", color: "var(--text)" }}>You are most productive between 7 PM and 10 PM.</div>
            <div style={{ fontSize: 13, padding: 12, borderRadius: 8, background: "var(--yellow-soft)", color: "var(--text)" }}>Machine Learning attendance has declined for 3 weeks in a row.</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* =========================================================================
   GOALS PAGE
   ========================================================================= */
function GoalsPage({ goals }) {
  const overall = Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length);
  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 680, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Goals</h1>
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>PRIMARY GOAL</div>
        <div style={{ fontSize: 17, fontWeight: 650, marginBottom: 14 }}>{STUDENT.goal}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>
          <span>Overall progress</span><span>{overall}%</span>
        </div>
        <ProgressBar value={overall} tone="blue" height={8} />
      </Card>
      <Card style={{ padding: 8 }}>
        {goals.map((g, i) => (
          <div key={g.id} style={{ padding: "14px 16px", borderTop: i === 0 ? "none" : "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>
              <span>{g.title}</span><span style={{ color: "var(--text-muted)", fontWeight: 500 }}>{g.progress}%</span>
            </div>
            <ProgressBar value={g.progress} tone={g.progress >= 90 ? "green" : g.progress >= 50 ? "blue" : "yellow"} />
          </div>
        ))}
      </Card>
    </div>
  );
}

/* =========================================================================
   FOCUS MODE
   ========================================================================= */
function FocusPage({ tasks, setTasks, focusTask, setFocusTask, setPage, focusDuration, setFocusDuration }) {
  const [seconds, setSeconds] = useState(focusDuration * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const task = focusTask || tasks.find(t => !t.done);

  // Keep the countdown in sync with the shared duration control as long as
  // a session hasn't actually started yet.
  useEffect(() => { if (!running && !done) setSeconds(focusDuration * 60); }, [focusDuration]);

  useEffect(() => {
    if (!running) return;
    if (seconds <= 0) { setRunning(false); setDone(true); return; }
    const id = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(id);
  }, [running, seconds]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const finish = (completed) => {
    if (completed && task) setTasks(ts => ts.map(t => t.id === task.id ? { ...t, done: true } : t));
    setDone(false); setSeconds(focusDuration * 60); setRunning(false); setFocusTask(null); setPage("tasks");
  };

  return (
    <div className="sos-fade-in" style={{ minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.5, color: "var(--text-faint)", marginBottom: 18 }}>FOCUS MODE</div>
      {!done ? (
        <>
          <div style={{ fontSize: 17, fontWeight: 650, marginBottom: 4, textAlign: "center" }}>{task ? task.title : "Free focus session"}</div>
          {task && <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 22 }}>{task.subject}</div>}
          <div style={{ fontSize: 62, fontWeight: 300, letterSpacing: -1, fontVariantNumeric: "tabular-nums", margin: "10px 0 16px" }}>{mm}:{ss}</div>
          {!running && seconds === focusDuration * 60 && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <button className="sos-scale" onClick={() => setFocusDuration(d => Math.max(5, d - 5))} style={stepperBtn}>−</button>
              <span style={{ fontSize: 12.5, color: "var(--text-muted)", minWidth: 60, textAlign: "center" }}>{focusDuration} min</span>
              <button className="sos-scale" onClick={() => setFocusDuration(d => Math.min(120, d + 5))} style={stepperBtn}>+</button>
            </div>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setRunning(r => !r)} className="sos-scale" style={{ ...btnPrimary, padding: "10px 22px", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
              {running ? <Pause size={14} /> : <Play size={14} />} {running ? "Pause" : "Start"}
            </button>
            <button onClick={() => { setSeconds(focusDuration * 60); setRunning(false); }} className="sos-scale" style={{ ...btnGhost, padding: "10px 16px" }}><RotateCcw size={14} /></button>
          </div>
        </>
      ) : (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Did you complete this task?</div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={() => finish(true)} className="sos-scale" style={{ ...btnPrimary, padding: "9px 16px" }}>Yes, completed</button>
            <button onClick={() => finish(false)} className="sos-scale" style={{ ...btnGhost, padding: "9px 16px" }}>Not yet</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   SETTINGS (placeholder)
   ========================================================================= */
function SettingsPage({ dark, setDark }) {
  return (
    <div className="sos-fade-in" style={{ padding: "22px 24px 60px", maxWidth: 560, margin: "0 auto" }}>
      <h1 style={{ fontSize: 19, fontWeight: 650, marginBottom: 16 }}>Settings</h1>
      <Card style={{ padding: 18, marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Profile</div>
        <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 2 }}>
          {STUDENT.name}<br />{STUDENT.college}<br />{STUDENT.course} · Semester {STUDENT.semester}<br />Goal: {STUDENT.goal}
        </div>
      </Card>
      <Card style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Appearance</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Switch between light and dark theme</div>
        </div>
        <button onClick={() => setDark(v => !v)} className="sos-scale" style={btnGhost}>{dark ? "Light mode" : "Dark mode"}</button>
      </Card>
    </div>
  );
}

/* =========================================================================
   QUICK ADD MODAL
   ========================================================================= */
function QuickAddModal({ onClose, onAdd }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("Assignment");
  const [due, setDue] = useState(0);
  const [est, setEst] = useState(60);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }} onClick={onClose}>
      <div className="sos-fade-in" onClick={e => e.stopPropagation()} style={{ width: 380, background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)", padding: 20, boxShadow: "0 16px 48px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: 14.5, fontWeight: 650 }}>New task</span>
          <button onClick={onClose} style={{ border: "none", background: "none", color: "var(--text-faint)" }}><X size={16} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input autoFocus placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} />
          <div style={{ display: "flex", gap: 8 }}>
            <input placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} style={{ ...inputStyle, flex: 1.2 }} />
            <select value={type} onChange={e => setType(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
              {TASK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <select value={due} onChange={e => setDue(Number(e.target.value))} style={{ ...inputStyle, flex: 1 }}>
              <option value={0}>Due today</option>
              <option value={1}>Due tomorrow</option>
              <option value={2}>Due in 2 days</option>
              <option value={3}>Due in 3 days</option>
              <option value={5}>Due in 5 days</option>
              <option value={7}>Due in a week</option>
              <option value={14}>Due in 2 weeks</option>
            </select>
            <input type="number" placeholder="Est. minutes" value={est} onChange={e => setEst(Number(e.target.value))} style={{ ...inputStyle, flex: 1 }} />
          </div>
          <button
            className="sos-scale"
            style={{ ...btnPrimary, marginTop: 4, padding: "10px 0" }}
            onClick={() => {
              if (!title.trim()) return;
              // Only raw fields go out — no priority. StudentOS decides that server-side.
              onAdd({ title, subject, type, dueInDays: due, estMinutes: est || 30 });
              onClose();
            }}
          >
            Add task
          </button>
        </div>
      </div>
    </div>
  );
}
const inputStyle = { width: "100%", height: 36, borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg)", padding: "0 10px", fontSize: 13, color: "var(--text)", outline: "none" };

/* =========================================================================
   ROOT APP
   ========================================================================= */
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);
  const [subjects, setSubjects] = useState(SUBJECTS);
  const [deadlines] = useState(initialDeadlines);
  const [exams] = useState(EXAMS);
  const [goals] = useState(GOALS);
  const [focusTask, setFocusTask] = useState(null);
  const [focusDuration, setFocusDuration] = useState(25); // minutes — shared by the Dashboard widget and Focus Mode
  const [timetable, setTimetable] = useState(DEFAULT_TIMETABLE);
  const [academicCalendar, setAcademicCalendar] = useState(null);

  // "POST /tasks" — the frontend hands over raw fields only; TaskService
  // (the decision-engine boundary) is the sole place priority gets decided.
  const addTask = useCallback((draft) => setTasks(ts => [TaskService.createTask(draft), ...ts]), []);
  const goToFocus = useCallback((t) => { setFocusTask(t); setPage("focus"); }, []);
  const addClassManually = useCallback((entry) => {
    setTimetable(tt => {
      const next = { ...tt, [entry.day]: [...(tt[entry.day] || []), { t: entry.time, sub: entry.subject, type: entry.type, room: entry.room }] };
      next[entry.day] = [...next[entry.day]].sort((a, b) => a.t.localeCompare(b.t));
      return next;
    });
  }, []);
  // "POST /academic-calendar" — the calendar becomes the source of truth
  // for each subject's "held so far" count; attended is rescaled onto it
  // proportionally rather than reset, so real attendance history survives
  // both the first import and any later edit/re-import.
  const saveAcademicCalendar = useCallback((cal) => {
    setAcademicCalendar(cal);
    setSubjects(ss => CalendarEngine.reconcileSubjects(ss, cal, timetable, isoDate(new Date())));
  }, [timetable]);

  return (
    <div className={`sos${dark ? " dark" : ""}`} style={{ height: "100vh", display: "flex", overflow: "hidden" }} onClick={() => notifOpen && setNotifOpen(false)}>
      <style>{tokens}</style>
      <Sidebar page={page} setPage={setPage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Topbar page={page} dark={dark} setDark={setDark} setMobileOpen={setMobileOpen} notifOpen={notifOpen} setNotifOpen={setNotifOpen} />
        <div style={{ flex: 1, overflowY: "auto" }}>
          {page === "dashboard" && <DashboardPage tasks={tasks} setTasks={setTasks} deadlines={deadlines} setPage={setPage} setFocusTask={goToFocus} focusDuration={focusDuration} setFocusDuration={setFocusDuration} />}
          {page === "tasks" && <TasksPage tasks={tasks} setTasks={setTasks} setFocusTask={goToFocus} onOpenAdd={() => setQuickAddOpen(true)} />}
          {page === "deadlines" && <DeadlinesPage deadlines={deadlines} />}
          {page === "timetable" && <TimetablePage timetable={timetable} onSaveTimetable={setTimetable} onAddClass={addClassManually} />}
          {page === "attendance" && <AttendancePage subjects={subjects} setSubjects={setSubjects} timetable={timetable} academicCalendar={academicCalendar} onSaveCalendar={saveAcademicCalendar} />}
          {page === "exams" && <ExamsPage exams={exams} />}
          {page === "analytics" && <AnalyticsPage />}
          {page === "goals" && <GoalsPage goals={goals} />}
          {page === "focus" && <FocusPage tasks={tasks} setTasks={setTasks} focusTask={focusTask} setFocusTask={setFocusTask} setPage={setPage} focusDuration={focusDuration} setFocusDuration={setFocusDuration} />}
          {page === "settings" && <SettingsPage dark={dark} setDark={setDark} />}
        </div>
      </div>
      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} onAdd={addTask} />}
    </div>
  );
}
