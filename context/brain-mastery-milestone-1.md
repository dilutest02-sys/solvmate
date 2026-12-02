# Brain Mastery milestone 1 · Feature map and test lesson

Prepared for owner review on 2026-11-29. This is the handoff for the independent paid pilot. Brain Mastery uses a one-time external payment followed by manual assignment, self-paced phone lessons, and personal follow-up after graduation.

## Feature map

| Feature | Reference and pattern | Solvmate implementation and verification |
| --- | --- | --- |
| Individual assignment | [Frappe Learning](https://docs.frappe.io/learning/setup-guide/your-first-steps-with-frappe-learning) documents selecting a student from a course dashboard. | The [identity repository](../lib/server/identity/prisma-repository.ts#L248) currently upserts a default enrollment on activation. Separate activation from assignment for the pilot. Test with two active students assigned different courses. Check course lists, lesson requests, asset requests, and progress writes. |
| Course organization | Frappe groups lessons by chapter. | Map course, chapter, and lesson to the existing Track, Chapter, and LessonNode in the [Prisma schema](../prisma/schema.prisma). Use explicit course IDs in pilot operations. |
| Studio editing and publication | [LearnHouse](https://docs.learnhouse.app/platform/editor) documents stacked blocks, preview, and version history. | Save editable drafts and validate all five card types on publish. Reuse the student renderer for preview without recording progress. The existing LessonVersion requires an asset and manifest. Define how a structured card edition fits that contract in the Studio spec. |
| Exercise feedback and timing | [Oppia](https://github.com/oppia/oppia) and [Perseus](https://github.com/Khan/perseus) provide references for responses and feedback. [jsPsych](https://github.com/jspsych/jsPsych) provides a timed activity reference. | Author answer feedback alongside the question. Record reading time and comprehension separately. Preserve earlier cards and offer a new timed run after backgrounding. |
| Sequential completion | [Kolibri](https://github.com/learningequality/kolibri) provides a reference for separate attempts and progress. | Use lesson sessions and NodeCompletion as starting points. A submitted attempt counts at any score. Confirm one unlock and one graduation even when a request is retried. |

These repositories are behavior references. The implementation will use original code for Solvmate's course rules and original teaching content. Track the source, version, exact files, and applicable license notices for third-party code deliberately adopted.

## Original test lesson · Read for structure, then recall

**Course:** Brain Mastery  
**Chapter:** Reading with a purpose  
**Learning outcome:** Identify the main idea and a supporting detail, then retrieve the idea from memory.  
**Expected length:** About five minutes.

1. **Note · Read with a question.** Before starting a paragraph, ask yourself, “What is the writer trying to explain?” After reading, look away and say the answer in one sentence. Check the paragraph to see what you missed. Tap **Continue**.
2. **Diagram · A three-step reading loop.** Show three boxes connected in order: **Ask → Read → Recall**. Under them put **Choose a question → Find the main idea → Say it from memory**. Use this text as the diagram's alternative description. The diagram is an original asset to create during implementation. Tap **Continue**.
3. **Multiple choice · Pick a starting question.** “You're about to read about how a seed grows. Which question gives you a purpose?” Choices are **How does a seed begin to grow?** (correct), **How many lines are in the paragraph?**, and **Can I read every word faster?** Feedback explains that the first question gives a main idea to look for, counting lines measures length, and reading faster measures pace.
4. **Timed reading · The school garden.** Start the timer on **Start reading** and stop it on **Finished reading**. Hide the passage before showing the two questions below. Display words per minute and comprehension as separate results.

   > Maya and Dev planted the same kind of seed in two pots. They used the same soil and measured the same amount of water for each pot. One pot sat next to a bright window, while the other sat on a shelf farther from the glass. Each afternoon they counted new leaves and wrote down what they saw. At the end of the week, the plant by the window had more new leaves. They decided to repeat the comparison before drawing a conclusion.

   - “What did Maya and Dev change between the two pots?” Choices: **where the pots sat** (correct), the soil, the kind of seed.
   - “What did they decide to do at the end?” Choices: add more water to both pots, move both pots to the window, **repeat the comparison** (correct).

5. **Recall · Rebuild the reading loop.** “Type the three steps you learned earlier.” Accept Ask, Read, and Recall regardless of letter case or surrounding spaces. Award one point per distinct step and show all three after submission. A submitted response with zero correct steps still counts.

## Demo checks

- Create and reorder all five cards on a phone. Preview, publish, and then edit a draft while a student continues to see the published edition.
- Make a second lesson titled **Try the reading loop again**. A student leaving after the timed reading card should resume at the recall card. Submitting the recall with zero correct steps unlocks lesson two.
- When the browser backgrounds during timed reading, offer a fresh run. When a submission loses its connection, reconnect and resend it with the same submission ID. Verify that only one result is saved.
- Assign Brain Mastery to one student and another course to the second student. The second student cannot open Brain Mastery through a shared lesson or diagram link and cannot submit progress to it.
- In a separate one-lesson test course, finish twice and verify that the owner sees one graduation. Confirm the student can reopen the completed material.

## Handoff

Milestone 1 delivers the feature map, original test lesson, and demo checks. Its remaining technical questions belong to the milestones that implement them. The existing Brilliant adaptation Wayfinder tracks a separate effort.

**Paid-course access is the next milestone.** In the [identity repository](../lib/server/identity/prisma-repository.ts#L159), sign-in currently reads one enrollment for a supplied track and the active epoch. [Activation](../lib/server/identity/prisma-repository.ts#L288) also creates or retrieves that enrollment and records it in the activation audit event. Scope the pilot change to cover both paths. An active student with zero grants needs a working account and an empty course list. An existing enrollment must not silently become a Brain Mastery grant.

Verify real Clerk sign-in and database connectivity on a test deployment before claiming the access milestone is verified. The [progress tracker](progress-tracker.md) records the outstanding foundation checks. The demo checks above are acceptance scenarios for the build.
