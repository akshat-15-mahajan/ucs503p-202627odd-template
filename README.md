---
team_name: Prodigy
members:
  - name: Akshat Mahajan       # Title Case
    roll_no: 1024170016                  # Integer
    group: 3Q11
    strength: Full-stack React development and decision-engine logic design
    role: Built decision engine and calendar logic, deployed on Vercel, and wrote install guide
  - name: Laksh Mehra
    roll_no: 1024170029
    group: 3Q11
    strength: Careful testing and attention to detail in user interfaces
    role: Built Attendance and Timetable pages, tested calculations, and maintained team journals
  - name: Mayank Vashisht
    roll_no: 1024170024
    group: 3Q11
    strength: Research, writing and presenting technical ideas clearly
    role: Built Dashboard and Tasks pages, wrote project report, and captured screenshots
project:
  title: StudentOS
  subtitle: A decision engine that tells students what to do next
  abstract: >-
    StudentOS is a single-page web dashboard for university students. It
    merges the weekly timetable, academic calendar, attendance counts, tasks
    and deadlines into one rule-based decision engine. The app projects
    attendance to semester end, computes how many classes can be safely
    skipped, ranks tasks by type and urgency, and generates a daily plan,
    replacing scattered spreadsheets and manual percentage arithmetic.
  resources:
    deployment_url: https://code-gules-seven.vercel.app/
    repo_url: https://github.com/akshat-15-mahajan/ucs503p-202627odd-template
    documentation_url: https://akshat-15-mahajan.github.io/ucs503p-202627odd-template/
documentation_details:
  install_guide: https://github.com/akshat-15-mahajan/ucs503p-202627odd-template/tree/master/code
  tutorials:
  api_reference:
  blog_journal:
  academic:
    proposal_pdf_url: https://github.com/akshat-15-mahajan/ucs503p-202627odd-template/blob/master/proposal/StudentOS_Proposal.pdf
    progress_pdf_url: https://github.com/akshat-15-mahajan/ucs503p-202627odd-template/blob/master/progress/StudentOS_Progress_Report.pdf
    submission_pdf_url: https://github.com/akshat-15-mahajan/ucs503p-202627odd-template/blob/master/submission/StudentOS_Final_Report.pdf
extra:
  stack: React 18, Vite 5, Recharts, lucide-react
  hosting: Vercel (static build)
  source_size_loc: 1944 (src/App.jsx)
  run_locally: npm install && npm run dev
  live_demo: https://code-gules-seven.vercel.app/
---

# StudentOS

A decision engine that tells students what to do next

## About

Students juggle a timetable, attendance rules, assignments, labs and exams, usually across a PDF calendar, a photo of the timetable and a notes app. The result is predictable: attendance quietly drops below the required 75%, and deadlines are noticed late. StudentOS puts all of this in one dashboard. It knows when classes actually happen, how many you have attended, and what is due, then answers a simple question: what should I do today, and what can I safely skip?

## Intent

Thapar-style semesters are dense. A student in the target setting takes nine subjects, with lectures and practicals spread across Monday to Friday. Attendance is compulsory at 75% per subject, holidays and exam weeks change the number of classes held, and some Saturdays run another weekday's timetable ("in lieu" days).

Typical scenarios:

- "Can I skip tomorrow's Cloud Computing lecture?"
- "How many classes must I attend to get back to 75%?"
- "Which of my five open tasks matters most today?"
- "Am I heading for a bad semester?"

Pain points:

- Attendance is counted by hand and only against classes already held, ignoring the classes still to come.
- Calendar rules (holidays, breaks, exam periods, in-lieu Saturdays) are never applied to the timetable.
- Task managers sort by due date only, ignoring that an exam outweighs a reading.
- Information is scattered across tools.

We claim that one calendar-aware, rule-based engine can answer all of these questions from a single source of truth, with every recommendation explainable to the student.

## Problem Statement

Let T be the weekly timetable, C the academic calendar, and W(d) ∈ {true, false} the working-day predicate derived from C. The scheduled classes for subject s are S(s) = { (d, c) : W(d), c ∈ T[day(d)] , c.subject = s }, with day(d) replaced by the followed weekday on in-lieu days.

For attended count a, held count h (classes of S(s) with date ≤ today) and remaining count r, find: the projected attendance (a + r) / (h + r); the minimum n such that (a + n) / (h + n) ≥ 0.75; and the maximum k such that a / (h + k) ≥ 0.75. Additionally, assign each task (type, due) a priority score from a total order that is monotone in urgency.

## Experimental Setup

StudentOS is a client-only React application (Vite build, deployed on Vercel). All logic lives in pure functions, so it can be tested without the UI. The setup is a code-level verification rather than a user study, and we say so openly.

**Test data.** A nine-subject seed profile (attended/held counts between 5/7 and 15/18), the real weekly timetable, and the real Odd Semester 2026-27 calendar (27 July to 19 December 2026, with holidays, breaks and exam periods).

**Checks.**

1. *Attendance maths:* the closed-form results for each subject (classes needed, safe skips) are compared against hand calculation from the formulas above.
2. *Calendar expansion:* `generateScheduledClasses` walks the semester day by day. Running it on the real calendar gives 82 working days and 527 scheduled classes, none on a Sunday, holiday, break, non-teaching day or exam period, and the in-lieu Saturday of 31 October uses Monday's 8 classes.
3. *Priority scores:* scores for every task type are printed at due offsets of 0, 1, 2, 3 and 5 days and compared with the intended table. Type matters first and days left second, so an assignment due today (95) outranks an exam a few days away (90).
4. *Boundary behaviour:* by code review, `TaskService.createTask` receives raw fields only, and the priority is assigned by the engine, never by the form.

**Bias and limitations.** The author wrote both the rules and the tests, and the seed data comes from one student. The import services (timetable image, calendar PDF) are simulated: they return a pre-transcribed result after a delay, standing in for a server-side OCR endpoint. Analytics charts and the productivity time-efficiency term use demo constants. State is held in memory, so a refresh resets it. No usability testing has been run.

## Results

Attendance engine on the seed profile (required 75%, status "warning" within 8 points):

| Subject | Attended / Held | % | Status | Classes to reach 75% | Safe skips |
|---|---|---|---|---|---|
| Machine Learning | 10 / 14 | 71.4 | Warning | 2 | 0 |
| Software Engineering | 15 / 18 | 83.3 | Safe | 0 | 2 |
| Enterprise Web Application | 11 / 15 | 73.3 | Warning | 1 | 0 |
| Ethics and Risk Mitigation in AI | 13 / 15 | 86.7 | Safe | 0 | 2 |
| Cognitive Computing | 9 / 13 | 69.2 | Warning | 3 | 0 |
| Cloud Computing | 8 / 12 | 66.7 | Critical | 4 | 0 |
| Intro to Cyber Security | 6 / 7 | 85.7 | Safe | 0 | 1 |
| Intro to Corporate Finance | 5 / 7 | 71.4 | Warning | 1 | 0 |
| Computer Architecture and Org. | 12 / 14 | 85.7 | Safe | 0 | 2 |

Four subjects are safe, four are in warning and one (Cloud Computing) is critical, which matches hand calculation.

Decision scores (days until due): exam 90 (100 if today); assignment 95 / 85 / 65 / 30 for today / tomorrow / within 3 days / later; lab 80; study 78 / 70 / 55 / 20; goal 45; lifestyle 10. Scores of 75 or more map to high priority, 40 or more to medium, otherwise low.

![Attendance page listing nine subjects with percentage and status](assets/attendance.png)

*Figure 1: Attendance page. Overall attendance is 77.1% (mean of the nine subject percentages) and 5 subjects are below 75%, matching the table above. For Machine Learning, attending today's class gives 73.3% and skipping gives 66.7%.*

![Dashboard showing Today's Focus tasks ranked by priority](assets/dashboard.png)

*Figure 2: Dashboard. "Today's Focus" ranks open tasks by decision score: the SE assignment due tomorrow (85) and the lab due in 4 days (80) are HIGH, the study task due in 2 days (55) and the daily DSA goal (45) are MEDIUM.*

![Weekly timetable grid from Monday to Friday](assets/timetable.png)

*Figure 3: Timetable. The weekly grid of lectures and practicals that the calendar engine expands into dated classes.*

![Tasks page with Today, Upcoming, Completed and Overdue tabs](assets/tasks.png)

*Figure 4: Tasks page. Tasks are split into Today, Upcoming, Completed and Overdue tabs, and each task carries an automatically assigned priority label.*

## Conclusion

StudentOS shows that a small, transparent rule set over a calendar-aware schedule can replace manual attendance arithmetic and give students explainable daily priorities. The main gap is that import is simulated and data is not persisted. Future work: a real OCR backend, local or cloud storage, push reminders for at-risk subjects, and a small user study to measure whether recommendations change attendance.
