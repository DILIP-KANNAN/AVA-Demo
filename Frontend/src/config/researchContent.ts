export type StatusTone = 'implemented' | 'proposed';

export type ResearchItem = {
  title: string;
  detail: string;
  status: StatusTone;
};

export const researchItems: ResearchItem[] = [
  {
    title: 'Fully on-device AI inference',
    detail:
      'All language understanding and planning runs on the phone’s own compute. No prompt ever leaves the device.',
    status: 'implemented',
  },
  {
    title: 'Quantized language models for mobile',
    detail:
      'A 4-bit quantized small language model keeps the reasoning engine inside a mobile memory and thermal budget.',
    status: 'implemented',
  },
  {
    title: 'Efficient inference and KV caching',
    detail:
      'Key-value caching plus short, structured prompts keep response latency low enough for voice interaction.',
    status: 'implemented',
  },
  {
    title: 'Context management and persistent memory',
    detail:
      'Session context is trimmed deterministically; approved preferences persist in an on-device store.',
    status: 'implemented',
  },
  {
    title: 'Linguistic Decision Module (Tamil / Tanglish)',
    detail:
      'A rule-plus-model hybrid routes code-mixed expressions to the right intent template and response voice.',
    status: 'implemented',
  },
  {
    title: 'Capability-based Android execution',
    detail:
      'Actions are expressed as capabilities (launch, type, read) bound to registered tools at runtime.',
    status: 'implemented',
  },
  {
    title: 'Permission-aware tool selection',
    detail:
      'The planner may only select tools whose Android permissions the user has explicitly granted.',
    status: 'implemented',
  },
  {
    title: 'Observation-driven execution and recovery',
    detail:
      'Every tool call is followed by a screen observation and postcondition check; failures trigger replanning.',
    status: 'implemented',
  },
  {
    title: 'Cross-app workflow chaining',
    detail:
      'Proposed: multi-app routines that span several applications with rollback between stages.',
    status: 'proposed',
  },
  {
    title: 'On-device speech adaptation',
    detail:
      'Proposed: personalising recognition for accented and code-mixed speech entirely on device.',
    status: 'proposed',
  },
];

export const architectureFlow = [
  { label: 'Audio / Text Input', icon: 'mic' },
  { label: 'Linguistic Processing', icon: 'languages' },
  { label: 'Context & Memory', icon: 'brain' },
  { label: 'Local Reasoning Engine', icon: 'cpu' },
  { label: 'Task Planner', icon: 'list' },
  { label: 'Capability Registry', icon: 'plug' },
  { label: 'Android Execution', icon: 'smartphone' },
  { label: 'Verification & Recovery', icon: 'shield' },
  { label: 'Spoken Response', icon: 'volume' },
] as const;
