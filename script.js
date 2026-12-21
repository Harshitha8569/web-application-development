/* =====================================================================
   Procrastination Breaker — 2-Minute Task Starter
   Zero-dependency vanilla JavaScript application
   ===================================================================== */

(function () {
  "use strict";

  // ===================================================================
  // CONSTANTS & CONFIG
  // ===================================================================
  const STORAGE_KEY = "procrastination_breaker_state_v1";
  const DEFAULT_DURATION_SECONDS = 120; // 2 minutes
  const RING_RADIUS = 112;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const MAX_HISTORY_ITEMS = 12;

  // ===================================================================
  // TASK-BREAKING PLAYBOOKS
  // Smart keyword scoring converts any big task into concrete 2-min steps
  // ===================================================================
  const PLAYBOOKS = [
    {
      id: "writing",
      label: "Writing",
      keywords: [
        "essay", "write", "writing", "report", "paper", "thesis", "blog",
        "article", "story", "assignment", "draft", "document", "resume",
        "cv", "cover letter", "journal", "notes", "proposal"
      ],
      why: "A blank page triggers perfectionism. Typing a messy title or three bullet points immediately shuts off that resistance.",
      steps: [
        "Open a blank document, save it with a simple name, and type the title only.",
        "Jot down 3 messy bullet points of ideas — zero full sentences allowed yet.",
        "Write just ONE ugly opening sentence without hitting backspace.",
        "Add two quick supporting sentences under your favorite bullet point.",
        "Skim what you wrote and fix only one awkward phrase or typo."
      ],
      smaller: [
        "Just open your writing app and put your cursor on a blank page.",
        "Type a working title of 3 words — even if it sounds silly.",
        "Write the single word 'Start:' followed by one thought."
      ],
      swaps: [
        "Record a 30-second voice note summarizing what you want to say.",
        "Write down 3 questions your reader might want answered.",
        "Create the rough headings: Intro, Main Point, Conclusion."
      ]
    },
    {
      id: "study",
      label: "Study & Learning",
      keywords: [
        "study", "exam", "test", "quiz", "revision", "revise", "read",
        "reading", "chapter", "textbook", "homework", "math", "physics",
        "chemistry", "biology", "history", "course", "lecture", "notes",
        "flashcards", "learn", "practice", "memorize", "prep"
      ],
      why: "Your brain fights the idea of 'studying for hours.' It happily agrees to open one page and read one paragraph.",
      steps: [
        "Put your phone face-down across the room and open just the first page or slide.",
        "Read only the headings and bold keywords of the first section.",
        "Read one single paragraph slowly and summarize it in one line.",
        "Write down 2 quick quiz questions based on what you just saw.",
        "Solve one easy practice problem or review 3 flashcards to lock it in."
      ],
      smaller: [
        "Place your notebook or textbook on the desk and open it to any page.",
        "Clear away everything except your study material and one pen.",
        "Read just the first heading out loud once."
      ],
      swaps: [
        "Copy one key formula or definition into your notebook cleanly.",
        "Set your desk up and open the lecture video at 0:00 (don't even press play yet).",
        "List the 3 topics that feel most confusing right now."
      ]
    },
    {
      id: "coding",
      label: "Coding & Tech",
      keywords: [
        "code", "coding", "program", "project", "app", "website", "bug",
        "debug", "fix", "github", "git", "feature", "refactor", "database",
        "api", "python", "javascript", "html", "css", "react", "build",
        "deploy", "script", "laptop", "portfolio"
      ],
      why: "Engineering overwhelm hides inside giant goals. Opening the file and writing one tiny comment or function restores momentum.",
      steps: [
        "Open your editor and navigate straight to the single folder or file you need.",
        "Write a 3-line TODO comment listing the very smallest piece of logic.",
        "Create one empty function stub or print a simple test message.",
        "Run the project or test once just to see the current output.",
        "Implement just the happy path for the tiniest requirement — skip edge cases for now."
      ],
      smaller: [
        "Open VS Code or your terminal and wait for the project to load.",
        "Close unrelated browser tabs except the one doc or repo you need.",
        "Type a single comment line describing what you're about to build."
      ],
      swaps: [
        "Sketch a tiny 3-box diagram on paper of how the piece connects.",
        "Run `git status` and pick the one file you'll touch first.",
        "Reproduce the bug or open the feature screen just to look at it."
      ]
    },
    {
      id: "cleaning",
      label: "Home & Organizing",
      keywords: [
        "clean", "cleaning", "room", "bedroom", "desk", "kitchen", "house",
        "dishes", "laundry", "fold", "clothes", "closet", "organize",
        "declutter", "tidy", "messy", "trash", "vacuum", "bathroom", "wash"
      ],
      why: "A messy space looks like one impossible blob. Picking up exactly 5 items turns chaos into visible progress in seconds.",
      steps: [
        "Grab a trash bag or basket and throw away just 3 obvious pieces of trash.",
        "Pick up 5 items that belong somewhere else and put them in the right spot.",
        "Clear one tiny flat surface (like a nightstand or the corner of your desk).",
        "Gather all dirty dishes or laundry into a single pile or basket.",
        "Wipe down that one cleared spot so you get an instant visual win."
      ],
      smaller: [
        "Throw away literally one wrapper, cup, or piece of scrap paper.",
        "Put just 2 loose items where they actually belong.",
        "Pick up your clothes off the chair or bed and drop them in one pile."
      ],
      swaps: [
        "Set your favorite upbeat song on and tidy just until the chorus ends.",
        "Clear only the top surface of your desk or bedside table.",
        "Sort just one small drawer or shelf corner."
      ]
    },
    {
      id: "email",
      label: "Messages & Admin",
      keywords: [
        "email", "emails", "reply", "inbox", "message", "text", "call",
        "phone", "form", "application", "apply", "schedule", "book",
        "appointment", "admin", "paperwork", "submit", "send", "boss",
        "professor", "client", "dm", "follow up"
      ],
      why: "Social friction makes replies feel heavier than they are. Drafting a rough two-sentence reply removes the dread fast.",
      steps: [
        "Open your inbox and pick the single easiest message waiting for you.",
        "Click Reply and type just the greeting plus one rough sentence.",
        "Fill in the one detail needed (date, link, or simple 'yes/no').",
        "Read it once for tone, then hit Send before second-guessing yourself.",
        "Pick the next easiest message and write just its opening line."
      ],
      smaller: [
        "Open your inbox and look at the subject line of just one message.",
        "Click Reply and type only 'Hi [Name],'",
        "Write the rough answer on scrap paper before touching the email."
      ],
      swaps: [
        "Archive or delete 3 obvious junk/promo emails for an instant win.",
        "Draft the message in a blank note app so you can't accidentally hit Send.",
        "Star the 2 most important messages so you ignore everything else."
      ]
    },
    {
      id: "fitness",
      label: "Health & Movement",
      keywords: [
        "workout", "exercise", "gym", "run", "running", "walk", "yoga",
        "stretch", "fitness", "pushup", "jog", "cardio", "train", "health",
        "meditate", "breathe", "sleep", "water", "hydrate"
      ],
      why: "Putting on your shoes is 80% of the workout. Once your body is ready to move, staying still feels stranger than starting.",
      steps: [
        "Stand up, drink a glass of water, and put on your shoes or comfy workout clothes.",
        "Roll your shoulders and do 30 seconds of gentle stretching.",
        "Do just 5 easy reps (squats, wall pushups, or marching in place).",
        "Step outside or onto your mat and move at an easy pace for the rest of the 2 minutes.",
        "Take 3 deep recovery breaths and notice how much better your energy feels."
      ],
      smaller: [
        "Just stand up from your chair and reach your arms overhead for 10 seconds.",
        "Put one shoe on — literally just one.",
        "Take a sip of water and roll your shoulders back 5 times."
      ],
      swaps: [
        "Walk to the end of your hallway or front door and back.",
        "Unroll your yoga mat and sit on it for 60 seconds.",
        "Do 10 slow calf raises while looking out a window."
      ]
    },
    {
      id: "creative",
      label: "Creative Work",
      keywords: [
        "design", "draw", "drawing", "paint", "music", "guitar", "piano",
        "video", "edit", "photo", "slides", "presentation", "ppt", "poster",
        "canva", "figma", "sketch", "art", "create", "content"
      ],
      why: "Trying to make something good right away kills creativity. Give yourself permission to make a tiny terrible rough draft.",
      steps: [
        "Open your tool or grab your sketchbook and set up one blank canvas.",
        "Drop in 3 rough shapes, colors, or notes without worrying if they look good.",
        "Sketch the simplest possible layout or outline in under two minutes.",
        "Find one reference image or example for a quick spark of direction.",
        "Tweak just one element (size, spacing, or phrasing) so it feels alive."
      ],
      smaller: [
        "Open your creative tool or put your pencil on the page.",
        "Draw one simple box, circle, or straight line.",
        "Name the file 'rough-draft-1' so perfectionism stays outside."
      ],
      swaps: [
        "Doodle 3 quick thumbnail ideas on sticky notes.",
        "Pick just 2 colors or 1 font pairing to start.",
        "Write a 5-word caption describing the vibe you want."
      ]
    },
    {
      id: "planning",
      label: "Planning & Goals",
      keywords: [
        "plan", "planning", "week", "schedule", "budget", "finance", "money",
        "bills", "tax", "taxes", "goal", "goals", "routine", "habit",
        "trip", "travel", "grocery", "groceries", "shopping", "list", "todo", "to-do"
      ],
      why: "Vague futures create mental static. Writing just 3 concrete items on paper pulls the whole plan out of your head.",
      steps: [
        "Grab paper or a blank note and write today's date at the top.",
        "Brain-dump just the top 3 things floating around in your head.",
        "Circle the ONE item that would make the biggest difference today.",
        "Assign it a rough 15-minute window on your calendar or list.",
        "Write the very first tiny action needed for that circled item."
      ],
      smaller: [
        "Write down just one single item you don't want to forget.",
        "Open your calendar app and look at tomorrow's morning slot.",
        "Title a blank note 'Quick Plan' and pause there."
      ],
      swaps: [
        "Cross off one thing you already finished today for quick momentum.",
        "Pick just one time slot today when your energy feels decent.",
        "Group your messy list into just two columns: 'Now' and 'Later'."
      ]
    }
  ];

  const GENERIC_PLAYBOOK = {
    id: "general",
    label: "Custom Task",
    why: "Big tasks feel heavy because they hide dozens of decisions. Shrinking the first move to 2 minutes bypasses the urge to avoid it.",
    steps: [
      "Clear your workspace of one distraction and open what you need for {task}.",
      "Spend 60 seconds writing down the single smallest piece of {task}.",
      "Do just the easiest 2-minute part of {task} — aim for rough, not perfect.",
      "Take one visible step forward on {task} so you can leave a clear checkpoint.",
      "Note your progress and decide the next tiny step while momentum is warm."
    ],
    smaller: [
      "Just pull up the tab, tool, or item you need for {task}.",
      "Write down one rough sentence describing what 'good enough' looks like for {task}.",
      "Set yourself up to touch {task} for literally 30 seconds — then stop if you want."
    ],
    swaps: [
      "Write down the 3 smallest sub-steps inside {task}.",
      "Identify the one thing blocking you from starting {task} right now.",
      "Do the easiest 1% of {task} first to build a little spark."
    ]
  };

  // ===================================================================
  // MOTIVATIONAL MESSAGES
  // ===================================================================
  const MOTIVATION = {
    breakdown: [
      "You don't have to finish it today — you only have to begin for 2 minutes.",
      "Small starts beat grand plans that never happen.",
      "Permission granted to do a slightly messy first attempt.",
      "Starting is the heaviest lift. Everything gets lighter once you're moving.",
      "Two minutes is short enough that your brain stops negotiating."
    ],
    idle: [
      "Just 120 seconds. When the chime rings, you are completely free to stop.",
      "Press start and let curiosity replace dread.",
      "Aim for progress, never perfection. Ready when you are."
    ],
    runningStart: [
      "You started! That alone breaks the hardest part of procrastination.",
      "Stay gently with this one tiny step — nothing else needs you right now.",
      "Breathe in, drop your shoulders, and just tinker with this step."
    ],
    runningMid: [
      "Halfway there! Look how easy it feels once you're actually in motion.",
      "One minute left — you're doing far better than waiting for motivation.",
      "Notice the resistance fading? Momentum is quietly building."
    ],
    runningFinal: [
      "Final stretch! Stay light and wrap up this tiny piece.",
      "Almost done — seconds away from a real win.",
      "Finish this little 2-minute sprint strong!"
    ],
    paused: [
      "Paused and totally okay. Jump back in whenever you're ready.",
      "Taking a breath isn't quitting. Unpause when you want to keep going.",
      "Even a paused timer means you showed up."
    ],
    completed: [
      "Action creates motivation — not the other way around. Nice work!",
      "Look at that: you turned avoidance into a completed action.",
      "Every tiny win rewires your brain to trust that starting is safe.",
      "Momentum unlocked! Want to ride it for just two more minutes?"
    ],
    allDone: [
      "You broke the whole task down, started small, and carried it across the finish line!",
      "Incredible follow-through. Take a moment to actually enjoy this win!"
    ],
    shrunk: [
      "Good call making it smaller. Lowering the bar is a superpower.",
      "Even tinier! If it still feels big, we can shrink it again."
    ]
  };

  // ===================================================================
  // STATE
  // ===================================================================
  const defaultState = {
    theme: null, // null -> auto-detect prefers-color-scheme
    soundEnabled: true,
    durationSeconds: DEFAULT_DURATION_SECONDS,
    stats: {
      stepsCompleted: 0,
      focusedMinutes: 0,
      tasksFinished: 0,
      streak: 0,
      lastCompletedDate: null // YYYY-MM-DD
    },
    history: [], // [{ id, task, action, category, minutes, timestamp }]
    activeTask: null
    /* activeTask shape:
       {
         rawTask: string,
         cleanTask: string,
         categoryId: string,
         categoryLabel: string,
         why: string,
         steps: string[],
         currentStepIndex: number,
         completedIndices: number[],
         shrunkLevel: number,
         swapLevel: number,
         activeActionText: string
       }
    */
  };

  let state = loadState();
  let currentStage = "home"; // home | breakdown | timer | completion
  let lastQuoteByKey = {};
  let bonusSprintAction = null; // Set when user chooses "Do 2 more minutes" on the just-finished step

  // Timer runtime state (not persisted)
  const timer = {
    status: "idle", // idle | running | paused | finished
    totalSeconds: state.durationSeconds || DEFAULT_DURATION_SECONDS,
    remainingMs: (state.durationSeconds || DEFAULT_DURATION_SECONDS) * 1000,
    endTimestamp: 0,
    intervalId: null,
    announcedMid: false,
    announced30: false,
    announced10: false
  };

  // ===================================================================
  // DOM REFERENCES
  // ===================================================================
  const els = {
    html: document.documentElement,
    confettiCanvas: document.getElementById("confetti-canvas"),

    // Header
    brandHomeBtn: document.getElementById("brand-home-btn"),
    headerStreakCount: document.getElementById("header-streak-count"),
    soundToggleBtn: document.getElementById("sound-toggle-btn"),
    themeToggleBtn: document.getElementById("theme-toggle-btn"),

    // Stepper
    flowSteps: document.querySelectorAll(".flow-step"),

    // Sections
    homeSection: document.getElementById("home-section"),
    breakdownSection: document.getElementById("breakdown-section"),
    timerSection: document.getElementById("timer-section"),
    completionSection: document.getElementById("completion-section"),
    winsSection: document.getElementById("wins-section"),

    // Home
    taskForm: document.getElementById("task-form"),
    taskInput: document.getElementById("task-input"),
    charCount: document.getElementById("char-count"),
    taskError: document.getElementById("task-error"),
    exampleChips: document.querySelectorAll(".chip[data-example]"),
    statStepsCompleted: document.getElementById("stat-steps-completed"),
    statMinutesFocused: document.getElementById("stat-minutes-focused"),
    statTasksFinished: document.getElementById("stat-tasks-finished"),
    resumeBanner: document.getElementById("resume-banner"),
    resumeTaskTitle: document.getElementById("resume-task-title"),
    resumeTaskBtn: document.getElementById("resume-task-btn"),
    discardResumeBtn: document.getElementById("discard-resume-btn"),

    // Breakdown
    backToHomeBtn: document.getElementById("back-to-home-btn"),
    taskCategoryBadge: document.getElementById("task-category-badge"),
    displayBigTask: document.getElementById("display-big-task"),
    stepProgressPill: document.getElementById("step-progress-pill"),
    breakdownDurationLabel: document.getElementById("breakdown-duration-label"),
    shrunkLevelBadge: document.getElementById("shrunk-level-badge"),
    breakdownHeading: document.getElementById("breakdown-heading"),
    miniTaskWhy: document.getElementById("mini-task-why"),
    ladderProgressFill: document.getElementById("ladder-progress-fill"),
    goToTimerBtn: document.getElementById("go-to-timer-btn"),
    makeSmallerBtn: document.getElementById("make-smaller-btn"),
    swapStepBtn: document.getElementById("swap-step-btn"),
    breakdownMotivation: document.getElementById("breakdown-motivation"),
    ladderList: document.getElementById("ladder-list"),

    // Timer
    backToBreakdownBtn: document.getElementById("back-to-breakdown-btn"),
    durationPills: document.querySelectorAll(".duration-pill"),
    timerTaskHeading: document.getElementById("timer-task-heading"),
    timerRingWrap: document.querySelector(".timer-ring-wrap"),
    timerRingProgress: document.getElementById("timer-ring-progress"),
    timerStatus: document.getElementById("timer-status"),
    timerDisplay: document.getElementById("timer-display"),
    timerStepNote: document.getElementById("timer-step-note"),
    timerAnnouncer: document.getElementById("timer-announcer"),
    timerMotivation: document.getElementById("timer-motivation"),
    timerStartBtn: document.getElementById("timer-start-btn"),
    timerStartLabel: document.getElementById("timer-start-label"),
    timerResetBtn: document.getElementById("timer-reset-btn"),
    markCompleteBtn: document.getElementById("mark-complete-btn"),

    // Completion
    completionBadge: document.getElementById("completion-badge"),
    completionHeading: document.getElementById("completion-heading"),
    completionMessage: document.getElementById("completion-message"),
    rewardMinutesPill: document.getElementById("reward-minutes-pill"),
    rewardStreakPill: document.getElementById("reward-streak-pill"),
    justFinishedText: document.getElementById("just-finished-text"),
    nextStepPanel: document.getElementById("next-step-panel"),
    nextStepPill: document.getElementById("next-step-pill"),
    nextStepText: document.getElementById("next-step-text"),
    startNextStepBtn: document.getElementById("start-next-step-btn"),
    repeatStepBtn: document.getElementById("repeat-step-btn"),
    customNextForm: document.getElementById("custom-next-form"),
    customNextInput: document.getElementById("custom-next-input"),
    allDonePanel: document.getElementById("all-done-panel"),
    allDoneTaskName: document.getElementById("all-done-task-name"),
    finishBigTaskBtn: document.getElementById("finish-big-task-btn"),
    resetNewTaskBtn: document.getElementById("reset-new-task-btn"),

    // Wins history
    winsList: document.getElementById("wins-list"),
    clearHistoryBtn: document.getElementById("clear-history-btn"),
    clearConfirmBar: document.getElementById("clear-confirm-bar"),
    confirmClearYes: document.getElementById("confirm-clear-yes"),
    confirmClearNo: document.getElementById("confirm-clear-no"),

    // Dialog & Toast
    openAboutBtn: document.getElementById("open-about-btn"),
    closeAboutBtn: document.getElementById("close-about-btn"),
    gotItAboutBtn: document.getElementById("got-it-about-btn"),
    aboutDialog: document.getElementById("about-dialog"),
    toastContainer: document.getElementById("toast-container")
  };

  // ===================================================================
  // SAFE STORAGE HELPERS
  // ===================================================================
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneFallback(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredCloneFallback(defaultState),
        ...parsed,
        stats: {
          ...defaultState.stats,
          ...(parsed.stats || {})
        },
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY_ITEMS) : []
      };
    } catch (_err) {
      return structuredCloneFallback(defaultState);
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Storage unavailable (private mode or quota full); continue gracefully in memory
    }
  }

  function structuredCloneFallback(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ===================================================================
  // DATE & STREAK HELPERS
  // ===================================================================
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getCurrentStreak() {
    const { lastCompletedDate, streak } = state.stats;
    if (!lastCompletedDate || !streak) return 0;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    if (lastCompletedDate === today || lastCompletedDate === yesterday) {
      return streak;
    }
    return 0;
  }

  function recordStreakWin() {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    if (state.stats.lastCompletedDate === today) {
      if (state.stats.streak < 1) state.stats.streak = 1;
      return state.stats.streak;
    }
    if (state.stats.lastCompletedDate === yesterday) {
      state.stats.streak = (state.stats.streak || 0) + 1;
    } else {
      state.stats.streak = 1;
    }
    state.stats.lastCompletedDate = today;
    return state.stats.streak;
  }

  function formatRelativeTime(isoString) {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const mins = Math.floor(diffMs / 60000);
      if (mins < 1) return "Just now";
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      const days = Math.floor(hrs / 24);
      return days === 1 ? "Yesterday" : `${days}d ago`;
    } catch (_err) {
      return "";
    }
  }

  // ===================================================================
  // TASK-BREAKING ENGINE
  // ===================================================================
  function cleanTaskPhrase(raw) {
    let cleaned = raw.trim().replace(/\s+/g, " ");
    // Strip common procrastination lead-ins for cleaner generic step phrasing
    cleaned = cleaned.replace(
      /^(i\s+(need|have|want|should|must|really need)\s+to\s+|need\s+to\s+|have\s+to\s+|stop\s+avoiding\s+|finish\s+up\s+|start\s+)/i,
      ""
    );
    cleaned = cleaned.replace(/[.!?]+$/, "").trim();
    if (!cleaned) return raw.trim();
    return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  }

  function detectPlaybook(taskText) {
    const normalized = taskText.toLowerCase();
    let bestBook = GENERIC_PLAYBOOK;
    let bestScore = 0;

    for (const book of PLAYBOOKS) {
      let score = 0;
      for (const kw of book.keywords) {
        if (kw.includes(" ")) {
          if (normalized.includes(kw)) score += 3;
        } else {
          const regex = new RegExp(`\\b${kw}\\b`, "i");
          if (regex.test(normalized)) score += 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestBook = book;
      }
    }

    return bestBook;
  }

  function fillTaskTemplate(template, cleanTask) {
    return template.replace(/\{task\}/g, `"${cleanTask}"`);
  }

  function buildTaskPlan(rawTask) {
    const trimmed = rawTask.trim().replace(/\s+/g, " ");
    const cleanTask = cleanTaskPhrase(trimmed);
    const book = detectPlaybook(trimmed);
    const steps = book.steps.map((step) => fillTaskTemplate(step, cleanTask));

    return {
      rawTask: trimmed,
      cleanTask,
      categoryId: book.id,
      categoryLabel: book.label,
      why: book.why,
      steps,
      currentStepIndex: 0,
      completedIndices: [],
      shrunkLevel: 0,
      swapLevel: 0,
      activeActionText: steps[0]
    };
  }

  function getPlaybookById(id) {
    return PLAYBOOKS.find((b) => b.id === id) || GENERIC_PLAYBOOK;
  }

  // ===================================================================
  // MOTIVATION ENGINE
  // ===================================================================
  function pickQuote(poolKey) {
    const list = MOTIVATION[poolKey] || MOTIVATION.idle;
    if (list.length === 1) return list[0];
    let idx = Math.floor(Math.random() * list.length);
    if (list[idx] === lastQuoteByKey[poolKey]) {
      idx = (idx + 1) % list.length;
    }
    lastQuoteByKey[poolKey] = list[idx];
    return list[idx];
  }

  // ===================================================================
  // WEB AUDIO GENTLE CHIME
  // ===================================================================
  function playCompletionChime() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Soft calming C-major triad chime
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.14);

        gain.gain.setValueAtTime(0.0001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 1.1);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 1.15);
      });

      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1900);
    } catch (_err) {
      // Ignore audio errors when autoplay is blocked
    }
  }

  // ===================================================================
  // LIGHTWEIGHT CONFETTI CELEBRATION
  // ===================================================================
  let confettiFrameId = null;

  function launchConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const canvas = els.confettiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#2E7D6F", "#4FB09E", "#E07A5F", "#E9B44C", "#53C38D"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 180,
      y: height * 0.28 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 9.5,
      vy: -(Math.random() * 7.5 + 4),
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.45 ? "rect" : "circle",
      alpha: 1
    }));

    if (confettiFrameId) cancelAnimationFrame(confettiFrameId);
    const start = performance.now();
    const duration = 2400;

    function tick(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // gentle gravity
        p.vx *= 0.99;
        p.rotation += p.vr;
        p.alpha = Math.max(0, 1 - elapsed / duration);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        confettiFrameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        confettiFrameId = null;
      }
    }

    confettiFrameId = requestAnimationFrame(tick);
  }

  // ===================================================================
  // TOAST NOTIFICATIONS
  // ===================================================================
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 260);
    }, 2400);
  }

  // ===================================================================
  // THEME & SOUND
  // ===================================================================
  function applyTheme(theme) {
    els.html.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    els.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    els.themeToggleBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#12181a" : "#2E7D6F");
    }
  }

  function initTheme() {
    if (state.theme === "dark" || state.theme === "light") {
      applyTheme(state.theme);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light");
    }
  }

  function toggleTheme() {
    const current = els.html.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    state.theme = next;
    applyTheme(next);
    saveState();
  }

  function applySoundUI() {
    els.soundToggleBtn.setAttribute("aria-pressed", String(state.soundEnabled));
    els.soundToggleBtn.setAttribute("title", state.soundEnabled ? "Sound chime: On" : "Sound chime: Off");
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    applySoundUI();
    saveState();
    showToast(state.soundEnabled ? "Completion chime turned on" : "Completion chime muted");
  }

  // ===================================================================
  // NAVIGATION / STAGE RENDERING
  // ===================================================================
  function showStage(stage) {
    currentStage = stage;

    const map = {
      home: els.homeSection,
      breakdown: els.breakdownSection,
      timer: els.timerSection,
      completion: els.completionSection
    };

    Object.entries(map).forEach(([key, section]) => {
      const show = key === stage;
      section.hidden = !show;
      if (show) {
        // Restart gentle enter animation
        section.classList.remove("is-visible");
        void section.offsetWidth;
        section.classList.add("is-visible");
      }
    });

    // Update stepper states
    const order = ["home", "breakdown", "timer", "completion"];
    const activeIdx = order.indexOf(stage);
    const hasTask = Boolean(state.activeTask);

    els.flowSteps.forEach((btn) => {
      const stepName = btn.dataset.navStep;
      const idx = order.indexOf(stepName);
      btn.classList.toggle("is-active", stepName === stage);
      btn.classList.toggle("is-done", hasTask && idx < activeIdx);

      if (stepName === stage) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }

      if (stepName === "home") {
        btn.disabled = false;
      } else if (stepName === "breakdown" || stepName === "timer") {
        btn.disabled = !hasTask;
      } else {
        btn.disabled = !hasTask || state.activeTask.completedIndices.length === 0;
      }
    });

    if (stage !== "timer") {
      document.title = "Procrastination Breaker — 2-Minute Task Starter";
    } else {
      updateDocumentTitleTimer();
    }

    renderHeaderAndStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderHeaderAndStats() {
    const streak = getCurrentStreak();
    els.headerStreakCount.textContent = String(streak);
    els.statStepsCompleted.textContent = String(state.stats.stepsCompleted || 0);
    els.statMinutesFocused.textContent = String(state.stats.focusedMinutes || 0);
    els.statTasksFinished.textContent = String(state.stats.tasksFinished || 0);

    // Resume banner on Home
    if (state.activeTask && currentStage === "home") {
      els.resumeTaskTitle.textContent = state.activeTask.rawTask;
      els.resumeBanner.hidden = false;
    } else {
      els.resumeBanner.hidden = true;
    }

    renderHistory();
  }

  function renderHistory() {
    if (!state.history.length) {
      els.winsSection.hidden = true;
      els.clearConfirmBar.hidden = true;
      return;
    }
    els.winsSection.hidden = false;
    els.winsList.innerHTML = "";

    const fragment = document.createDocumentFragment();
    for (const item of state.history.slice(0, 6)) {
      const li = document.createElement("li");
      li.className = "win-item";

      const check = document.createElement("span");
      check.className = "win-check";
      check.setAttribute("aria-hidden", "true");
      check.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const body = document.createElement("div");
      body.className = "win-body";

      const action = document.createElement("span");
      action.className = "win-action";
      action.textContent = item.action;

      const meta = document.createElement("span");
      meta.className = "win-meta";
      meta.textContent = `${item.category} · ${item.task}`;

      body.appendChild(action);
      body.appendChild(meta);

      const time = document.createElement("span");
      time.className = "win-time";
      time.textContent = formatRelativeTime(item.timestamp);

      li.appendChild(check);
      li.appendChild(body);
      li.appendChild(time);
      fragment.appendChild(li);
    }

    els.winsList.appendChild(fragment);
  }

  function renderBreakdown() {
    const task = state.activeTask;
    if (!task) return;

    const total = task.steps.length;
    const stepNum = Math.min(task.currentStepIndex + 1, total);
    const doneCount = task.completedIndices.length;
    const progressPct = Math.round((doneCount / total) * 100);
    const mins = Math.round(state.durationSeconds / 60);

    els.taskCategoryBadge.textContent = task.categoryLabel;
    els.displayBigTask.textContent = task.rawTask;
    els.stepProgressPill.textContent = `Step ${stepNum} of ${total}`;
    els.breakdownDurationLabel.textContent = `${mins} min action`;
    els.goToTimerBtn.querySelector("span").textContent = `Start ${mins}-Minute Timer`;
    els.breakdownHeading.textContent = task.activeActionText;
    els.miniTaskWhy.textContent = task.why;
    els.shrunkLevelBadge.hidden = task.shrunkLevel === 0;
    els.ladderProgressFill.style.width = `${progressPct}%`;
    els.breakdownMotivation.textContent = pickQuote("breakdown");

    // Render roadmap ladder
    els.ladderList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    task.steps.forEach((stepText, idx) => {
      const li = document.createElement("li");
      li.className = "ladder-item";
      const isDone = task.completedIndices.includes(idx);
      const isCurrent = idx === task.currentStepIndex && !isDone;
      if (isDone) li.classList.add("is-done");
      if (isCurrent) li.classList.add("is-current");

      const dot = document.createElement("span");
      dot.className = "ladder-dot";
      dot.textContent = isDone ? "✓" : String(idx + 1);

      const label = document.createElement("span");
      label.className = "ladder-label";
      label.textContent = isCurrent ? task.activeActionText : stepText;

      li.appendChild(dot);
      li.appendChild(label);

      if (isCurrent) {
        const tag = document.createElement("span");
        tag.className = "ladder-state";
        tag.textContent = "Now";
        li.appendChild(tag);
      } else if (isDone) {
        const tag = document.createElement("span");
        tag.className = "ladder-state";
        tag.textContent = "Done";
        li.appendChild(tag);
      }

      fragment.appendChild(li);
    });

    els.ladderList.appendChild(fragment);
  }

  // ===================================================================
  // TIMER ENGINE (Accurate wall-clock delta)
  // ===================================================================
  function formatClock(totalMs) {
    const clampedSec = Math.max(0, Math.ceil(totalMs / 1000));
    const mins = Math.floor(clampedSec / 60);
    const secs = clampedSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateDocumentTitleTimer() {
    if (currentStage !== "timer") return;
    if (timer.status === "running" || timer.status === "paused") {
      document.title = `${formatClock(timer.remainingMs)} • Procrastination Breaker`;
    } else {
      document.title = "Procrastination Breaker — 2-Minute Task Starter";
    }
  }

  function renderTimerVisuals() {
    const totalMs = Math.max(1, timer.totalSeconds * 1000);
    const fraction = Math.max(0, Math.min(1, timer.remainingMs / totalMs));
    const dashOffset = RING_CIRCUMFERENCE * (1 - fraction);

    els.timerRingProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    els.timerRingProgress.style.strokeDashoffset = String(dashOffset);
    els.timerDisplay.textContent = formatClock(timer.remainingMs);

    const remainingSec = Math.ceil(timer.remainingMs / 1000);
    const isRunning = timer.status === "running";
    const isWarning = isRunning && remainingSec <= 20 && remainingSec > 0;
    const isFinished = timer.status === "finished";

    els.timerRingWrap.classList.toggle("is-running", isRunning);
    els.timerRingWrap.classList.toggle("is-warning", isWarning);
    els.timerRingWrap.classList.toggle("is-finished", isFinished);
    els.timerStartBtn.classList.toggle("is-running", isRunning);

    if (timer.status === "idle") {
      els.timerStatus.textContent = "Ready to start";
      els.timerStartLabel.textContent = "Start Timer";
    } else if (timer.status === "running") {
      els.timerStatus.textContent = isWarning ? "Almost there!" : "Focusing…";
      els.timerStartLabel.textContent = "Pause";
    } else if (timer.status === "paused") {
      els.timerStatus.textContent = "Paused";
      els.timerStartLabel.textContent = "Resume";
    } else {
      els.timerStatus.textContent = "Time's up!";
      els.timerStartLabel.textContent = "Restart";
    }

    // Active duration pill highlight
    els.durationPills.forEach((pill) => {
      const secs = Number(pill.dataset.duration);
      pill.classList.toggle("is-active", secs === timer.totalSeconds);
    });

    updateDocumentTitleTimer();
  }

  function announce(message) {
    els.timerAnnouncer.textContent = "";
    setTimeout(() => {
      els.timerAnnouncer.textContent = message;
    }, 30);
  }

  function prepareTimerView(resetClock = true) {
    const task = state.activeTask;
    if (!task) return;
    if (bonusSprintAction) {
      els.timerTaskHeading.textContent = bonusSprintAction;
      els.timerStepNote.textContent = "Bonus momentum sprint";
    } else {
      els.timerTaskHeading.textContent = task.activeActionText;
      els.timerStepNote.textContent = `Step ${Math.min(task.currentStepIndex + 1, task.steps.length)} of ${task.steps.length}`;
    }
    if (resetClock) {
      resetTimer(false);
    } else {
      renderTimerVisuals();
    }
    els.timerMotivation.textContent = pickQuote("idle");
  }

  function stopTimerInterval() {
    if (timer.intervalId !== null) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
  }

  function startTimer() {
    if (timer.status === "finished") {
      resetTimer(false);
    }
    if (timer.status === "running") return;

    timer.status = "running";
    timer.endTimestamp = Date.now() + timer.remainingMs;
    els.timerMotivation.textContent = pickQuote("runningStart");
    announce("Timer started.");
    renderTimerVisuals();

    stopTimerInterval();
    timer.intervalId = setInterval(tickTimer, 150);
  }

  function pauseTimer() {
    if (timer.status !== "running") return;
    timer.remainingMs = Math.max(0, timer.endTimestamp - Date.now());
    timer.status = "paused";
    stopTimerInterval();
    els.timerMotivation.textContent = pickQuote("paused");
    announce("Timer paused.");
    renderTimerVisuals();
  }

  function resetTimer(notify = true) {
    stopTimerInterval();
    timer.status = "idle";
    timer.totalSeconds = state.durationSeconds || DEFAULT_DURATION_SECONDS;
    timer.remainingMs = timer.totalSeconds * 1000;
    timer.endTimestamp = 0;
    timer.announcedMid = false;
    timer.announced30 = false;
    timer.announced10 = false;
    if (currentStage === "timer") {
      els.timerMotivation.textContent = pickQuote("idle");
    }
    renderTimerVisuals();
    if (notify) {
      const mins = Math.round(timer.totalSeconds / 60);
      showToast(`Timer reset to ${mins}:00`);
      announce(`Timer reset to ${mins} minutes.`);
    }
  }

  function tickTimer() {
    if (timer.status !== "running") return;
    const remainingMs = Math.max(0, timer.endTimestamp - Date.now());
    timer.remainingMs = remainingMs;
    const remainingSec = Math.ceil(remainingMs / 1000);
    const halfSec = Math.floor(timer.totalSeconds / 2);

    if (!timer.announcedMid && remainingSec <= halfSec && remainingSec > 20) {
      timer.announcedMid = true;
      els.timerMotivation.textContent = pickQuote("runningMid");
      announce(`${remainingSec} seconds remaining.`);
    } else if (!timer.announced30 && timer.totalSeconds >= 90 && remainingSec <= 30 && remainingSec > 10) {
      timer.announced30 = true;
      els.timerMotivation.textContent = pickQuote("runningFinal");
      announce("30 seconds left.");
    } else if (!timer.announced10 && remainingSec <= 10 && remainingSec > 0) {
      timer.announced10 = true;
      announce("10 seconds left.");
    }

    if (remainingMs <= 0) {
      stopTimerInterval();
      timer.status = "finished";
      timer.remainingMs = 0;
      renderTimerVisuals();
      playCompletionChime();
      announce("Time is up! Mini-task complete.");
      completeCurrentMiniTask(true);
      return;
    }

    renderTimerVisuals();
  }

  function setDuration(seconds) {
    if (![60, 120, 300].includes(seconds)) return;
    state.durationSeconds = seconds;
    saveState();
    resetTimer(false);
    const mins = Math.round(seconds / 60);
    showToast(`Timer set to ${mins} min`);
  }

  // ===================================================================
  // COMPLETION & MOMENTUM FLOW
  // ===================================================================
  function completeCurrentMiniTask(fromTimerEnd = false) {
    const task = state.activeTask;
    if (!task) return;

    stopTimerInterval();
    const isBonus = Boolean(bonusSprintAction);
    const justFinishedAction = isBonus ? bonusSprintAction : task.activeActionText;
    bonusSprintAction = null;
    const elapsedMinutes = fromTimerEnd
      ? Math.max(1, Math.round(timer.totalSeconds / 60))
      : Math.max(1, Math.round(Math.max(60000, timer.totalSeconds * 1000 - timer.remainingMs) / 60000));

    // Mark current step completed if not already marked (and not a bonus repeat)
    if (!isBonus && !task.completedIndices.includes(task.currentStepIndex)) {
      task.completedIndices.push(task.currentStepIndex);
    }

    // Update stats & streak
    state.stats.stepsCompleted = (state.stats.stepsCompleted || 0) + 1;
    state.stats.focusedMinutes = (state.stats.focusedMinutes || 0) + elapsedMinutes;
    const streak = recordStreakWin();

    // Save to wins history
    state.history.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      task: task.rawTask,
      action: isBonus ? `Bonus: ${justFinishedAction}` : justFinishedAction,
      category: task.categoryLabel,
      minutes: elapsedMinutes,
      timestamp: new Date().toISOString()
    });
    state.history = state.history.slice(0, MAX_HISTORY_ITEMS);

    saveState();

    // Celebratory feedback
    if (!fromTimerEnd) playCompletionChime();
    launchConfetti();

    // Render completion card
    els.justFinishedText.textContent = justFinishedAction;
    els.rewardMinutesPill.textContent = `+${elapsedMinutes} min focused`;
    els.rewardStreakPill.textContent = streak === 1 ? "Day 1 streak!" : `${streak}-day streak!`;

    // Find next uncompleted step
    let nextIdx = -1;
    for (let i = 0; i < task.steps.length; i++) {
      if (!task.completedIndices.includes(i)) {
        nextIdx = i;
        break;
      }
    }

    if (nextIdx !== -1) {
      if (!isBonus) {
        task.currentStepIndex = nextIdx;
        task.shrunkLevel = 0;
        task.swapLevel = 0;
        task.activeActionText = task.steps[nextIdx];
        saveState();
      }

      els.completionBadge.textContent = isBonus ? "Bonus sprint complete!" : "Mini-task complete!";
      els.completionHeading.textContent = isBonus ? "Unstoppable momentum!" : "You broke the friction!";
      els.completionMessage.textContent = pickQuote("completed");
      els.nextStepPanel.hidden = false;
      els.allDonePanel.hidden = true;
      els.finishBigTaskBtn.hidden = false;
      els.nextStepPill.textContent = `Step ${nextIdx + 1} of ${task.steps.length}`;
      els.nextStepText.textContent = task.activeActionText;
      const nextMins = Math.round(state.durationSeconds / 60);
      els.startNextStepBtn.querySelector("span").textContent = `Start Next ${nextMins}-Min Step`;
    } else {
      // Completed entire ladder!
      if (!isBonus) {
        state.stats.tasksFinished = (state.stats.tasksFinished || 0) + 1;
        saveState();
      }

      els.completionBadge.textContent = "Starter ladder finished!";
      els.completionHeading.textContent = "Amazing momentum!";
      els.completionMessage.textContent = pickQuote("allDone");
      els.nextStepPanel.hidden = true;
      els.allDonePanel.hidden = false;
      els.allDoneTaskName.textContent = task.rawTask;
      els.finishBigTaskBtn.hidden = true;
    }

    timer.status = "idle";
    showStage("completion");
  }

  function finishWholeTask() {
    if (!state.activeTask) return;
    stopTimerInterval();
    bonusSprintAction = null;
    state.stats.tasksFinished = (state.stats.tasksFinished || 0) + 1;
    const finishedName = state.activeTask.rawTask;
    state.activeTask = null;
    saveState();
    launchConfetti();
    playCompletionChime();
    showToast(`Conquered: ${finishedName}!`);
    resetTimer(false);
    els.taskInput.value = "";
    updateCharCount();
    showStage("home");
  }

  function resetToNewTask() {
    stopTimerInterval();
    bonusSprintAction = null;
    resetTimer(false);
    state.activeTask = null;
    saveState();
    els.taskInput.value = "";
    updateCharCount();
    clearTaskError();
    showStage("home");
    els.taskInput.focus();
  }

  // ===================================================================
  // VALIDATION & INPUT HELPERS
  // ===================================================================
  function updateCharCount() {
    const len = els.taskInput.value.length;
    els.charCount.textContent = `${len}/180`;
  }

  function showTaskError(msg) {
    els.taskError.textContent = msg;
    els.taskError.hidden = false;
    els.taskInput.classList.add("has-error");
    els.taskInput.setAttribute("aria-invalid", "true");
  }

  function clearTaskError() {
    els.taskError.textContent = "";
    els.taskError.hidden = true;
    els.taskInput.classList.remove("has-error");
    els.taskInput.removeAttribute("aria-invalid");
  }

  function handleTaskSubmit(event) {
    if (event) event.preventDefault();
    const raw = els.taskInput.value.trim();

    if (!raw) {
      showTaskError("Type any task you've been putting off — even a short phrase works.");
      els.taskInput.focus();
      return;
    }
    if (raw.length < 3) {
      showTaskError("Give it at least 3 characters so we can shrink it properly.");
      els.taskInput.focus();
      return;
    }

    clearTaskError();
    stopTimerInterval();
    bonusSprintAction = null;
    state.activeTask = buildTaskPlan(raw);
    saveState();
    resetTimer(false);
    renderBreakdown();
    showStage("breakdown");
  }

  // ===================================================================
  // EVENT BINDING
  // ===================================================================
  function bindEvents() {
    // Header
    els.brandHomeBtn.addEventListener("click", () => {
      stopTimerInterval();
      showStage("home");
    });
    els.themeToggleBtn.addEventListener("click", toggleTheme);
    els.soundToggleBtn.addEventListener("click", toggleSound);

    // Stepper navigation
    els.flowSteps.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        const target = btn.dataset.navStep;
        if (target === "home") {
          stopTimerInterval();
          showStage("home");
        } else if (target === "breakdown" && state.activeTask) {
          stopTimerInterval();
          renderBreakdown();
          showStage("breakdown");
        } else if (target === "timer" && state.activeTask) {
          prepareTimerView(false);
          showStage("timer");
        } else if (target === "completion" && state.activeTask) {
          showStage("completion");
        }
      });
    });

    // Home input
    els.taskForm.addEventListener("submit", handleTaskSubmit);
    els.taskInput.addEventListener("input", () => {
      updateCharCount();
      if (!els.taskError.hidden && els.taskInput.value.trim().length >= 3) {
        clearTaskError();
      }
    });
    els.taskInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleTaskSubmit();
      }
    });

    // Example starter chips
    els.exampleChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        els.taskInput.value = chip.dataset.example || "";
        updateCharCount();
        clearTaskError();
        els.taskInput.focus();
        handleTaskSubmit();
      });
    });

    // Resume banner
    els.resumeTaskBtn.addEventListener("click", () => {
      if (!state.activeTask) return;
      renderBreakdown();
      showStage("breakdown");
    });
    els.discardResumeBtn.addEventListener("click", () => {
      state.activeTask = null;
      saveState();
      renderHeaderAndStats();
      showToast("Ready for a fresh task");
    });

    // Breakdown actions
    els.backToHomeBtn.addEventListener("click", () => showStage("home"));
    els.goToTimerBtn.addEventListener("click", () => {
      bonusSprintAction = null;
      prepareTimerView(true);
      showStage("timer");
    });

    els.makeSmallerBtn.addEventListener("click", () => {
      const task = state.activeTask;
      if (!task) return;
      const book = getPlaybookById(task.categoryId);
      const smallerList = book.smaller;
      const idx = task.shrunkLevel % smallerList.length;
      task.shrunkLevel += 1;
      task.activeActionText = fillTaskTemplate(smallerList[idx], task.cleanTask);
      saveState();
      renderBreakdown();
      els.breakdownMotivation.textContent = pickQuote("shrunk");
      showToast("Shrunk to an ultra-tiny step!");
    });

    els.swapStepBtn.addEventListener("click", () => {
      const task = state.activeTask;
      if (!task) return;
      const book = getPlaybookById(task.categoryId);
      const pool = [...book.swaps, task.steps[task.currentStepIndex]];
      const idx = task.swapLevel % pool.length;
      task.swapLevel += 1;
      task.shrunkLevel = 0;
      task.activeActionText = fillTaskTemplate(pool[idx], task.cleanTask);
      saveState();
      renderBreakdown();
      showToast("Swapped for a fresh starting idea");
    });

    // Shuffle motivational quotes
    document.querySelectorAll("[data-shuffle-quote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const area = btn.dataset.shuffleQuote;
        if (area === "breakdown") {
          els.breakdownMotivation.textContent = pickQuote("breakdown");
        } else if (area === "timer") {
          const pool = timer.status === "running"
            ? "runningMid"
            : timer.status === "paused"
              ? "paused"
              : "idle";
          els.timerMotivation.textContent = pickQuote(pool);
        }
      });
    });

    // Timer controls
    els.backToBreakdownBtn.addEventListener("click", () => {
      pauseTimer();
      renderBreakdown();
      showStage("breakdown");
    });

    els.durationPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        setDuration(Number(pill.dataset.duration));
      });
    });

    els.timerStartBtn.addEventListener("click", () => {
      if (timer.status === "running") {
        pauseTimer();
      } else {
        startTimer();
      }
    });

    els.timerResetBtn.addEventListener("click", () => resetTimer(true));
    els.markCompleteBtn.addEventListener("click", () => completeCurrentMiniTask(false));

    // Completion actions
    els.startNextStepBtn.addEventListener("click", () => {
      if (!state.activeTask) return;
      bonusSprintAction = null;
      prepareTimerView(true);
      showStage("timer");
    });

    els.repeatStepBtn.addEventListener("click", () => {
      if (!state.activeTask) return;
      bonusSprintAction = els.justFinishedText.textContent || state.activeTask.activeActionText;
      setDuration(DEFAULT_DURATION_SECONDS);
      prepareTimerView(true);
      showStage("timer");
      showToast("Bonus 2-minute sprint ready!");
    });

    els.customNextForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = els.customNextInput.value.trim();
      if (!val || !state.activeTask) {
        showToast("Type a tiny next step first");
        els.customNextInput.focus();
        return;
      }
      state.activeTask.activeActionText = val;
      state.activeTask.shrunkLevel = 0;
      if (state.activeTask.currentStepIndex < state.activeTask.steps.length) {
        state.activeTask.steps[state.activeTask.currentStepIndex] = val;
      }
      saveState();
      bonusSprintAction = null;
      els.customNextInput.value = "";
      prepareTimerView(true);
      showStage("timer");
      showToast("Custom step ready — let's go!");
    });

    els.finishBigTaskBtn.addEventListener("click", finishWholeTask);
    els.resetNewTaskBtn.addEventListener("click", resetToNewTask);

    // Clear history inline confirmation
    els.clearHistoryBtn.addEventListener("click", () => {
      els.clearConfirmBar.hidden = false;
    });
    els.confirmClearNo.addEventListener("click", () => {
      els.clearConfirmBar.hidden = true;
    });
    els.confirmClearYes.addEventListener("click", () => {
      state.history = [];
      state.stats = { ...defaultState.stats };
      saveState();
      els.clearConfirmBar.hidden = true;
      renderHeaderAndStats();
      showToast("History and stats cleared");
    });

    // About dialog
    const openDialog = () => {
      if (typeof els.aboutDialog.showModal === "function") {
        els.aboutDialog.showModal();
      } else {
        els.aboutDialog.setAttribute("open", "");
      }
    };
    const closeDialog = () => {
      if (typeof els.aboutDialog.close === "function") {
        els.aboutDialog.close();
      } else {
        els.aboutDialog.removeAttribute("open");
      }
    };
    els.openAboutBtn.addEventListener("click", openDialog);
    els.closeAboutBtn.addEventListener("click", closeDialog);
    els.gotItAboutBtn.addEventListener("click", closeDialog);
    els.aboutDialog.addEventListener("click", (e) => {
      if (e.target === els.aboutDialog) closeDialog();
    });

    // Keyboard shortcuts when on the timer stage
    document.addEventListener("keydown", (e) => {
      if (currentStage !== "timer") return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "button") return;

      if (e.code === "Space") {
        e.preventDefault();
        if (timer.status === "running") pauseTimer();
        else startTimer();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        resetTimer(true);
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        completeCurrentMiniTask(false);
      }
    });
  }

  // ===================================================================
  // INIT
  // ===================================================================
  function init() {
    initTheme();
    applySoundUI();
    updateCharCount();
    els.timerRingProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    renderTimerVisuals();
    bindEvents();
    showStage("home");
  }

  init();
})();
