export type ShowcaseItem = {
  id: string;
  title: string;
  description: string;
  link: string;
  linkLabel: string;
  accent: 'teal' | 'tangerine' | 'mustard' | 'coral' | 'navy';
};

export const showcaseItems: ShowcaseItem[] = [
  {
    id: 'paper',
    title: 'Research Paper & Literature Review',
    description:
      'HOTMOBILE research reference covering the agentic architecture, on-device inference choices and the linguistic evaluation methodology for AVA.',
    link: '/AVA-HOTMOBILE.pdf',
    linkLabel: 'Read Research Paper (PDF)',
    accent: 'teal',
  },
  {
    id: 'architecture',
    title: 'Project Architecture',
    description:
      'Interactive walkthrough of the AVA layered system architecture — 5 layers from voice input to feedback loop, with reasoning engine, capability registry and execution monitor.',
    link: '#architecture',
    linkLabel: 'View architecture',
    accent: 'tangerine',
  },
  {
    id: 'implementation',
    title: 'Technical Implementation',
    description:
      'Implementation notes: quantized model serving, accessibility-based execution layer and memory stores. Placeholder summary — replace in the content config.',
    link: '#',
    linkLabel: 'Read the notes',
    accent: 'mustard',
  },
  {
    id: 'linguistic',
    title: 'Linguistic Decision Module Evaluation',
    description:
      'Benchmark of intent accuracy across English, Tamil and Tanglish inputs, including code-mixed sentences. Placeholder summary — replace in the content config.',
    link: '#',
    linkLabel: 'See the results',
    accent: 'coral',
  },
  {
    id: 'video',
    title: 'Demonstration Video',
    description:
      'A recorded walkthrough of the Android application executing real goals on device. Placeholder summary — replace in the content config.',
    link: '#',
    linkLabel: 'Watch the demo',
    accent: 'navy',
  },
  {
    id: 'github',
    title: 'GitHub Repository',
    description:
      'Official source code repository, documentation, and architecture for the AVA AI Operating Layer.',
    link: 'https://github.com/DILIP-KANNAN/AVA-Operating-layer',
    linkLabel: 'Open GitHub',
    accent: 'teal',
  },
];

export const privacyPoints = [
  {
    title: 'Data stays on the device',
    detail: 'During local inference, your speech and screen content are processed on the phone itself.',
  },
  {
    title: 'No mandatory cloud LLM',
    detail: 'The reasoning engine works without sending prompts to a cloud language model.',
  },
  {
    title: 'Less network dependence',
    detail: 'Core tasks keep working with weak or no connectivity.',
  },
  {
    title: 'Greater control over history',
    detail: 'Interaction history is kept locally, where you can review or clear it.',
  },
  {
    title: 'Local memory and context',
    detail: 'Short-term and long-term memory live in on-device stores you control.',
  },
  {
    title: 'Reduced external exposure',
    detail: 'Less sensitive information is shared with outside services in the first place.',
  },
];

export const cloudVsAva = {
  cloud: {
    title: 'Conventional cloud assistants',
    points: [
      'Voice audio uploaded to remote servers',
      'Prompts processed by cloud language models',
      'Context fragments stored in provider accounts',
      'Features degrade without connectivity',
      'Trust placed in external infrastructure',
    ],
  },
  ava: {
    title: 'AVA — local-first architecture',
    points: [
      'Audio and text processed on the device',
      'Quantized model runs in local memory',
      'Memory stored on the phone, clearable by you',
      'Core tasks work offline',
      'Nothing to send: inference is local',
    ],
  },
  note:
    'Local processing reduces exposure of your data; no system, including AVA, can promise absolute security.',
};
