export type ModuleSection = {
  id: string;
  letter: string;
  title: string;
  tagline: string;
  points: string[];
  accent: 'teal' | 'tangerine' | 'mustard' | 'coral';
};

export const coreModules: ModuleSection[] = [
  {
    id: 'home-module',
    letter: 'A',
    title: 'AVA Home — Natural Interaction',
    tagline: 'Talk or type. AVA meets you in your language.',
    points: [
      'Voice-first and text-first goal entry, with text always available as a fallback.',
      'Language selection for English, Tamil and Tanglish — including code-mixed expressions.',
      'Regional language understanding tuned for everyday phrasing, not rigid commands.',
      'Accessibility-oriented interaction: large targets, spoken confirmations, screen-reader friendly states.',
    ],
    accent: 'teal',
  },
  {
    id: 'planner-module',
    letter: 'B',
    title: 'Intelligent Planner — Think Before Acting',
    tagline: 'Every goal becomes an ordered, checkable plan.',
    points: [
      'Interprets the goal into a structured intent with entities and information needs.',
      'Identifies the capabilities required (launch, type, read, search).',
      'Selects only tools whose permissions the user has granted.',
      'Generates ordered steps with dependencies and an expected outcome for every step.',
    ],
    accent: 'tangerine',
  },
  {
    id: 'monitor-module',
    letter: 'C',
    title: 'Execution Monitor — Observe and Verify',
    tagline: 'Nothing is assumed. Every step is observed.',
    points: [
      'Calls tools sequentially, one Android interaction at a time.',
      'Interacts with real applications through the accessibility layer.',
      'Observes the resulting screen state after each call.',
      'Verifies postconditions and tracks execution status end to end.',
    ],
    accent: 'mustard',
  },
  {
    id: 'recovery-module',
    letter: 'D',
    title: 'Recovery and Memory — Learn the Context',
    tagline: 'Failures are information, not dead ends.',
    points: [
      'Handles tool failures by observing what actually changed on screen.',
      'Replans the remaining workflow instead of replaying a fixed script.',
      'Maintains interaction context across the session.',
      'Uses approved memories to adapt language, verbosity and routines over time.',
    ],
    accent: 'coral',
  },
];

export const shortTermMemory = {
  title: 'Short-Term Memory',
  subtitle: 'The working scratchpad for the task at hand',
  items: [
    'The current task and its active plan',
    'Recent conversation history in this session',
    'Intermediate execution states and last observations',
    'Recently observed application information',
  ],
};

export const longTermMemory = {
  title: 'Long-Term Memory',
  subtitle: 'Approved preferences that persist on the device',
  items: [
    'User-approved preferences and accessibility settings',
    'Preferred language and response verbosity',
    'Recurring routines you have chosen to save',
    'Frequently used workflows you have confirmed',
  ],
};
