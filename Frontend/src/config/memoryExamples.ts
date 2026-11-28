export type MemoryExample = {
  situation: string;
  shortTermEffect: string;
  longTermEffect: string;
  outcome: string;
};

export const memoryExamples: MemoryExample[] = [
  {
    situation: 'You ask AVA to read your messages in the morning, most days.',
    shortTermEffect:
      'Current task: “read messages” plus the last few conversation summaries stay in session memory.',
    longTermEffect:
      'With your approval, “morning message reading” is saved as a recurring routine.',
    outcome:
      'Next time, AVA offers the routine directly and keeps the summary short because it knows you are in a hurry.',
  },
  {
    situation: 'You switch between Tamil, English and Tanglish across a single conversation.',
    shortTermEffect:
      'The detected language of each message is tracked so replies match the language you just used.',
    longTermEffect:
      'Your preferred default language and per-contact language habits are stored after you confirm them.',
    outcome:
      'AVA answers in the language you actually spoke, without you selecting it each time.',
  },
  {
    situation: 'A shopping search fails because a sign-in dialog appears.',
    shortTermEffect:
      'The failed step and observed dialog state are kept in session memory for the replanning pass.',
    longTermEffect:
      '“ShopEasy often asks to sign in” is only remembered if you approve saving that workflow.',
    outcome:
      'The retry plan checks for the dialog first, so the same goal succeeds faster next time.',
  },
  {
    situation: 'You always ask AVA to read long pages in short summaries.',
    shortTermEffect: 'Verbosity preference is applied to every response in the current session.',
    longTermEffect: 'Your “short answers” accessibility preference persists after you set it once.',
    outcome: 'Responses stay brief and screen-reader friendly without repeating the request.',
  },
];

export const memoryBounds = [
  'Memory only stores what you explicitly approve — no silent background collection.',
  'Both memory stores live on the device and can be viewed or cleared by you at any time.',
  'Memory shapes language, verbosity and routine suggestions — never permissions or decisions made for you.',
];
