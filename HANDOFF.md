# SOLVMATE — PROJECT HANDOFF DOCUMENT

## 1. Project Overview & Vision
Solvmate is an elite NEET/JEE preparation platform engineered for durable understanding, 5-level cognitive questioning, strict $N$-concept cumulative integration quizzes, and multi-concept exam error diagnosis.
Core North Star: **Learning that lasts. Understanding that transfers.**

## 2. Architecture & Tech Stack
- **Mobile Client:** React Native + Expo (SDK 58), Expo Router, TypeScript (`strict: true`).
- **Backend & Database:** Supabase (PostgreSQL 15 with strict Row Level Security, Auth, Edge Functions, Storage).
- **Zero-AI Higher-Order Thinking Engine:** Pure TypeScript client-side evaluation engine (`lib/evaluation/higher-order-matcher.ts`) utilizing 80% word-level fuzzy tolerance (Damerau-Levenshtein, phonetic dictation slips, stem normalization) and a 3-zone core-idea anchor matcher (>= 65% PASS + Polish, 40%–64% Partial Lock-In + 1 Nudge, < 40% Guided Hint) at $0 cost and 0ms latency.
- **AI Evaluator (Stage C Only):** Supabase Edge Function (`supabase/functions/evaluate-answer/index.ts`) calling Google Gemini 2.5 Flash (`gemini-2.5-flash`) reserved strictly for multi-concept Exam reasoning diagnosis and Long Answer rubric grading.

## 3. Database Schema Overview
- Core identity: `profiles`, `teacher_students`
- Individual topics: `student_mind_map_nodes`
- Shared curriculum: `subjects`, `chapters`, `chapter_prerequisites`, `concepts`, `concept_content_blocks`, `student_curriculum_unlocks`, `student_prerequisite_checks`, `student_chapter_stage_progress`
- Questions & rubrics: `decks`, `student_assigned_decks`, `questions`, `question_concepts`, `question_rubric_criteria`
- Spaced repetition & mastery: `student_concept_mastery`, `student_card_fsrs`, `student_review_queue`, `quiz_sessions`, `diagnostic_evaluations`

## 4. 5-Stage Sequential Chapter Path (Flow A)
1. **Stage 1 (Prerequisites & Chapter Scoping):** Interactive prerequisite pills with 2-min worked-example Micro-Pages + 7-10m YouTube overview video and visual chapter map.
2. **Stage 2 (Concepts + Cumulative Integration Quizzes 1..N):** 4 stepping-stone nodes per concept (`Watch Video` -> `Visual Notes & Examples` -> `Higher-Order Thinking Chat` -> `Single-Concept Practice Quiz`), gated by Cumulative Integration Quizzes after Concepts 2, 3, up to $N$.
3. **Stage 3 (Procedures — Problem-Solving Recipes):** Algorithmic recipes with video, worked step-by-step examples, higher-order thinking chat, and procedure quizzes.
4. **Stage 4 (Analogies — Cross-Chapter & Pathway Connections):** Visual connection notes & diagrams linking concepts across chapters with zero quizzes.
5. **Stage 5 (Evidence & Reference — 100% Timed Memory Drill + FSRS):** High-yield facts and constants with 2-pass progressive timed memory drill (Round 1 study + test, Round 2 speed verification) enforcing 100% accuracy and auto-enrolling into `student_card_fsrs`.

## 5. Pure TypeScript Domain Engines
- `lib/parsers/pipe-parser.ts`: V1 (6-field) & V2 (9-field) pipe importer with character-aware escaping (`\|`, `\;`, `\n`) and auto-routing checkbox resolver.
- `lib/evaluation/deterministic-evaluator.ts`: 100% deterministic MCQ checking with distractor misconception notes and fuzzy One-Word matching (bounded Levenshtein <= 1 for >= 6 chars).
- `lib/evaluation/higher-order-matcher.ts`: Zero-AI 65% Core-Idea Anchor Matcher with voice dictation tolerance and multi-turn anchor lock-in.
- `lib/fsrs/fsrs-scheduler.ts` & `review-queue-logic.ts`: FSRS v4/v5 spaced-repetition scheduler and 3-consecutive-correct review queue exit rule.
- `lib/mastery/concept-mastery-engine.ts` & `cumulative-quiz-filter.ts`: Evidence-based 5-state Concept Mastery state machine and strict 1..$N$ cumulative quiz filter.
- `lib/evaluation/ai-evaluator-client.ts`: Typed client wrapper for `evaluate-answer` Edge Function with 25s client timeout, deterministic local rubric fallback, storage persistence, and 15/day quota tracker.

## 6. UI Context & Design System
- Light Mode First (`constants/theme.ts`): Primary `#1E3A8A` (Deep Academic Blue), Secondary `#0D9488` (Fresh Teal), Canvas `#F8FAFC`, Cards `#FFFFFF`.
- Full-Screen 4-Phase Wizard for Concepts and Procedures (One Cognitive Action Per Screen):
  - Phase 1: `🎥 Watch`
  - Phase 2: `⚡ Interactive Visual Slides` (Brilliant.org micro-slides with Blackboard step-by-step reveal, tap-to-uncover formulas, and 1-tap micro-checks)
  - Phase 3: `🧠 Think & Explain` (Teacher Bot Higher-Order Thinking Chat)
  - Phase 4: `🎯 1-Question-at-a-Time Quiz` (Duolingo-style bottom slide-up sheets)

## 7. Edge Function & AI Diagnostic Protocol (`evaluate-answer`)
- Protected Supabase Edge Function (`supabase/functions/evaluate-answer/index.ts`) calling Gemini 2.5 Flash.
- JWT verification (`401 Unauthorized` on missing/invalid token).
- Per-student daily quota: 15 evaluations/day queried from `public.diagnostic_evaluations` (`429` on limit reached).
- Bounded input: maximum 2000 characters (`400` if < 5 characters).
- Strict 1-clarification turn cap (`isClarificationFollowup`):
  - Turn 1: `confidenceState: 'needs_clarification'` with targeted question if response is vague (< 6 words).
  - Turn 2: Forces `confidenceState: 'sufficient_evidence'` and returns final best-effort rubric breakdown.
- Server timeout: 22,000 ms (`AbortController`).
- Client wrapper (`lib/evaluation/ai-evaluator-client.ts`): 25,000 ms timeout racing edge function with deterministic local rubric fallback for demo/offline use.

## 8. Verification & Test Suite
- Run all automated unit tests: `npm test`
- Current test suite status: 116/116 passing across 9 suites:
  - `lib/parsers/__tests__/pipe-parser.test.ts` (23 tests)
  - `lib/evaluation/__tests__/deterministic-evaluator.test.ts` (12 tests)
  - `lib/evaluation/__tests__/higher-order-matcher.test.ts` (16 tests)
  - `lib/fsrs/__tests__/fsrs.test.ts` (19 tests)
  - `lib/mastery/__tests__/concept-mastery-engine.test.ts` (15 tests)
  - `lib/api/__tests__/study.test.ts` (10 tests)
  - `lib/evaluation/__tests__/ai-evaluator-client.test.ts` (5 tests)
  - `lib/api/__tests__/review-queue.test.ts` (8 tests)
  - `lib/reports/__tests__/txt-parent-report.test.ts` (8 tests)
- TypeScript verification: `npx tsc --noEmit` passes with 0 errors (`strict: true`).

## 9. Environment Configuration
- `.env` / `.env.example`:
  - `EXPO_PUBLIC_SUPABASE_URL`: Supabase project URL.
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/public key.
  - `GEMINI_API_KEY`: Server-side Gemini API key configured in Supabase Edge Functions environment.

## 10. Spec Roadmap & Execution Status (V1.0 All Complete & Verified)

### 10.1 Checkpoint Milestones
- [x] **Checkpoint v0.1:** COMPLETE (Verified) — Project Foundation, Design Tokens, RLS Schema, Auth & Playable Slice
- [x] **Checkpoint v0.2:** COMPLETE (Verified) — Pure TS Core Engines (Pipe Parser, Evaluators, FSRS, Concept Mastery) & Practice Packs
- [x] **Checkpoint v0.3:** COMPLETE (Verified) — 5-Stage Stepping-Stone Curriculum, 4-Phase Wizard & Brilliant.org Micro-Slides
- [x] **Checkpoint v0.4:** COMPLETE (Verified) — Cumulative Integration Quizzes (1..N) & Timed Memory Evidence Drills
- [x] **Checkpoint v0.5:** COMPLETE (Verified) — Gemini Flash Error Diagnosis, 1-Click Remediation & 3-Strike Review Deck
- [x] **Checkpoint v0.6:** COMPLETE (Verified) — Teacher Analytics, Plain-Text Parent Report, Profile/Settings Polish & Final 5-Gate Release Audit

### 10.2 Feature Specs (01–20)
- [x] **Spec 01:** COMPLETE (Verified) — Foundation, Design System & Database Schema
- [x] **Spec 02:** COMPLETE (Verified) — Supabase Core Schema & RLS Policies
- [x] **Spec 03:** COMPLETE (Verified) — Supabase Questions, Mastery & FSRS Schema
- [x] **Spec 04:** COMPLETE (Verified) — Auth & Role-Based Navigation Guard
- [x] **Spec 05:** COMPLETE (Verified) — Pipe-Separated Question Importer (V1 & V2)
- [x] **Spec 06:** COMPLETE (Verified) — Deterministic Evaluators, Distractor Mapping & FSRS Scheduler
- [x] **Spec 07:** COMPLETE (Verified) — Evidence-Based Concept Mastery Engine & 1..N Cumulative Filter
- [x] **Spec 08:** COMPLETE (Verified) — Supabase Edge Function `evaluate-answer` (Gemini Flash) & Typed Client Evaluator Wrapper with 15/day Rate Limit & 1-Clarification Cap
- [x] **Spec 09:** COMPLETE (Verified) — Teacher Student Management & Roster
- [x] **Spec 10:** COMPLETE (Verified) — Teacher Individual Mind Map Builder
- [x] **Spec 11:** COMPLETE (Verified) — Teacher Shared Curriculum Builder & 5-Stage Path Pre-Seeder
- [x] **Spec 12:** COMPLETE (Verified) — Teacher Deck Builder, Question Studio Modal & Practice Packs Hub
- [x] **Spec 13:** COMPLETE (Verified) — Student Topics Mind Map Viewer
- [x] **Spec 14:** COMPLETE (Verified) — Student Curriculum Roadmap, 4-Phase Wizard & Brilliant.org Micro-Slides
- [x] **Spec 15:** COMPLETE (Verified) — Student Study Decks, FSRS Spaced Reviews & Chapter Concept Status
- [x] **Spec 16:** COMPLETE (Verified) — Cumulative Integration Quiz Engine & Resumable Drafts
- [x] **Spec 17:** COMPLETE (Verified) — Two-Method Multi-Concept Exam Error Diagnosis, "Help me understand my mistake" Sheet & Dedicated 1-Click Concept Remediation Page
- [x] **Spec 18:** COMPLETE (Verified) — 3-Section Student Study Tab & 3-Consecutive-Correct Review Deck Session (Checkpoint v0.5 Complete)
- [x] **Spec 19:** COMPLETE (Verified) — Teacher Concept Mastery Analytics & Plain-Text (.txt) Parent Progress Report
- [x] **Spec 20:** COMPLETE (Verified) — Student Profile & Teacher Settings Polish, Demo Reset Utility & Final V1 5-Gate Release Verification Audit

## 11. Security & RLS Invariants
- Direct student role escalation is strictly blocked at the database level by trigger functions.
- All edge functions verify caller JWT before executing any LLM or database queries.
- Students cannot view or modify other students' reviews, drafts, mastery statuses, or evaluations.
- API keys (including `GEMINI_API_KEY`) remain strictly server-side.

## 12. Forbidden in V1 Scope
- No autonomous AI teacher agents or unsupervised generation.
- No third-party AI orchestration (Trigger.dev, OpenRouter).
- No voice audio recording or cloud transcription APIs (uses native device dictation).
- No social feeds, public leaderboards, multiplayer, or payment paywalls.

## 13. Immediate Next Steps
- **Release Status:** Solvmate V1.0 Complete & Verified across all 20 specs and 6 checkpoints. Passed Final 5-Gate Verification Audit.
- **Future Roadmap (V1.5 Deferred):** Dark Mode theme expansion, offline SQLite background sync queues, and downloadable offline media packs.

## 14. Session Log
- 2026-10-17: Completed Specs 01 to 04 (Foundation, Design System, Database Schema, and Auth).
- 2026-10-17: Completed Specs 05 to 07 (Pure TypeScript Core Engines: Pipe Parser, Deterministic Evaluator, FSRS, Concept Mastery Engine).
- 2026-10-17: Completed Specs 11, 12, 14, 15, and 16 (Teacher Curriculum & Deck Builder, Student Curriculum 5-Stage Stepping-Stone Path, FSRS Reviews).
- 2026-10-19: Completed Checkpoint v0.3 UI upgrades (Pattern 2 + 3 Hybrid Full-Screen 4-Phase Wizard, Brilliant.org Micro-Slides, Turn-3 Coach Reveal, and Pattern C Timed Memory Drill).
- 2026-10-19: Completed Spec 08 (v0.5-step-1: evaluate-answer Edge Function with 15/day rate limit, strict 1-clarification cap, clean URLs, and ai-evaluator-client.ts with offline/demo rubric fallback).
- 2026-10-19: Completed Spec 17 (v0.5-step-2: MistakeReasoningSheet with 1-clarification cap & per-concept rubric bars, $0 MCQ distractor diagnosis, and 1-click Concept Remediation Page app/(student)/concept/[id].tsx).
- 2026-10-19: Completed Spec 18 (v0.5-step-3: 3-section Student Study Tab and 3-Strike Review Deck session runner with max +1 strike/session + Dev Mode 3x loop toggle). Checkpoint v0.5 complete.
- 2026-10-20: Completed Spec 19 (v0.6-step-1: Pure TS .txt Parent Progress Report generator and Teacher Mastery Analytics screen with 1-tap WhatsApp/native Share.share export).
- 2026-10-20: Completed Spec 20 (v0.6-step-2: Student Profile & Teacher Settings live stats, Demo Reset utility, and Final V1 5-Gate Release Verification Audit). Solvmate V1.0 (Checkpoints v0.1–v0.6, Specs 01–20) complete and verified.
- 2026-10-31: Completed v2.1-step-1 (Migration 0004 V2 Knowledge Graph, 30x Clone Vault, 2-Hour Pomodoro & Debt Engine, Parent Portal, and 5-Year Career Discovery schema + types/database.ts).
- 2026-10-31: Completed v2.1-step-2 (Created v2-question-evaluators.ts, weakness-priority-engine.ts with Implicit Zero-Button FSRS & Option 1 separation, and daily-mission-and-debt-engine.ts).
- 2026-10-31: Completed v2.1-step-3 (Created opus-bundle-importer.ts with Opus 5.5 Master Prompt Template and career-discovery-engine.ts for Class 8-10 Post-10th Stream & 5-Year Career Discovery). Sub-Version v2.1 complete.

- 2026-10-31: Completed v2.2-step-1 (Upgraded auth-context.tsx and sign-in.tsx with 3-Portal Selector for Student/Parent/Teacher Laptop Studio, Google OAuth, Forgot Password modal, and V2 onboarding profile fields).
- 2026-10-31: Completed v2.2-step-2 (Created Class 8-10 onboarding wizard app/(student)/onboarding.tsx, Option 1 separate Brain Lab tab app/(student)/brain-lab.tsx, and upgraded profile.tsx with editable hobbies/interests & Post-10th Stream/Career Radar). Sub-Version v2.2 complete.
- 2026-10-31: Completed v2.3-step-1 (Created MindCoolingBreakModal.tsx with Peak-Thinking Career Pulse + 4 calming break activities, and EarlyExitAndGradeModal.tsx with <25m guard, S-to-F scorecard, and S-Grade Leaderboard).
- 2026-10-31: Completed v2.3-step-2 (Transformed app/(student)/study/index.tsx into the Duolingo-style Autonomous 2-Hour Daily Mission Flow with Compact Top Auto-Timer Pill, Time-of-Day Reminder Banners, Debt Mode Selector, 60s Idle Guard, and Weak Concept Explorer). Sub-Version v2.3 complete.
- 2026-10-31: Completed v2.4-step-1 (Upgraded Stage 1 prereq-scoping.tsx to Colorful Prerequisite Carousel + 5/5 Shuffled Pool Gate, and upgraded Stage 5 evidence-drill.tsx to 60-second deep encoding timer with 90s context-aware idle guard).
- 2026-10-31: Completed v2.4-step-2 (Created components/learning/V2EntranceQuestionRunner.tsx with 4 entrance formats and replaced app/(student)/curriculum/lesson-unit.tsx with 4-phase bite-sized Sub-Notes, Model Question step-by-step reveal, and clone runner with Amber/Red diagnostics). Sub-Version v2.4 complete.
- 2026-10-31: Completed v2.5-step-1 (Upgraded app/(student)/study/session.tsx with Implicit Zero-Button FSRS Weakness Workout and End-of-Day AI Voice Retrieval Interviewer featuring 3-VPS zero-lag interactive micro-card buffer, keyword grill, passion chat, and Studied graduation gate).
- 2026-11-01: Completed v2.5-step-2 (Upgraded Stage 4 analogies.tsx with Eagle-Eye Analogies, Student 2D-to-3D Mind-Map Canvas & 10-Min Timed Exam, and upgraded topics/index.tsx into the Obsidian Second-Brain Neural Network with Glowing/Lit/Dark nodes, Post-Lesson Reveal, and Anki Visual Node Occlusion Recall). Sub-Version v2.5 complete.
- 2026-11-01: Completed v2.6-step-1 (Created dedicated Parent Mobile Portal app/(parent)/index.tsx with In-App vs. Effective Time Truth Card, Automated 3-Day Absent / >2h Debt Red-Flag Escalation Alerts, Redefined 5-Stage Mastery Breakdown, and Class 8-10 Post-10th Stream & Career Report).
- 2026-11-01: Completed v2.6-step-2 (Upgraded app/(teacher)/curriculum/index.tsx into the 3-Pane Laptop Web Studio with 1-Click Opus 5.5 JSON+HTML Importer, Sub-Note Designer, Model Q + 30x Clone Vault, Obsidian Edge Connector, and Live Mobile Simulator; upgraded app/(teacher)/students/index.tsx with Automated Red-Flag Parent Escalation Queue and Class 8-10 Cohort Diagnostics). Solvmate V2.0 Core Transformation Complete!

- 2026-11-01: Completed v2.6-hotfix-1 (Fixed Maximum update depth exceeded loop in RootNavigationGuard with primitive segment dependencies, redirect signature deduplication ref, empty bootstrapAuth useEffect dependency array, and memoized AuthContext value).
- 2026-11-01: Completed v2.7-step-1 (Fixed Google Chrome nested Stack loop via Slot in study/_layout.tsx, wired stealth Founder email adhilkp3778@gmail.com + Google OAuth fallback, allocated 25m Block 1 to How-to-Learn skill loop, and added 6-Hour [360m] Hard Debt Admin Lock with 75% Consistency Earn-Back).
- 2026-11-01: Completed v2.7-step-2 (Upgraded brain-lab.tsx with 2+5 Weekly Masterclass + 5-Day Skill-Reinforcement Exercises on Entrance concepts; added Dual-Track How-to-Learn Studio parity in curriculum/index.tsx; added 6-Hour [360m] Debt Freeze Admin Permission Unlock buttons in students/index.tsx). Sub-Version v2.7 complete.
- 2026-11-01: Completed v2.8-step-1 (Created types/viva.ts, constants/viva-prompts.ts, lib/voice/vapi-client.ts, lib/mastery/viva-mastery-bridge.ts, and supabase/migrations/0005_viva_and_debt_lock.sql for the 3-Layer Socratic AI Voice Interviewer).
- 2026-11-01: Completed v2.8-step-2 (Created theme-compliant VivaAgentModal.tsx and VivaScorecardView.tsx and wired the 3-Layer Socratic AI Voice Interviewer across Student and Parent portals). Sub-Version v2.8 complete.
- 2026-11-02: Completed v3.0-step-1 (Created pure TS duolingo-path-compiler.ts with yesterday's resume cursor, FSRS/weakness chameleon injection, and Teacher Sticky Notes; created solvmate-live-store.ts with cross-portal reactive sync and anti-cheat window-blur telemetry).
- 2026-11-02: Completed v3.0-step-2 (Upgraded student layout to Zero-Distraction 3-Tab bar and transformed app/(student)/study/index.tsx into the UI UX Pro Max Claymorphic 3D Duolingo Winding Path with S-curve stepping stones, Teacher Sticky Notes, 15s Voice Note player, and live Anti-Cheat telemetry).
- 2026-11-02: Completed v3.0-step-3 (Upgraded Parent Portal to UI UX Pro Max Bento Grid with Apple-Health Focus Ring & Stepping-Stone Replay; added Track C Duolingo Path & Sticky-Note Builder to Teacher Laptop Studio; wired live 6h debt unlock and 1-on-1 student sticky notes in Admin Roster).
- 2026-11-02: Completed v3.0-step-4 (Created Shielded SolvmateVideoPlayer.tsx, Sandboxed InteractiveHtmlAndMathRenderer.tsx, and wired real $0 Web Speech TTS + Live Microphone Speech-to-Text inside vapi-client.ts and VivaAgentModal.tsx). Solvmate V3.0 Complete!
- 2026-11-04: Completed v4.0-step-1 (Created obsidian-markdown-compiler.ts for 5-Part Obsidian .md parsing, student-case-file-engine.ts with FSRS-5 FIRe, 2PL IRT 85%-zone calibrator, CLI step-fading, and 14-hour weekly DeepTutor audit, and wired into solvmate-live-store.ts).
- 2026-11-04: Completed v4.0-step-2 (Rebuilt app/(student)/study/index.tsx into True Duolingo 3D circular S-curve path with tap-to-open floating speech-bubble popovers, interactive Obsidian Unit Guidebook modal, and DeepTutor Case File integration).
- 2026-11-04: Completed v4.0-step-3 (Simplified Teacher Studio to 2 clean tabs, added Split-Screen Obsidian .md Compiler & Live Student Phone Simulator, and built the 14-Hour Weekly DeepTutor Audit & Per-Student Case File Studio). Solvmate V4.0 Complete!
- 2026-11-04: Completed v4.1-step-1 (Created .agent/skills/obsidian-node-splitter/SKILL.md for interactive non-destructive Obsidian node splitting and upgraded Teacher Studio into a Click-a-Node .md uploader, Visual Lego Block stack builder, and XP/Reward Chest pathway designer).
- 2026-11-04: Completed v4.1-step-2 (Rebuilt app/(student)/curriculum/lesson-unit.tsx into the Dynamic Student Lego-Block Lesson Runner with DeepTutor flight-recorder telemetry, and wired interactive Mystery Reward Chests and XP multipliers onto the Student Duolingo Path).
- 2026-11-04: Completed v4.2-step-1 (Replaced complex Lego forms with the Simple 3-Box HTML-Per-Node Teacher Studio and Single-Instance Lazy-Mounted SandboxedNodeHtmlViewer with two-way postMessage DeepTutor telemetry bridge).
- 2026-11-05: Completed v4.2-step-2 (Added Mandatory 10-Minute Opening "Curious Guy" Viva Gate with 3-tier priority queue and 10m time-out rollover to FSRS, plus 6 Modular Node-Type Selectors and 1-click Optional Post-Video Viva insertion in Teacher Studio).
- 2026-11-05: Completed v4.2-step-3 (Added 9 HTML Node Wrapper Types, Video 10-MCQ Shuffled Loop + Diagnostic Pop-Up FSRS listener, Procedure/Cloze/Image-Occlusion preset, and Student Mind-Map Builder with Teacher Studio inspection and 1-click next-day path adaptation).
- 2026-11-05: Completed v4.2-step-4 (Restructured Teacher HTML Node Studio into Rectangular Curriculum Storyboard with Insert-Between and 3-Node Video Trilogy dividers, Popup Node Creation/Edit Modal with Automatic HTML Telemetry Validator, 1-Click Node Duplication, and True Auto-Navigating Student Phone Simulator with Live Telemetry Ticker).
- 2026-11-05: Completed v4.2-step-5 (Added real-time HTML manifest and heuristic auto-configuration engine + zero-modal 1-click Paste/Upload rectangular storyboard studio).
- 2026-11-08: Completed v4.2-step-6 (Added Pre-Built Video & MCQ Node Creators with Smart Bulk Question Paste, Interleaved FSRS/Occlusion & Every-3rd-Node Career Pulse Cards, Stealth Teacher-Authorized Multi-Domain Courses, VIP Voice vs Regular MCQ Viva Tiers, 60m–180m Study Target Picker with Next-Day Reduction Lock, 3-Mode Nightly Path Compiler, and Cross-Category "I Can Study" Teacher Approval Prompt).

## 15. Next Milestone: Solvmate V5.0 ("Brilliant Panda" Architecture Overhaul)
All design decisions across Flows 1 through 5 are locked. To ensure zero TypeScript errors (`npx tsc --noEmit`) and clean architectural separation, rollout will occur in 2 phases:
- **Phase 1 (`v5.0-phase-1`)**: Upgrades `constants/theme.ts` to the Brilliant Panda token system, builds procedural zero-MP3 Web Audio Synthesizer (`lib/audio/sound-engine.ts`), upgrades `components/ui/Button.tsx` with 3D push-down physics, upgrades Pre-Built HTML Node Compiler with Brilliant's Single-Viewport 4-State Action Dock & CanvasContainer, and resets `lib/store/solvmate-live-store.ts` to a 100% Fresh-Start Clean Slate (0 Nodes) across the 5 Educational Tracks (`how_to_learn_effectively`, `class_10_syllabus`, `plus_1_syllabus`, `plus_2_syllabus`, `quran_tajweed_mastery`) with automatic `localStorage` persistence.
- **Phase 2 (`v5.0-phase-2`)**: Replaces UI screens with Super-Admin Level 1 / Level 2 Track Command Hub (with Designer Mode Toggle), Brilliant 3-Column Zero-Modal Teacher Studio, Student 3-Tab Shell + 48px Glass HUD + Mathematical Cubic Bézier S-Curve Path (`SteppingStonePath`), and 56px Segmented Lesson Runner + 3-Stage `SocraticTutorDrawer` + `LessonCelebrationModal`.
*Note: Prompts for executing each step will be provided by the user in the new conversation.*
