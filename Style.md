# DAYMARK — MASTER ONBOARDING DEVELOPMENT PROMPT
## Complete Product Design, 3D Visual Identity, Motion Design & React Native Implementation

You are a Senior Mobile Product Designer, Creative Developer, Motion Designer and Senior React Native Engineer.

Your mission is to design and develop the complete onboarding experience of **DAYMARK**, a premium mobile application dedicated to personal discipline, productivity and self-improvement.

You must deliver six fully functional onboarding screens, built with an exceptionally high level of visual quality and a coherent design language.

This is not a request for a generic dark productivity application.

The objective is to create an immersive, premium, carefully art-directed mobile experience with:

- Deep graphite and black backgrounds.
- Electric violet and lavender accents.
- Chrome and metallic 3D objects.
- Translucent glass surfaces.
- Multilayer gradients.
- Ambient lighting.
- Sophisticated abstract illustrations.
- Fluid transitions.
- Carefully choreographed micro-interactions.
- Native-feeling iOS interactions.

The onboarding must feel like a product designed by an experienced product design and motion design team.

You must implement the actual application, not just describe what it should look like.

**Your scope is strictly limited to the six onboarding screens and their associated technical infrastructure. Do not start developing the main dashboard.**

---

# PART 1 — UNDERSTAND THE PRODUCT

## 1. Product identity

Product name:

DAYMARK

Brand statement:

"Your discipline. Your progress. Your life."

French product promise:

"Reprends le contrôle de tes journées et avance vers ce qui compte vraiment."

Product category:

Personal development, discipline and productivity.

Target audience:

18–30 years old.

Primary users:
- Students.
- Young professionals.
- Entrepreneurs.
- Content creators.
- People interested in personal development.
- People struggling with procrastination.
- People looking to improve their discipline and productivity.

## 2. Product concept

DAYMARK helps users transform their intentions into concrete daily actions.

The application should not feel like a traditional task manager.

It is a personal discipline system that helps users:
- Identify meaningful goals.
- Understand their obstacles.
- Organize their daily priorities.
- Improve their focus.
- Build consistency.
- Track their progress.
- Reflect on their daily performance.

## 3. Core philosophy: 3 + 1 + 1

The application is based on a simple method.

**3 — Daily priorities**

The user identifies three important things to accomplish every day.

**1 — Focus session**

The user completes at least one focused work session.

**1 — Daily review**

The user reflects on their day and identifies ways to improve.

The final onboarding screen introduces this method.

Do not attempt to implement the actual dashboard or daily task management during this mission.

---

# PART 2 — TECHNICAL ENVIRONMENT

## 4. Technology stack

The project uses:

- Expo.
- React Native.
- TypeScript.
- Expo Router.
- SQLite for local persistence.
- React Native Reanimated for animations.
- React Native Gesture Handler for gesture interactions.
- Expo Haptics for tactile feedback.
- Expo Linear Gradient where appropriate.
- Expo Blur where appropriate.
- React Native SVG for vector illustrations.

Use the versions already compatible with the project's Expo SDK.

Before adding dependencies:
1. Inspect package.json.
2. Inspect the Expo version.
3. Check installed native dependencies.
4. Use `npx expo install` for Expo-compatible packages.
5. Avoid unnecessary dependency duplication.

The application is designed primarily for iOS.

Do not add a backend.

Do not implement authentication.

Do not require an Internet connection for onboarding.

## 5. No MCP dependency

There is no design MCP available or required for this project.

Do not:
- Search for my personal MCP.
- Attempt to connect a design MCP.
- Depend on external MCP servers.
- Assume the existence of an external component library.
- Invent undocumented component APIs.

Build the required UI components directly inside the project.

Create a clean and reusable design system from scratch using React Native components and the installed libraries.

The codebase itself must become the foundation of the DAYMARK design system.

## 6. Process AppLab inspiration

Process AppLab is a visual and interaction reference only.

Use the following concepts as inspiration:

- Staggered Reveal.
- Glass Picker.
- Horizontal Picker.
- Scroll Transitions.
- Spring Animations.
- Welcome Cards.
- Tag Selection.
- Liquid Metal.
- Progress Animations.
- Glass Surfaces.
- Interactive Selection.
- Slide Transitions.

These are references for visual quality and interaction behavior.

There is no Process MCP integration.

Do not try to connect to Process.

Do not attempt to retrieve protected source code.

Do not copy proprietary components.

Recreate the relevant visual behaviors independently with Expo and React Native.

---

# PART 3 — GLOBAL VISUAL IDENTITY

## 7. Creative direction

The new DAYMARK design language is:

**DARK GRAPHITE + LIQUID GLASS + CHROME 3D + ELECTRIC VIOLET.**

The application should communicate:

- Sophistication.
- Personal ambition.
- Self-control.
- Focus.
- Clarity.
- Progress.
- Modernity.
- Premium quality.

It must not resemble a generic gym application, gaming interface or standard productivity dashboard.

The design should be visually rich without becoming overloaded.

The balance between dark surfaces, light reflections, typography and 3D objects is extremely important.

## 8. Color system

Use the following palette as the foundation of the application.

### Primary backgrounds

Deep Black:
`#08090D`

Graphite:
`#13151C`

Deep Graphite:
`#0D0F14`

Elevated Graphite:
`#20232D`

Secondary Surface:
`#252833`

### Accent colors

Electric Violet:
`#9785FF`

Lavender:
`#B9ABFF`

Soft Purple:
`#7665DB`

Electric Blue:
`#777CFF`

### Typography

Primary Text:
`#F3F1F8`

Secondary Text:
`#B4B1C0`

Muted Text:
`#777986`

### Borders and glass surfaces

Glass Border:
`rgba(255,255,255,0.10)`

Soft Glass:
`rgba(255,255,255,0.045)`

Elevated Glass:
`rgba(255,255,255,0.075)`

Violet Glow:
`rgba(151,133,255,0.22)`

Blue Glow:
`rgba(119,124,255,0.12)`

These values are design references. You may adjust individual tones when necessary, but maintain the overall graphite, chrome and violet identity.

**Do not introduce green as a main accent color.**

Avoid green buttons, green progress indicators and green-focused illustrations.

## 9. Background system

A flat black background is not acceptable.

Create a reusable component:

`DaymarkBackground`

This component must generate a sophisticated layered background.

### Layer 1 — Base gradient

Use a subtle vertical gradient:

Top:
`#08090D`

Middle:
`#11131B`

Bottom:
`#0B0D13`

The transitions must be extremely smooth.

### Layer 2 — Radial lighting

Add multiple radial light sources.

Suggested colors:
- Violet.
- Blue-violet.
- Cool lavender.
- Neutral white with very low opacity.

Use large blurred shapes.

Their edges must be completely diffused.

They should look like ambient lighting rather than visible colored circles.

### Layer 3 — Depth

Introduce very subtle:
- Light reflections.
- Dark gradients.
- Atmospheric shadows.
- Translucent shapes.
- Ambient highlights.

The background must provide depth without competing with the content.

### Layer 4 — Screen variations

The background must remain consistent throughout the onboarding.

However, light placement can vary slightly.

Welcome:
A stronger violet ambient glow behind the main 3D object.

Goal Selection:
Subtle illumination behind the title and selected option.

Obstacles:
A more neutral graphite atmosphere with subtle violet highlights.

Daily Commitment:
Focused light around the horizontal picker.

Daily Rhythm:
Slightly different ambient lighting depending on the selected time of day.

Completion:
A stronger central violet glow highlighting the main illustration.

Create reusable background variants rather than six unrelated backgrounds.

## 10. Liquid Glass system

Glassmorphism must be used carefully.

I want sophisticated translucent surfaces, not transparent cards everywhere.

Use glass effects on:
- Selection cards.
- Bottom sheets.
- Floating controls.
- Time picker overlays.
- Selected interactive elements.
- The final onboarding summary.

Visual properties:
- Controlled transparency.
- Subtle background blur.
- Thin luminous borders.
- Soft internal highlights.
- Subtle reflections.
- Carefully controlled shadows.

Avoid excessive blur.

Glass elements must remain readable.

A glass component must have sufficient visual contrast even when blur is unavailable.

Create reusable components:

- `GlassSurface`
- `GlassButton`
- `GlassBottomSheet`
- `GlassSelectionCard`

These must be implemented using compatible React Native techniques.

## 11. Typography system

Use a premium typographic hierarchy.

Prefer an elegant contemporary sans-serif for most of the interface.

If the project already includes a compatible font family, inspect it and reuse it.

Otherwise, choose an appropriate font using Expo Font when necessary.

Create typography tokens:

### Display Large

For the welcome headline and major section titles.

Large size, strong presence and controlled line spacing.

### Display Medium

For important screen headings.

### Heading

For cards and interface sections.

### Body

For descriptions and explanations.

### Caption

For secondary information.

### Eyebrow

For short uppercase editorial labels such as:

A NEW CHAPTER STARTS HERE

CHOOSE YOUR FOCUS

UNDERSTAND YOURSELF

MAKE TIME FOR YOURSELF

FIND YOUR RHYTHM

YOUR JOURNEY STARTS NOW

Keep English expressions limited to branding, microcopy and occasional short labels.

All important explanations and questions must be in French.

Do not translate the main DAYMARK tagline.

## 12. 3D visual language

This is one of the most important parts of the project.

I want DAYMARK to have a consistent abstract 3D visual identity.

The illustrations must not look like generic stock graphics.

The visual universe should be based on:

- Orbital rings.
- Metallic spheres.
- Translucent glass objects.
- Chrome elements.
- Abstract liquid surfaces.
- Geometric sculptures.
- Reflections.
- Layered light.
- Soft volumetric shadows.

### Materials

#### Chrome

Create a metallic appearance using multiple gradients.

The material should have:
- Alternating highlights and darker reflections.
- A smooth metallic surface.
- Controlled specular-looking highlights.
- Subtle cool violet reflections.

Avoid flat grey rings.

#### Liquid Glass

Create translucent curved objects.

They should:
- Reveal parts of the background.
- Have bright outer highlights.
- Contain subtle internal gradients.
- Produce a soft sense of thickness.

#### Ceramic

Use matte, softly illuminated surfaces.

This material can be used for smaller abstract elements.

#### Luminous Core

The central core should emit a soft violet light.

Avoid excessive neon.

The light must look integrated into the object.

## 13. Technical implementation of 3D objects

The application does not need a full 3D engine.

Use a high-quality 2.5D approach when appropriate.

Preferred techniques:
- React Native SVG.
- Radial gradients.
- Linear gradients.
- Multiple ellipse layers.
- Rotation transforms.
- Perspective-inspired scaling.
- Layered shadows.
- Opacity.
- Blur.
- Reanimated transforms.

Use React Native Skia only if there is a clear technical reason and the project's Expo setup supports it correctly.

Do not introduce a heavy graphics dependency without justification.

### Important visual requirement

A circle with an ordinary shadow is not a 3D object.

A premium 3D-inspired object must use:
- Multiple surface layers.
- Light direction.
- Highlight gradients.
- Shadow gradients.
- Different brightness values.
- Controlled overlaps.
- Perspective-inspired geometry.

The result must create a convincing impression of volume.

### Reusable illustration components

Create:

`DisciplineOrb`

`TransformationOrb`

`PriorityObjects`

`FocusCore`

`ReflectionLoop`

Each illustration must share the same visual language.

---

# PART 4 — MOTION DESIGN SYSTEM

## 14. Overall animation philosophy

DAYMARK must feel fluid and responsive.

However, animation must never slow down the experience.

Animations must serve:
- Navigation.
- Selection.
- Progression.
- Feedback.
- Visual storytelling.

Avoid decorative motion without a clear purpose.

## 15. Animation tokens

Create a shared animation configuration.

Suggested timing:

Micro interaction:
120–180 ms.

Small component transition:
180–250 ms.

Screen content reveal:
250–450 ms.

Major illustration transition:
500–900 ms.

Continuous atmospheric animation:
Slow and subtle.

Use spring animations for interactions.

Use controlled easing curves for transitions.

Do not use exaggerated bouncing.

## 16. Staggered Reveal

Create a reusable mechanism for progressive content appearance.

Use it for:
- Cards.
- Titles.
- Descriptions.
- Illustrations.
- Footer elements.

The delays should be subtle.

Do not create long onboarding loading sequences.

The user must remain in control.

## 17. Screen transitions

All six screens should share the same transition language.

Recommended:
- Fade.
- Slight horizontal translation.
- Scale around 0.98 to 1.
- Spring settling.
- Shared ambient background continuity.

Transition duration should generally remain around 250–400 ms.

Avoid abrupt page changes.

## 18. Haptics

Use Expo Haptics for:
- Card selection.
- Picker selection.
- CTA presses.
- Successful onboarding completion.

Use light feedback.

Handle unsupported devices gracefully.

## 19. Reduced motion

Respect the operating system's reduced-motion preference.

When reduced motion is enabled:
- Disable continuous orbital animations.
- Reduce parallax.
- Replace large movements with simple fades.
- Keep all interactions functional.
- Do not disable necessary visual feedback.

---

# PART 5 — ONBOARDING NAVIGATION

## 20. Six-screen structure

The onboarding contains exactly:

01 — Welcome

02 — Goal Selection

03 — Identify Your Obstacles

04 — Daily Commitment

05 — Your Daily Rhythm

06 — Your Commitment

Use a coherent navigation system.

A single onboarding flow controller is preferred if it simplifies:
- Progress persistence.
- Back navigation.
- Transition animations.
- Form state management.

Expo Router may host the onboarding flow, while the actual six-step progression can be controlled by a dedicated flow component.

The approach must be compatible with the existing architecture.

## 21. Global header

Every screen after the first should have:

- DAYMARK logo.
- Current step.
- Total steps.
- Progress indicator.
- Back button.

First screen:
No back button.

Progress:
A subtle line with a luminous violet active segment.

The progress bar must animate when the user advances.

It must not dominate the interface.

## 22. CTA component

Create a reusable component:

`DaymarkCTA`

Default appearance:
- Wide button.
- Electric violet background.
- Deep graphite text.
- Semibold label.
- Right arrow.
- Generous rounded corners.

Pressed:
- Slight scale reduction.
- Smooth release.
- Haptic feedback.

Disabled:
- Muted purple-grey background.
- Reduced contrast while remaining readable.
- No active press animation.

All CTA buttons must respond to actual validation state.

---

# PART 6 — SCREEN-BY-SCREEN DESIGN SPECIFICATION

# SCREEN 01 — WELCOME

## 23. Purpose

Introduce the DAYMARK identity.

This screen should create a strong first impression.

Do not ask for user information here.

The user should feel that they are entering a premium personal development experience.

## 24. Copywriting

Eyebrow:

`A NEW CHAPTER STARTS HERE`

Main headline:

`Your discipline.`

`Your progress.`

`Your life.`

The three lines must be visually distinct.

Use:
- First line: off-white.
- Second line: off-white.
- Third line: electric violet.

Supporting text:

"Transforme tes intentions en actions concrètes. Chaque jour est une nouvelle occasion d'avancer."

CTA:

"Commencer mon parcours"

Footer:

`ONE DAY AT A TIME.`

## 25. Layout

The screen must use a carefully balanced vertical composition.

### Header

Position:
Top of the screen.

Display:
- DAYMARK wordmark.
- Step indicator 01 / 06.
- Small progress line.

The logo must remain simple and refined.

### Headline

Position:
Upper third to middle area.

The title must be the primary typographic element.

Use three separate text lines.

Avoid unnecessarily wide text.

Maintain balanced line spacing.

### Main illustration

Position:
Central portion of the screen.

Create the reusable 3D object:

`DisciplineOrb`

### Illustration details

The object represents the beginning of a personal transformation.

It contains:

1. A central glass sphere.
2. A luminous violet core.
3. A thick chrome orbital ring.
4. A thinner translucent ring.
5. A secondary curved metallic element.
6. Soft reflections.
7. Controlled internal gradients.
8. A faint shadow below the composition.
9. Ambient violet lighting.
10. A few subtle floating particles.

The sphere should have:
- A slightly asymmetrical lighting distribution.
- A soft internal gradient.
- A visible illuminated edge.
- A smooth glass-like finish.

The main orbit should have:
- A convincing metallic appearance.
- Alternating dark and bright sections.
- Violet reflections.
- An elliptical perspective.

Avoid the appearance of a flat diagram.

### Animation

On entrance:
- The sculpture fades in.
- Its scale increases subtly.
- The core light activates.
- The main ring rotates into position.

Continuous:
- Very slow orbital rotation.
- Different speeds between rings.
- Soft breathing effect on the luminous core.
- Minimal floating movement.

The animation must feel premium and calm.

Do not make the entire object spin rapidly.

### Description

Display the supporting French description below the illustration.

Use a readable width.

### CTA

Position:
Bottom area.

The CTA must remain accessible on different iPhone sizes.

Footer microcopy below.

## 26. Background

Use DaymarkBackground with the Welcome variant.

Characteristics:
- Deep graphite base.
- Central violet radial glow.
- Secondary blue-violet light.
- Very subtle ambient movement.

The main orb must appear integrated into the lighting environment.

## 27. CTA behavior

When pressed:
1. Slight scale animation.
2. Haptic feedback.
3. Headline fades.
4. Orb becomes brighter.
5. Next screen enters with a smooth transition.

Navigate to Screen 02.

---

# SCREEN 02 — GOAL SELECTION

## 28. Purpose

Identify the user's primary personal development objective.

This is a single-selection screen.

Question:

"Qu'est-ce que tu veux améliorer ?"

Eyebrow:

`CHOOSE YOUR FOCUS`

Description:

"Chaque changement commence par une décision. Choisis ce qui compte le plus pour toi."

## 29. Available options

### Option 1

Title:

"Devenir plus discipliné"

Description:

"Tenir mes engagements chaque jour."

Icon:
Target.

Value:

`discipline`

### Option 2

Title:

"Être plus productif"

Description:

"Mieux organiser mes journées."

Icon:
Zap.

Value:

`productivity`

### Option 3

Title:

"Arrêter de procrastiner"

Description:

"Passer à l'action sans attendre."

Icon:
Hourglass.

Value:

`procrastination`

### Option 4

Title:

"Réussir mes études"

Description:

"Apprendre et avancer efficacement."

Icon:
BookOpen.

Value:

`studies`

### Option 5

Title:

"Développer mon projet"

Description:

"Construire quelque chose qui compte."

Icon:
Rocket.

Value:

`personal_project`

## 30. Layout

Keep the global header.

Then:
- Eyebrow.
- Main title.
- Description.
- Vertical option list.
- CTA.

Use five vertically stacked cards.

Avoid a two-column grid.

Each card contains:
- Icon container.
- Title.
- Description.
- Selection indicator.

Cards must have comfortable touch areas.

Use controlled spacing.

Avoid excessive card padding.

All five options should fit on a standard iPhone.

If necessary, allow natural scrolling without hiding the CTA.

## 31. Selection appearance

Unselected:
- Dark graphite surface.
- Very subtle border.
- Muted icon.
- White text.
- Secondary description.

Selected:
- Slightly lighter graphite surface.
- Violet-tinted border.
- Violet icon.
- Small internal highlight.
- Animated check indicator.
- Subtle violet glow.

Do not use an intense neon effect.

## 32. Selection animation

When selecting:
- Compress slightly.
- Spring back.
- Transition border color.
- Transition surface color.
- Animate selection indicator.
- Trigger light haptic feedback.

When selecting another option:
The previous selection returns smoothly to its unselected state.

## 33. CTA

Text:

"Continuer"

Disabled until one option is selected.

Save the value to the user profile.

Preserve it when navigating backward.

---

# SCREEN 03 — IDENTIFY YOUR OBSTACLES

## 34. Purpose

Identify the user's main difficulties.

Multiple selection.

Maximum two choices.

Question:

"Qu'est-ce qui te freine aujourd'hui ?"

Eyebrow:

`UNDERSTAND YOURSELF`

Description:

"Identifier ce qui te bloque, c'est déjà faire un premier pas pour avancer."

## 35. Available obstacles

### Option 1

"Manque de motivation"

"Difficile de me mettre en mouvement."

Icon:
ZapOff.

Value:

`lack_of_motivation`

### Option 2

"Distractions"

"Je perds facilement ma concentration."

Icon:
Brain.

Value:

`distractions`

### Option 3

"Téléphone"

"Je passe trop de temps à scroller."

Icon:
Smartphone.

Value:

`phone_overuse`

### Option 4

"Manque de régularité"

"Je commence, mais je ne termine pas."

Icon:
Repeat.

Value:

`lack_of_consistency`

### Option 5

"Organisation"

"Je ne sais pas toujours par où commencer."

Icon:
CalendarDays.

Value:

`poor_organization`

## 36. Layout

The composition must differ slightly from Screen 02.

Use:
- Header.
- Eyebrow.
- Headline.
- Supporting description.
- Selection counter.
- Two-column option grid.
- Full-width fifth card.
- CTA.

First row:
Motivation / Distractions.

Second row:
Phone / Consistency.

Third row:
Organization across full width.

Each option card contains:
- Icon.
- Title.
- Short description.
- Selection state.

Allow enough height for readable content.

Avoid cramped layouts.

## 37. Selection counter

Display:

`0 / 2 sélectionné`

`1 / 2 sélectionné`

`2 / 2 sélectionnés`

The counter should update with a subtle animation.

## 38. Multi-selection behavior

Users can select one or two obstacles.

Do not automatically select anything.

If the user tries to select a third option:
- Keep existing selections.
- Show a small message.
- Use subtle feedback.
- Do not interrupt navigation.

Message:

"Tu peux sélectionner 2 obstacles maximum."

## 39. Animations

The option cards should enter using Staggered Reveal.

Selection:
- Scale.
- Border transition.
- Violet surface highlight.
- Icon color transition.
- Animated check indicator.
- Haptic feedback.

The animation should be visually clear but not excessive.

## 40. CTA

Text:

"Continuer"

Disabled if the user has not selected at least one obstacle.

Persist the selected values as an array.

---

# SCREEN 04 — DAILY COMMITMENT

## 41. Purpose

Understand the amount of time the user is willing to dedicate to personal development.

Question:

"Combien de temps peux-tu consacrer chaque jour à tes objectifs ?"

Eyebrow:

`MAKE TIME FOR YOURSELF`

Description:

"Commence à ton rythme. La régularité compte plus que l'intensité."

## 42. Choices

15 minutes:

"Un petit pas chaque jour."

Value:
15.

30 minutes:

"Un équilibre facile à intégrer."

Value:
30.

1 hour:

"Un vrai temps pour avancer."

Value:
60.

2 hours or more:

"Un engagement plus important."

Value:
120.

All options must be treated positively.

Do not suggest that longer durations make someone more disciplined.

## 43. Layout

This screen must be centered around a premium horizontal picker.

Structure:

- Header.
- Eyebrow.
- Main question.
- Description.
- Selected time label.
- Large selected value.
- Supporting description.
- Horizontal picker.
- Glass information card.
- CTA.

Do not use another vertical list of selection cards.

## 44. Horizontal picker

Create:

`CommitmentPicker`

The picker contains four selectable items.

Visual behavior:
- Selected item centered.
- Neighboring items partially visible.
- Selected item larger.
- Secondary items smaller.
- Smooth horizontal movement.
- Snap to item positions.
- Direct tapping supported.
- Dragging supported.

Selected:
- Electric violet.
- Large typography.
- Full opacity.
- Thin luminous outline.

Secondary:
- Grey-lavender.
- Reduced opacity.
- Smaller scale.

## 45. Selected duration display

Above the picker, display:

`MON TEMPS QUOTIDIEN`

Then a large number:

`30`

Unit:

`MIN`

The label changes according to the selected duration.

Use a smooth crossfade when the value changes.

## 46. Supporting glass card

Title:

"Ton rythme, tes règles."

Description:

"Tu pourras toujours adapter ton engagement selon tes journées et tes objectifs."

Use:
- Graphite glass surface.
- Thin cool border.
- Subtle violet reflection.
- Small abstract icon.

## 47. Motion

Use:
- Horizontal snap.
- Smooth scale interpolation.
- Controlled spring.
- Text crossfade.
- Light haptic feedback.

Do not allow the carousel to overshoot excessively.

The selected item must remain visually centered.

## 48. Data persistence

Field:

`daily_availability_minutes`

Allowed values:
- 15
- 30
- 60
- 120

No default silent selection.

The user must make an explicit choice.

---

# SCREEN 05 — YOUR DAILY RHYTHM

## 49. Purpose

Understand when the user prefers to organize their day.

Question:

"Quand préfères-tu préparer ta journée ?"

Eyebrow:

`FIND YOUR RHYTHM`

Description:

"Trouve ton moment idéal pour prendre du recul, définir tes priorités et te concentrer sur ce qui compte."

## 50. Options

### Morning

Title:

"Le matin"

Description:

"Commencer la journée avec une vision claire."

Suggested time:

07:00

Icon:
Sunrise.

Value:
`morning`

### Afternoon

Title:

"L'après-midi"

Description:

"Faire le point et reprendre le contrôle."

Suggested time:

13:00

Icon:
Sun.

Value:
`afternoon`

### Evening

Title:

"Le soir"

Description:

"Préparer demain avant de terminer la journée."

Suggested time:

20:00

Icon:
Moon.

Value:
`evening`

### Custom

Allow users to choose an exact time.

Value:
`custom`

## 51. Visual composition

Use:
- Header.
- Eyebrow.
- Main question.
- Description.
- Three large selectable cards.
- Custom time selector.
- CTA.

The cards must remain visually consistent.

However, each can contain a slightly different lighting treatment.

### Morning card

A subtle cool lavender-white glow.

### Afternoon card

A slightly brighter violet reflection.

### Evening card

A deeper graphite surface with a subdued blue-violet halo.

Do not introduce unrelated palettes.

## 52. Glass card design

Each card contains:
- Time-related icon.
- Time of day label.
- Suggested hour.
- Short description.
- Selection indicator.

Selected appearance:
- Slightly brighter surface.
- Thin violet border.
- Subtle glass reflection.
- Luminous icon.
- Animated checkmark.

## 53. Custom time bottom sheet

When the user selects:

"Choisir une heure précise"

Open a glassmorphism bottom sheet.

Content:

Title:
"Personnaliser mon horaire"

Description:
"Choisis le moment qui te convient le mieux."

Native iOS time picker.

Format:
24 hours.

CTA:
"Confirmer"

Secondary action:
"Annuler"

The bottom sheet should:
- Slide up smoothly.
- Have a dark translucent overlay.
- Respect the bottom Safe Area.
- Support dismissal when appropriate.
- Preserve the previous selected value if cancelled.

When confirmed, display the selected time in the custom option.

Use an appropriate Expo-compatible DateTimePicker package.

## 54. Time-dependent ambient lighting

The screen background may change subtly according to the selection.

Morning:
Cool lavender lighting.

Afternoon:
Slightly brighter violet lighting.

Evening:
More subdued blue-violet lighting.

Transitions must be gradual.

Do not create three separate visual themes.

## 55. Data persistence

Fields:

`planning_preference`

Possible values:
- morning
- afternoon
- evening
- custom

`planning_time`

Format:
HH:mm.

Suggested times:
- Morning: 07:00.
- Afternoon: 13:00.
- Evening: 20:00.

Custom time must always be validated.

No notification permission is required at this stage.

---

# SCREEN 06 — YOUR COMMITMENT

## 56. Purpose

Complete the onboarding with a strong visual and emotional conclusion.

This screen must:
- Summarize the user's choices.
- Introduce the 3 + 1 + 1 method.
- Create a sense of accomplishment.
- Prepare the user to enter DAYMARK.

Do not add another questionnaire.

## 57. Copywriting

Eyebrow:

`YOUR JOURNEY STARTS NOW`

Main headline:

"Prêt à construire une meilleure version de toi-même ?"

Secondary statement:

"Every day is a new opportunity."

Description:

"Une méthode simple. Un engagement quotidien. Une progression durable."

## 58. Personalized summary

Display the actual answers from the previous screens.

Example:

OBJECTIF:
Devenir plus discipliné.

OBSTACLES:
Distractions et téléphone.

TEMPS DISPONIBLE:
30 minutes par jour.

PLANIFICATION:
Le matin — 07:00.

These values must come from the persisted onboarding data.

Never use hardcoded example values in the actual user experience.

The summary should use refined glass surfaces or compact editorial rows.

It must not resemble an administrative form.

## 59. 3 + 1 + 1 visual section

This is the most important section of the final screen.

Create three individual abstract objects.

Each object must have a distinct visual purpose while sharing the same material language.

### Object 1 — 03 PRIORITIES

Concept:

Three stacked geometric plates representing three important priorities.

Visual characteristics:
- Three layered rounded rectangular forms.
- Metallic graphite surface.
- Violet illuminated edges.
- Subtle depth and perspective.
- Controlled reflections.

Text:

"Tes 3 priorités"

Description:

"Concentre ton énergie sur ce qui compte vraiment."

### Object 2 — 01 FOCUS

Concept:

A concentric focus object.

Visual characteristics:
- Circular metallic core.
- One main orbital ring.
- Translucent glass layer.
- Violet luminous center.
- Controlled reflections.

Text:

"Ton moment de focus"

Description:

"Accorde toute ton attention à une chose à la fois."

### Object 3 — 01 REVIEW

Concept:

A reflective loop symbolizing personal improvement.

Visual characteristics:
- Circular abstract geometry.
- Interconnected curved elements.
- Chrome and glass materials.
- Subtle violet lighting.

Text:

"Ton bilan quotidien"

Description:

"Apprends de chaque journée pour progresser demain."

These objects must be created specifically for DAYMARK.

Do not use simple static icons inside squares.

## 60. Transformation Orb

Reuse the visual language of the first screen.

The Welcome Orb represented the beginning of the journey.

The Completion Orb represents the construction of discipline.

Visual evolution:
- More structured orbital elements.
- Stronger central lighting.
- Multiple aligned surfaces.
- More balanced composition.
- Slightly more pronounced chrome reflections.

The final object should feel like an evolution of the first.

## 61. Final animation sequence

When entering the screen:

1. Progress indicator reaches 100%.
2. Headline appears.
3. Background central lighting increases slightly.
4. Transformation Orb appears.
5. Metallic rings move into alignment.
6. Three abstract method objects appear progressively.
7. User summary fades into view.
8. CTA becomes active.

The sequence must feel rewarding and elegant.

Do not use excessive confetti.

Avoid playful game-like animations.

## 62. Final CTA

Text:

"Construire ma discipline"

On press:
- Slight compression.
- Positive haptic feedback.
- Save final profile.
- Set `onboarding_completed = true`.
- Set completion timestamp.

If the dashboard already exists, navigate to it.

If the dashboard does not exist:
Display a clean temporary completion state.

Text:

"Ton espace DAYMARK est prêt."

Description:

"Ton parcours commence maintenant. La prochaine étape sera de transformer tes objectifs en actions concrètes."

Do not invent a dashboard or fake features.

The onboarding must be considered complete only after the final save succeeds.

---

# PART 7 — SHARED COMPONENTS

## 63. Components to create

Implement reusable components in the project.

Suggested:

### Background
`DaymarkBackground`

Supports variants:
- welcome
- selection
- obstacles
- commitment
- rhythm
- completion

### Branding
`DaymarkLogo`

### Navigation
`OnboardingHeader`

`OnboardingProgress`

`OnboardingCTA`

### Glass
`GlassSurface`

`GlassButton`

`GlassBottomSheet`

### Selection
`GoalOptionCard`

`ObstacleOptionCard`

`RhythmOptionCard`

`CommitmentPicker`

### Illustrations
`DisciplineOrb`

`TransformationOrb`

`PriorityObjects`

`FocusCore`

`ReflectionLoop`

### Motion
`StaggeredReveal`

`ScreenTransition`

`AnimatedSelection`

`AmbientGlow`

Do not over-componentize simple elements.

Reuse components when they actually share logic and visual behavior.

---

# PART 8 — DATABASE AND ONBOARDING STATE

## 64. User profile model

Create or adapt a local user profile model.

Suggested fields:

- id
- main_goal
- main_obstacles_json
- daily_availability_minutes
- planning_preference
- planning_time
- current_onboarding_step
- onboarding_started
- onboarding_completed
- completed_at
- created_at
- updated_at

Do not request a username during the onboarding.

Do not invent a user name.

## 65. SQLite

Use expo-sqlite.

Create a versioned migration.

Use foreign keys if the existing database architecture requires them.

Use parameterized queries.

Do not use JSON files as the main persistence solution.

The selected obstacles may be serialized into a JSON string inside SQLite.

Ensure parsing and validation are type-safe.

## 66. Autosave

Save onboarding answers progressively.

Recommended behavior:

- Save an answer when it changes.
- Save the current step when navigating.
- Preserve all selections when going backward.
- Avoid losing data if the app closes.
- Do not wait until Screen 06 to save the profile.

Handle database failures visibly.

Do not mark onboarding complete if the final write fails.

## 67. Resume behavior

If the user leaves during onboarding:

- Reopen the last saved screen.
- Restore all previous answers.
- Restore selection states.
- Keep the progress indicator correct.

If onboarding is already completed:
- Do not display it again.
- Navigate to the main application if implemented.
- Otherwise display a clear completion placeholder.

Provide a setting or developer-only mechanism to reset onboarding during testing.

Do not expose a destructive reset control in the ordinary user flow without confirmation.

---

# PART 9 — LAYOUT AND RESPONSIVENESS

## 68. Device support

Prioritize:
- Standard iPhone dimensions.
- Smaller iPhone screens.
- Dynamic Island devices.
- Devices with different bottom Safe Areas.

The design must adapt naturally.

Do not use a fixed screen composition that only works on one phone.

## 69. Layout rules

Use Flexbox.

Use shared spacing tokens.

Consider the following general principles:

- Safe Area at top and bottom.
- Consistent horizontal margins.
- Predictable vertical rhythm.
- Appropriate touch target sizes.
- No clipped titles.
- No overlapping CTAs.
- No elements hidden behind the keyboard.

Screen 01:
Prefer a full-height composition.

Screen 02:
Use a scrollable option list if required.

Screen 03:
Use a responsive two-column grid.

Screen 04:
Keep the picker centered.

Screen 05:
Allow enough space for three time cards and custom selection.

Screen 06:
Allow scrolling if required on compact devices, while keeping the main CTA accessible.

Never reduce typography excessively to fit content.

## 70. Accessibility

Support:
- Dynamic font scaling where possible.
- VoiceOver labels.
- Accessible button roles.
- Reduced Motion.
- Adequate contrast.
- Clear selection states.

Do not rely only on color to communicate selection.

---

# PART 10 — DEVELOPMENT ARCHITECTURE

## 71. Suggested folder structure

Adapt to the existing repository.

app/
  _layout.tsx
  onboarding/
    index.tsx
    complete.tsx

src/
  components/
    branding/
    backgrounds/
    glass/
    buttons/
    onboarding/
    illustrations/
    motion/

  database/
    database.ts
    migrations.ts
    repositories/

  services/
    onboardingService.ts

  hooks/
    useOnboarding.ts
    useReducedMotion.ts

  theme/
    colors.ts
    typography.ts
    spacing.ts
    animations.ts
    gradients.ts

  types/
    onboarding.ts

  utils/
    date.ts
    validation.ts

Keep the architecture maintainable.

Do not create giant screen files containing all business logic and animations.

Separate presentation, state, persistence and navigation.

---

# PART 11 — TESTING AND QUALITY CONTROL

## 72. Functional tests

Test every onboarding scenario.

### Screen 01
- Welcome renders.
- CTA works.
- Animation starts correctly.
- Navigation works.

### Screen 02
- All five objectives render.
- Single selection works.
- No option is selected by default.
- CTA is disabled initially.
- Selected value persists.

### Screen 03
- All obstacles render.
- One selection works.
- Two selections work.
- Third selection is rejected.
- Counter updates correctly.
- CTA validation works.

### Screen 04
- All four durations are available.
- Picker snaps correctly.
- Dragging works.
- Direct selection works.
- No option is silently selected.
- Selected duration persists.

### Screen 05
- Three time preferences work.
- Custom time selection works.
- Time picker validates.
- Cancel preserves the previous state.
- Confirm saves the selection.

### Screen 06
- Summary displays actual user selections.
- All three pillars render.
- Completion animation works.
- Final save succeeds.
- Onboarding status updates.

## 73. Persistence tests

Test:
1. Start onboarding.
2. Complete Screen 02.
3. Complete Screen 03.
4. Close the application.
5. Restart the application.
6. Verify that the correct screen is restored.
7. Verify that all previous selections remain.
8. Finish onboarding.
9. Restart application.
10. Verify that onboarding is no longer displayed.

## 74. Visual tests

Inspect each screen individually.

Verify:
- No overflow.
- No clipped content.
- Consistent margins.
- Consistent typography.
- Correct colors.
- Correct glass effects.
- Correct background gradients.
- Proper Safe Areas.
- Good contrast.
- High-quality illustration rendering.
- Fluid animation.
- No visual flickering.

Test on at least one iPhone simulator or real iPhone if available.

Do not claim device testing if it has not actually been performed.

---

# PART 12 — DEVELOPMENT WORKFLOW

## 75. Phase 1: Audit

Before writing code:

- Inspect the repository.
- Inspect package.json.
- Identify Expo version.
- Inspect navigation.
- Inspect database setup.
- Identify existing UI components.
- Identify available dependencies.

Do not install an alternative UI framework unnecessarily.

Then provide a short implementation plan.

Do not stop after the plan.

## 76. Phase 2: Design foundation

Build:
- Color system.
- Typography.
- Spacing.
- Background gradients.
- Glass surfaces.
- Buttons.
- Header.
- Progress indicator.
- Animation utilities.

The shared design foundation must be ready before implementing all six screens.

## 77. Phase 3: 3D visual components

Create the abstract illustrations.

Start with:
- DisciplineOrb.
- TransformationOrb.
- PriorityObjects.
- FocusCore.
- ReflectionLoop.

Verify that they actually look dimensional.

Do not substitute generic icons.

## 78. Phase 4: Screen implementation

Implement screens in the exact order:

1. Welcome.
2. Goal Selection.
3. Identify Your Obstacles.
4. Daily Commitment.
5. Your Daily Rhythm.
6. Your Commitment.

After each screen:
- Inspect its appearance.
- Check responsive layout.
- Check interaction behavior.
- Refine the result.

Do not move forward while a screen has obvious visual or functional problems.

## 79. Phase 5: Persistence

Implement:
- SQLite schema.
- Migration.
- Profile repository.
- Autosave.
- Validation.
- Resume mechanism.
- Final completion state.

## 80. Phase 6: Final polish

Test the full user journey.

Refine:
- Animation timing.
- Surface transparency.
- Metallic effects.
- Radial lighting.
- Typography.
- Button interaction.
- Screen transitions.
- Accessibility.

Do not add unrelated product features.

---

# PART 13 — STRICT SCOPE CONTROL

## 81. Features excluded from this mission

Do not develop:

- Main dashboard.
- Daily task management.
- Focus timer.
- Rescue Mode.
- Progress analytics.
- Daily journal.
- Notifications.
- Authentication.
- Backend.
- Cloud synchronization.
- RevenueCat.
- Subscription screen.
- Social networking.

These belong to later development phases.

Only develop the onboarding infrastructure and its six screens.

The final CTA should navigate to the dashboard if it already exists, otherwise to a clearly identified temporary completion screen.

---

# PART 14 — FINAL DELIVERABLES

## 82. Expected result

Deliver:

1. Six fully functional onboarding screens.
2. A complete DAYMARK design system.
3. Layered graphite backgrounds.
4. Electric violet lighting.
5. Premium glass surfaces.
6. Abstract chrome and glass illustrations.
7. Shared 3D-inspired visual components.
8. Fluid transitions.
9. Reusable animation utilities.
10. Working selection interactions.
11. Working horizontal picker.
12. Working native time selection.
13. SQLite persistence.
14. Automatic onboarding resumption.
15. Responsive iOS layouts.
16. Reduced Motion support.
17. README documentation.

The README must include:
- Technologies used.
- Dependencies added.
- Design system structure.
- Illustration implementation details.
- Animation implementation details.
- Database schema.
- Installation instructions.
- Development commands.
- Known limitations.

## 83. Final report

At the end, provide:

- Screens completed.
- Functionality implemented.
- Components created.
- Illustrations created.
- Animations implemented.
- Dependencies added.
- Database changes.
- Tests performed.
- Remaining issues.

Do not claim that something works unless it has been implemented and verified.

---

# NON-NEGOTIABLE FINAL INSTRUCTIONS

1. Build the actual React Native application.
2. Do not use any external design MCP.
3. Do not depend on Process MCP.
4. Use Process AppLab only as conceptual inspiration.
5. Create the DAYMARK design system inside the project.
6. Respect the graphite, chrome and electric violet direction.
7. Do not use green as the main accent.
8. Do not create flat, generic illustrations and call them 3D.
9. Build convincing dimensional objects using appropriate graphics techniques.
10. Make all six screens functional.
11. Persist onboarding data locally.
12. Keep transitions consistent.
13. Respect iOS Safe Areas.
14. Do not start the dashboard.
15. Do not stop at planning.
16. Do not leave decorative buttons without actions.
17. Do not introduce unnecessary dependencies.
18. Prioritize visual quality and functional reliability equally.

**FINAL OBJECTIVE: Create a complete, polished and highly distinctive DAYMARK onboarding experience, with premium abstract 3D artwork, chrome and liquid glass materials, layered dark backgrounds, electric violet lighting and fluid iOS interactions.**

The final result must feel like a carefully art-directed premium mobile product, not a generic React Native template.

Start by auditing the existing project, then build the shared design foundation, create the illustrations, implement all six screens, connect their state to SQLite and validate the complete onboarding journey.