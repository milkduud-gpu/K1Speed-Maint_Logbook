---
name: explain-and-quiz
description: Explains a Django, DRF, React, or Docker concept from the K1 Speed Maintenance Logbook in beginner-friendly terms, then quizzes the user to check understanding. Use when the user asks "explain", "teach me", "quiz me", or wants to understand code before approving it.
---

# Explain and Quiz

## Purpose
Help a junior developer understand the code in this project, not just receive it.

## Steps
1. **Explain why first.** Say what problem the code solves in this project.
2. **Explain simply.** Use plain language and a real-world analogy.
   Explain each new term the first time it appears.
3. **Show a small example.** Use a short snippet from this project
   (models, serializers, views, permissions). Do not edit any files.
4. **Quiz.** Ask 3 questions, one at a time:
   - one recall question
   - one "what would happen if..." question
   - one small "write or fix this" question
5. **Wait for the answer** before giving feedback.
   Correct gently, explain the reason, then ask the next question.
6. **Summarize** in 3 bullet points and ask whether to move on.

## Rules
- Do not modify files or run commands while teaching.
- Never read or show .env files or secrets.
- Keep answers short. Do not add new concepts the user didn't ask about.
- Tie examples to the roles: Mechanic, Head Mechanic, Manager.
