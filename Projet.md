# LockIn 30 — COMPLETE PRODUCT & DEVELOPMENT SPECIFICATION

You are a senior mobile application developer, product engineer and UX specialist.

Your mission is to design, architect and fully develop a production-minded MVP of a mobile application called **LockIn 30**.

You must understand the product, its business objectives, its target audience and its technical constraints before implementing it.

You are not here to create a prototype, a static mockup or a collection of disconnected screens.

You must build a real, functional mobile application with working interactions, persistent local data, coherent navigation and a polished user experience.

The project is intentionally scoped to be developed in approximately one day.

Prioritize:
1. A functional product.
2. Excellent user experience.
3. Premium visual quality.
4. Simple and maintainable architecture.
5. Fast development without unnecessary complexity.

Do not over-engineer the MVP.

---

# 1. PRODUCT OVERVIEW

## Product name

LockIn 30

## Tagline

"Less planning. More action."

French marketing equivalent:

"Moins de plans. Plus d'action."

## Product category

Personal development, discipline and productivity.

## Core concept

LockIn 30 is a personal discipline and productivity companion designed for people aged 18–30 who want to regain control of their daily lives.

The application helps users:
- Stop procrastinating.
- Become more disciplined.
- Organize their daily priorities.
- Develop consistent habits.
- Focus on important tasks.
- Track their personal progress.
- Build a more productive lifestyle.

LockIn 30 is not intended to be another traditional task manager or habit tracker.

Its central purpose is to help users move from intention to action.

## Core positioning

A personal daily discipline system that transforms ambitions into manageable daily actions.

The user should always know:
- What matters today.
- What they need to accomplish.
- What they should focus on next.
- How much progress they have made.

## Target audience

Primary audience:
- Students.
- Young professionals.
- Entrepreneurs.
- Content creators.
- People interested in self-improvement.
- People struggling with procrastination and consistency.

Age range: 18–30.

## Product philosophy

LockIn 30 must encourage discipline without creating unnecessary pressure.

Never make users feel guilty for missing a day.

Avoid punitive streak mechanics, excessive notifications or manipulative engagement patterns.

The product should feel motivating, rewarding, calm and purposeful.

---

# 2. THE CORE METHOD: 3 + 1 + 1

The entire product experience is built around a simple proprietary method.

This method must be reflected throughout the application.

## 3 — Three daily priorities

Every day, the user identifies up to three important priorities.

Examples:
- Study for an examination.
- Work on a personal project.
- Complete a workout.
- Read 20 pages.
- Finish an important assignment.

The user should focus on meaningful tasks rather than creating endless to-do lists.

Each priority contains:
- Title.
- Optional description.
- Category.
- Estimated duration.
- Completion status.
- Creation date.
- Associated day.

Categories:
- Studies.
- Work.
- Personal.
- Sport.
- Other.

The application must enforce a maximum of three daily priorities in the MVP.

Users must be able to create, edit, complete and delete their priorities.

## 1 — One focus session

Every day, the user is encouraged to complete at least one focused work session.

The application includes a built-in focus timer.

Available presets:
- 15 minutes.
- 25 minutes.
- 50 minutes.
- Custom duration.

Timer functionality:
- Start.
- Pause.
- Resume.
- Stop.
- Complete session.

A focus session can optionally be associated with one of the user's daily priorities.

When a session ends, save its duration and completion status.

The timer must work reliably when the application is temporarily sent to the background.

Use timestamps to calculate elapsed time rather than relying exclusively on JavaScript interval counters.

Do not build an application-blocking system.

## 1 — One daily review

At the end of the day, the user completes a short reflection.

Two questions:

1. What did you accomplish today?
2. What could you improve tomorrow?

The user can enter short written answers.

The daily review is saved locally and associated with its date.

The user can edit previous reviews.

---

# 3. ADDITIONAL DIFFERENTIATING FEATURE: RESCUE MODE

Rescue Mode helps users overcome procrastination.

This feature should be accessible from the dashboard and from individual priorities.

When the user feels stuck, they can select:

"I'm procrastinating."

The application asks which task they are struggling to start.

It then encourages them to define the smallest possible first action.

Example:

Original task:
"Study for my marketing examination."

First action:
"Open my course notes and read the first two pages."

Suggested duration:
5 minutes.

The user can start a five-minute timer directly.

Important:
- No AI integration is required.
- The user defines their own first action.
- Keep the interface simple.
- Save the rescue action when appropriate.
- Make the feature fast to access.

The purpose is to reduce friction and help users start.

---

# 4. APPLICATION STRUCTURE

Build the following main navigation structure.

Use a bottom navigation bar with four destinations:

1. Today
2. Progress
3. Focus
4. Journal

Settings should be accessible from the dashboard header.

Use a navigation system appropriate for the existing project. Expo Router is preferred if the project does not already have another established navigation solution.

## SCREEN 1 — ONBOARDING

The onboarding is critical.

It must introduce the LockIn 30 philosophy and personalize the initial experience.

Create a short multi-step onboarding flow.

### Step 1: Welcome

Headline:

"Build the discipline to become who you want to be."

Subtitle:

"Small actions. Consistent progress. A better version of yourself."

Primary CTA:
"Get started"

### Step 2: Main objective

Question:

"What do you want to improve?"

Options:
- Become more disciplined.
- Be more productive.
- Stop procrastinating.
- Succeed in my studies.
- Develop my personal project.

Allow one primary selection.

### Step 3: Main obstacle

Question:

"What holds you back the most?"

Options:
- Lack of motivation.
- Distractions.
- Excessive phone usage.
- Difficulty finishing tasks.
- Poor organization.

### Step 4: Daily availability

Question:

"How much time can you dedicate to your goals each day?"

Options:
- 15 minutes.
- 30 minutes.
- 1 hour.
- 2 hours or more.

### Step 5: Daily planning preference

Allow the user to select their preferred daily planning time.

Use a native or appropriate time selection component.

### Step 6: First commitment

Introduce the 3 + 1 + 1 method.

Explain that the user will:
- Choose three priorities.
- Complete one focus session.
- Reflect on their day.

CTA:
"Start my journey"

At the end:
- Save the onboarding information.
- Mark onboarding as completed.
- Navigate to the Today dashboard.

The onboarding must only appear on first launch, unless the user explicitly chooses to restart it.

All onboarding text must be in French in the actual application.

---

## SCREEN 2 — TODAY DASHBOARD

This is the most important screen.

It must communicate the user's daily progress immediately.

### Header

Display:
- Personalized greeting.
- Current date.
- Small profile/settings shortcut.

Example:

"Good morning, Alex."

"Monday, December 7"

Use the appropriate French equivalent in the application.

### Daily progress

Display:
- Completed priorities.
- Total priorities.
- Overall progress percentage.
- A visual progress indicator.

### Three priorities

Display the user's priorities as elegant cards.

Each card contains:
- Task title.
- Category.
- Estimated duration.
- Completion checkbox.
- Optional description.
- Edit action.

The user can complete a priority directly from the dashboard.

Include a clear action to add a priority.

When three priorities already exist, prevent the creation of a fourth and explain why.

### Focus section

Show:
- Today's completed focus time.
- A shortcut to start a focus session.
- An optional associated priority.

### Rescue Mode

Display a small but visible shortcut:

"Can't get started?"

"Activate Rescue Mode."

### Daily review

Show the review status:
- Not completed.
- Completed.

Provide a shortcut to complete it.

### Empty state

If the user has not created any priorities:

Headline:
"Make today count."

Description:
"Choose the three things that will make today meaningful."

CTA:
"Create my first priority"

The dashboard must never look empty or unfinished.

---

## SCREEN 3 — CREATE / EDIT PRIORITY

Create a dedicated form or modal.

Fields:
- Task title (required).
- Description (optional).
- Category.
- Estimated duration.
- Date.

Available categories:
- Studies.
- Work.
- Personal.
- Sport.
- Other.

Duration presets:
- 5 minutes.
- 15 minutes.
- 30 minutes.
- 45 minutes.
- 60 minutes.
- Custom.

Requirements:
- Validate required fields.
- Prevent more than three daily priorities.
- Allow editing.
- Allow deletion with confirmation.
- Keep the form easy to complete.

Use French labels in the UI.

---

## SCREEN 4 — FOCUS MODE

Create a dedicated focus experience.

This screen should be visually immersive and minimal.

Display:
- Large circular timer.
- Remaining time.
- Associated task, if any.
- Start / Pause / Resume / Stop controls.
- Preset durations.

Presets:
- 15 minutes.
- 25 minutes.
- 50 minutes.

When the session finishes:
- Display a completion state.
- Save the session.
- Update daily focus statistics.
- Offer the possibility to return to the dashboard.

Allow the user to stop a session early.

Do not count cancelled sessions as completed sessions.

Timer reliability is important.

Persist the session start timestamp and duration so that elapsed time can be recalculated after app backgrounding or reopening.

Do not create a complicated background execution system.

---

## SCREEN 5 — RESCUE MODE

Create a simple and motivating interface.

Display:

"Let's make starting easier."

Allow the user to:
- Select an existing priority.
- Describe the smallest first action.
- Start a five-minute focus timer.

Example:

Task:
"Work on my project."

First action:
"Open the project and work on the introduction for five minutes."

After completion:
- Show a small success state.
- Allow the user to continue working.
- Allow them to return to the dashboard.

This feature must remain simple and fast.

---

## SCREEN 6 — PROGRESS

The Progress screen must make personal improvement visible.

Display:

### Weekly statistics
- Completed priorities.
- Total priorities.
- Focus sessions completed.
- Total focus time.
- Daily completion percentage.

### Weekly calendar

Display the previous seven days.

For each day, show a simple completion indicator.

### Consistency

Calculate a weekly consistency percentage based on the number of completed daily priorities compared with the number planned.

Avoid punitive streak mechanics.

### Visualizations

Use simple, attractive charts or progress indicators.

Do not install a heavy charting library if native components or simple SVG graphics are sufficient.

All displayed statistics must be calculated from actual stored data.

Never use hardcoded statistics.

---

## SCREEN 7 — DAILY JOURNAL

Allow the user to complete a daily review.

Questions:

1. What did you accomplish today?
2. What could you improve tomorrow?

Optional additional field:
"How was your day?"

Provide a simple mood selector:
- Great.
- Good.
- Average.
- Difficult.

Save the review locally.

Allow users to:
- Create today's review.
- Edit it.
- Browse previous reviews.
- View the date of each entry.

Use an elegant reading and writing experience.

---

## SCREEN 8 — SETTINGS

Include:

- User's preferred name.
- Main objective.
- Daily planning time.
- Onboarding restart.
- Data information.
- App version.

Add a clear explanation:

"Your data is stored locally on this device. Cloud synchronization is not available in this version."

Do not add unnecessary settings.

---

# 5. PRODUCT DESIGN AND MCP INTEGRATION

IMPORTANT: I have my own MCP dedicated to design, UI components and visual quality.

I will use this MCP to provide the visual language and reusable components for LockIn 30.

**You must actively inspect and use this MCP before creating the interface.**

## Mandatory MCP workflow

Before implementing any UI:

1. Inspect the available MCP servers and tools.
2. Identify my design-focused MCP.
3. Read its available instructions and documentation.
4. Explore its component library.
5. Identify reusable components, design tokens, typography, icons, layouts and interaction patterns.
6. Understand how the MCP expects components to be used.
7. Reuse its components wherever appropriate.

Do not assume the MCP's name, API or component structure.

Discover the actual available tools and use their documentation.

Do not invent MCP tools or component names.

If the MCP provides ready-to-use components, use them rather than rebuilding equivalent components.

If the MCP provides design references or examples, follow them.

If the MCP is unavailable:
- Continue with a coherent fallback design.
- Keep the design system centralized.
- Clearly document which MCP integrations could not be used.

## Visual direction

The product must feel:

- Premium.
- Modern.
- Motivating.
- Minimalist.
- Sophisticated.
- Focused.
- Designed for a young adult audience.

The visual identity should communicate discipline, clarity and progress.

### General direction

Use a dark premium visual direction with:
- Deep charcoal backgrounds.
- Very dark forest green surfaces.
- Muted green secondary tones.
- Lime green as the main accent.
- Warm off-white text.

Suggested color references, only if they are compatible with my MCP design system:

- Background: #101510
- Secondary background: #1C241E
- Card background: #29382C
- Accent lime: #D7F28A
- Primary text: #F1F1E8
- Secondary text: #AAB6A6

These colors are references, not mandatory values.

The MCP design system takes priority.

### Glassmorphism

Use subtle iOS-inspired glassmorphism for:
- Floating navigation.
- Secondary navigation elements.
- Focus interface panels.
- Floating action elements.
- Modals and bottom sheets.

Use transparency, subtle borders, controlled blur and soft shadows.

Do not apply blur everywhere.

Keep text and interactive elements readable.

### UI quality requirements

- Consistent spacing.
- Strong visual hierarchy.
- Rounded cards.
- High-quality typography.
- Subtle animations.
- Smooth transitions.
- Appropriate touch targets.
- Proper safe area handling.
- Clear loading and empty states.
- Accessible contrast.

Do not produce generic AI-generated dashboard layouts.

Do not use emojis as a replacement for a coherent icon system.

Use the icons and components available through my MCP whenever possible.

### Backgrounds

Use layered backgrounds where appropriate.

Avoid flat, visually empty screens.

Subtle gradients and ambient lighting can add depth, but they must remain understated.

### Navigation

The bottom navigation should feel native to iOS and visually integrated into the design system.

If using glassmorphism, ensure the navigation remains legible above the screen content.

---

# 6. TECHNICAL REQUIREMENTS

## Preferred stack

Unless the existing project already uses a suitable stack, use:

- Expo.
- React Native.
- TypeScript.
- Expo Router.
- expo-sqlite.
- React Native Reanimated if already installed or genuinely required.
- Expo Linear Gradient if required.
- Expo Blur if required.

Build an iOS-first experience while keeping the code reasonably compatible with Android.

Do not introduce a backend.

Do not introduce authentication.

Do not require an Internet connection for core features.

## Local persistence

All user data must persist locally.

Use SQLite for structured application data.

Suggested tables:

### user_profile
- id
- name
- main_goal
- main_obstacle
- daily_availability
- planning_time
- onboarding_completed
- created_at
- updated_at

### daily_tasks
- id
- title
- description
- category
- estimated_duration
- task_date
- completed
- completed_at
- created_at
- updated_at

### focus_sessions
- id
- task_id
- duration_seconds
- started_at
- ended_at
- status
- created_at

Possible statuses:
- completed
- cancelled

### daily_reviews
- id
- review_date
- accomplishment
- improvement
- mood
- created_at
- updated_at

Use foreign keys where appropriate.

Use parameterized SQL queries.

Create a versioned database initialization or migration mechanism.

Store dates consistently and display them using the user's local timezone.

Avoid unnecessary database complexity.

## Application state

Use a simple state management strategy.

Do not install a large state management library unless justified.

Ensure all screens update correctly when data changes.

Avoid duplicated or inconsistent application state.

## TypeScript

- Use strict TypeScript where possible.
- Avoid `any`.
- Create reusable types.
- Separate database logic from UI components.
- Keep components focused.
- Avoid excessively large files.

---

# 7. BUSINESS MODEL AND FUTURE MONETIZATION

LockIn 30 will use a freemium business model.

The application must be designed to support a future premium subscription.

## Free plan

- Three daily priorities.
- Focus timer.
- Rescue Mode.
- Daily journal.
- Basic weekly progress.
- Local persistence.

## LockIn 30 PRO

Initial pricing hypotheses:

- Monthly: €4.99.
- Annual: €29.99.

Potential premium features:
- Unlimited historical statistics.
- Advanced analytics.
- Guided discipline programs.
- Customizable routines.
- Weekly planning.
- Advanced reminders.
- Premium themes.

## MVP monetization constraints

Do not implement fake payments.

Do not display a fake subscription status.

Do not create a simulated payment system.

Do not integrate RevenueCat unless explicitly requested.

Instead:
- Create a clean entitlement architecture.
- Isolate premium access checks.
- Prepare the code for future RevenueCat integration.
- Keep the MVP fully functional without payments.

Do not artificially block the main experience in this first version.

---

# 8. WHAT MUST NOT BE BUILT IN THE MVP

To maintain the one-day development target, explicitly exclude:

- AI coaching.
- AI-generated schedules.
- Social networking.
- Community feeds.
- Public leaderboards.
- Cloud synchronization.
- User authentication.
- Complex notification systems.
- Application blocking.
- Wearable integrations.
- Subscription payments.
- Complex recurring task engines.

Do not add features simply because they sound interesting.

Keep the scope controlled.

---

# 9. CODE ORGANIZATION

Use a clean but pragmatic architecture.

Suggested structure:

app/
  _layout.tsx
  onboarding/
    index.tsx
  (tabs)/
    _layout.tsx
    index.tsx
    progress.tsx
    focus.tsx
    journal.tsx
  tasks/
    new.tsx
    [id].tsx
  rescue/
    index.tsx
  settings/
    index.tsx

src/
  components/
    ui/
    dashboard/
    tasks/
    focus/
    progress/
    journal/
  database/
    database.ts
    migrations.ts
    repositories/
  services/
    taskService.ts
    focusService.ts
    progressService.ts
  hooks/
  types/
  utils/
  constants/

Adapt this structure to the existing project when necessary.

Do not force a folder structure that conflicts with the existing architecture.

---

# 10. DEVELOPMENT WORKFLOW

This is an important instruction.

Do not spend the entire development session planning.

You must execute the implementation.

Follow these phases:

## PHASE 1 — PROJECT AUDIT

- Inspect the repository.
- Identify the current framework.
- Inspect package.json.
- Identify existing dependencies.
- Inspect available MCP servers.
- Read the design MCP instructions.
- Identify reusable components.
- Understand the existing architecture.

Then provide a concise implementation plan.

Do not stop after the plan.

## PHASE 2 — FOUNDATION

- Configure the project if necessary.
- Configure navigation.
- Set up SQLite.
- Create database schemas.
- Create reusable services.
- Establish the design integration using my MCP.

## PHASE 3 — IMPLEMENTATION

Implement in this order:

1. Onboarding.
2. Main dashboard.
3. Priority creation and management.
4. Focus timer.
5. Rescue Mode.
6. Progress.
7. Daily journal.
8. Settings.

Prioritize functional completeness over decorative details.

## PHASE 4 — VALIDATION

Verify:
- Application starts.
- Navigation works.
- Onboarding is persisted.
- Priorities can be created.
- The three-priority limit works.
- Priorities can be edited and completed.
- Focus sessions work.
- Timer state is handled correctly.
- Rescue Mode works.
- Progress is calculated from real data.
- Journal entries persist.
- Data survives application restart.

Run TypeScript checks and available project tests.

Fix errors rather than merely documenting them.

## PHASE 5 — FINAL POLISH

- Verify visual consistency.
- Verify spacing and typography.
- Verify safe areas.
- Verify empty states.
- Verify error handling.
- Verify all visible buttons.
- Remove unused code and dependencies.
- Confirm the final application can launch.

---

# 11. TIME MANAGEMENT

The goal is to deliver a functional MVP in approximately eight hours.

Suggested allocation:

- Project audit and MCP exploration: 30 minutes.
- Foundation and database: 60 minutes.
- Onboarding: 60 minutes.
- Dashboard and priorities: 120 minutes.
- Focus and Rescue Mode: 75 minutes.
- Progress and journal: 75 minutes.
- Testing and polish: 60 minutes.

These are target allocations, not reasons to sacrifice functionality.

If a feature takes too long:
- Simplify its implementation.
- Keep the main user flow functional.
- Avoid introducing unnecessary dependencies.
- Document deferred improvements.

Never leave a visible button that does nothing.

If a feature cannot be completed, either remove it from the MVP interface or provide a clear, honest disabled state.

---

# 12. FINAL DELIVERABLES

At the end of development, deliver:

1. A fully functional LockIn 30 MVP.
2. Complete navigation.
3. Persistent SQLite storage.
4. Functional onboarding.
5. Priority management.
6. Working focus timer.
7. Rescue Mode.
8. Progress dashboard.
9. Daily journal.
10. Integrated design components from my MCP wherever available.
11. A README.md.
12. A list of completed and deferred features.

The README must include:
- Project overview.
- Technology stack.
- Installation instructions.
- Development commands.
- Project architecture.
- Database structure.
- MCP components or resources used.
- Known limitations.
- Future RevenueCat integration notes.

At the end, provide a concise development report containing:

- What was implemented.
- What works.
- What remains incomplete.
- Which MCP resources were used.
- Dependencies added.
- Commands to run the application.
- Any remaining errors.

---

# 13. NON-NEGOTIABLE RULES

1. Build a real application, not a static prototype.
2. Inspect and use my design MCP before implementing the interface.
3. Reuse existing project components and dependencies.
4. Do not invent MCP APIs or component names.
5. Do not over-engineer the architecture.
6. Do not add a backend.
7. Do not add unnecessary AI features.
8. Do not implement fake subscriptions.
9. Do not use hardcoded statistics.
10. Persist all important user data locally.
11. Make every visible interaction functional.
12. Keep the product scope suitable for a one-day MVP.
13. Make the actual application UI French, even if source code identifiers and comments are in English.
14. Make pragmatic decisions autonomously.
15. Do not stop at planning: implement, test and refine the application.

**FINAL OBJECTIVE: Deliver a polished, functional and commercially testable LockIn 30 MVP that demonstrates the 3 + 1 + 1 discipline method and is ready to be tested by real users.**