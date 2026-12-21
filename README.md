# Procrastination Breaker — 2-Minute Task Starter

A calm, responsive web application that helps you overcome procrastination by turning overwhelming tasks into tiny, effortless **2-minute starting actions** paired with a gentle countdown timer, motivating feedback, and momentum-building next steps.

---

## Features

- **Task Input & Validation** — Enter any task you've been avoiding, with inline validation, a character counter, and one-click starter examples.
- **Smart Task Breakdown** — Automatically detects task categories (Writing, Study & Learning, Coding & Tech, Home & Organizing, Messages & Admin, Health & Movement, Creative Work, Planning & Goals, or custom fallback) and generates a 5-step tiny-action ladder.
- **Ultra-Tiny Mode ("Make it smaller")** — Shrinks any step into an even easier micro-action when resistance feels high, or swap it for an alternative starting idea.
- **Accurate 2-Minute Countdown Timer** — Wall-clock-synced SVG circular progress ring supporting **1 min**, **2 min** (default), and **5 min** presets with Start, Pause, Resume, Reset, and Mark Complete controls.
- **Gentle Chime & Keyboard Shortcuts** — Synthesized Web Audio completion chime (toggleable) plus `Space` (Start/Pause), `R` (Reset), and `C` (Complete) shortcuts.
- **Motivational Messages** — Context-aware encouragement that evolves from setup to focus milestones, pause, and completion, with a shuffle button.
- **Completion Celebration & Next Step** — Confetti celebration (respecting `prefers-reduced-motion`), reward summary, automatic next 2-minute step suggestion, and an option to write your own custom next step.
- **Persistent Progress & Dark Mode** — Saves completed mini-tasks, focused minutes, big tasks conquered, daily streak, theme preference, and sound setting in `localStorage`.
- **Accessible & Responsive** — Semantic HTML, ARIA live regions, skip link, keyboard focus outlines, Light/Dark calm themes, and responsive layout from mobile phones to desktop.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5 |
| Styling | CSS3 (custom properties, responsive Grid/Flexbox, SVG animations) |
| Logic | Vanilla JavaScript (ES6+, zero external runtime dependencies) |
| Audio & Graphics | Web Audio API chime, HTML5 Canvas confetti, inline SVG icons |
| Storage | Browser `localStorage` (optional MySQL extension noted below) |

---

## Project Structure

```text
Procrastination_Breaker/
├── index.html      # Semantic 4-section UI (Home, Breakdown, Timer, Completion) + History
├── style.css       # Design tokens, calm Light/Dark themes, responsive layout & animations
├── script.js       # Task-breaking engine, accurate timer, audio chime, confetti, storage
├── .env.example    # Placeholder configuration for optional future backend/database
├── .gitignore      # Excludes local env files, node_modules, logs, and OS files
└── README.md       # Project documentation and setup instructions
```

---

## Getting Started (Run Locally)

Because this application uses pure HTML, CSS, and JavaScript with zero build step, you can run it immediately:

### Option 1: Open directly in your browser
1. Clone or download this repository.
2. Double-click `index.html` (or right-click → **Open with** → Chrome / Edge / Firefox).

### Option 2: Run with a local server (recommended for best experience)
Using **VS Code Live Server**:
1. Open the folder in VS Code.
2. Install the *Live Server* extension.
3. Click **Go Live** in the bottom status bar.

Or using **Python**:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

---

## Environment Variables (Optional)

The current frontend-only version does not require any API keys, secrets, or backend server to run.

A `.env.example` file is included as a placeholder if you later extend the project with an optional backend or **MySQL** database:

```bash
cp .env.example .env
```

Never commit `.env` or any real credentials/tokens to Git (`.gitignore` already excludes `.env` and `.env.local`).

### Optional Future MySQL Schema Idea
If you connect a backend API later, you can persist tasks and streaks with a simple table:

```sql
CREATE TABLE mini_wins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  big_task VARCHAR(180) NOT NULL,
  mini_action VARCHAR(255) NOT NULL,
  category VARCHAR(60) NOT NULL,
  focused_minutes INT NOT NULL DEFAULT 2,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Keyboard Shortcuts (Timer View)

| Key | Action |
| --- | --- |
| `Space` | Start / Pause / Resume timer |
| `R` | Reset timer to selected duration |
| `C` | Mark current mini-task complete |

---

## Privacy & Browser Support

- Works in modern versions of **Chrome**, **Edge**, **Firefox**, and **Safari**.
- All task history, streaks, and preferences are stored locally in your browser via `localStorage` — no account or external tracking.
