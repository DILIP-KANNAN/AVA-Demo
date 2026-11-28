export type ToolEntry = {
  name: string;  category: 'linguistic' | 'memory' | 'android' | 'planner' | 'verify';
  description: string;
  permission: string;
};

export const toolRegistry: ToolEntry[] = [
  {
    name: 'LinguisticDecisionModule.parse',
    category: 'linguistic',
    description: 'Detects language (English, Tamil, Tanglish) and converts the goal into a structured intent.',
    permission: 'none',
  },
  {
    name: 'ShortTermMemory.read',
    category: 'memory',
    description: 'Reads the current task, conversation history and intermediate execution state.',
    permission: 'none',
  },
  {
    name: 'LongTermMemory.recall',
    category: 'memory',
    description: 'Recalls user-approved preferences, routines and frequently used workflows.',
    permission: 'none',
  },
  {
    name: 'CapabilityRegistry.match',
    category: 'planner',
    description: 'Maps required capabilities to tools, filtering by granted Android permissions.',
    permission: 'queries permissions',
  },
  {
    name: 'TaskPlanner.plan',
    category: 'planner',
    description: 'Generates an ordered workflow with dependencies and expected outcomes.',
    permission: 'none',
  },
  {
    name: 'TaskPlanner.revisePlan',
    category: 'planner',
    description: 'Regenerates the remaining workflow after an observed failure or state change.',
    permission: 'none',
  },
  {
    name: 'AndroidExecutor.launchApp',
    category: 'android',
    description: 'Opens an application and waits for its idle screen.',
    permission: 'QUERY_ALL_PACKAGES (scoped)',
  },
  {
    name: 'AndroidExecutor.setText',
    category: 'android',
    description: 'Types text into an identified UI field via the accessibility layer.',
    permission: 'Accessibility service',
  },
  {
    name: 'AndroidExecutor.tap',
    category: 'android',
    description: 'Taps a UI element matched from the accessibility tree.',
    permission: 'Accessibility service',
  },
  {
    name: 'FileSearchTool.query',
    category: 'android',
    description: 'Searches device storage for documents within user-granted folders.',
    permission: 'Storage (scoped)',
  },
  {
    name: 'PdfReaderTool.extract',
    category: 'android',
    description: 'Extracts text from PDF pages that the user asked about.',
    permission: 'Storage (scoped)',
  },
  {
    name: 'ScreenObserver.snapshot',
    category: 'verify',
    description: 'Captures the current screen state as structured observations.',
    permission: 'Accessibility service',
  },
  {
    name: 'Verifier.check',
    category: 'verify',
    description: 'Checks the postcondition of a step before the workflow continues.',
    permission: 'none',
  },
  {
    name: 'Speaker.say',
    category: 'linguistic',
    description: 'Speaks the final response in the currently selected language.',
    permission: 'none',
  },
];

export const toolCategories: Record<ToolEntry['category'], { label: string; color: string }> = {
  linguistic: { label: 'Linguistic', color: 'bg-teal' },
  memory: { label: 'Memory', color: 'bg-mustard' },
  android: { label: 'Android', color: 'bg-tangerine' },
  planner: { label: 'Planner', color: 'bg-coral' },
  verify: { label: 'Verify', color: 'bg-navy' },
};

export const flowPhases = [
  'User Input',
  'Intent Understanding',
  'Context Retrieval',
  'Tool Selection',
  'Workflow Planning',
  'Tool Execution',
  'Observation',
  'Verification',
  'Replanning',
  'Final Response',
] as const;

export type FlowPhase = (typeof flowPhases)[number];

/** Maps demo step names onto the public flow phases for the pipeline diagram. */
export const stepPhaseMap: Record<string, FlowPhase> = {
  'Rule Match & POS Classifier': 'Intent Understanding',
  'Native Bridge Dispatch': 'Tool Execution',
  'Voice Confirmation': 'Final Response',
  'Intent Understanding': 'Intent Understanding',
  'Context Retrieval': 'Context Retrieval',
  'Tool Selection': 'Tool Selection',
  'Workflow Planning': 'Workflow Planning',
  Replanning: 'Replanning',
  'Tool Execution': 'Tool Execution',
  'Tool Execution (retry)': 'Tool Execution',
  'Tool Execution (recovery)': 'Tool Execution',
  'Failure Observed': 'Observation',
  Observation: 'Observation',
  'Verification & Response': 'Verification',
};

export function stepPhaseOf(name: string): FlowPhase | undefined {
  return stepPhaseMap[name];
}
