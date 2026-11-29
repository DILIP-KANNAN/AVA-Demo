import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Mic,
  Languages,
  Volume2,
  GitBranch,
  Zap,
  Brain,
  ListChecks,
  Database,
  ShieldCheck,
  Code2,
  Smartphone,
  ScanEye,
  GitCommitHorizontal,
  CheckCircle2,
  RefreshCcw,
  X,
  ChevronDown,
  Sun,
  Wifi,
  AppWindow,
  Play,
  Phone,
  BatteryCharging,
  Layers,
  Activity,
  Square,
  RotateCcw,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type IconType = typeof Mic;

interface SubItem {
  name: string;
  examples?: string;
}

interface NodeDef {
  id: string;
  name: string;
  layer: 1 | 2 | 3 | 4 | 5;
  Icon: IconType;
  shortDesc: string;
  fullDesc: string;
  techDetail?: string;
  subItems?: SubItem[];
}

// ─── Flow Animation Scenarios ─────────────────────────────────────────────────

type ScenarioKey = 'fast' | 'deep' | 'recovery';

interface FlowStep {
  nodeId: string;
  edgeId?: string;
  status: string;
  durationMs: number;
}

const SCENARIOS: Record<ScenarioKey, { label: string; steps: FlowStep[] }> = {
  fast: {
    label: 'Fast Path',
    steps: [
      { nodeId: 'user-goal', status: 'Input: "Wi-Fi off pannu" (Tanglish)', durationMs: 650 },
      { edgeId: 'l1-1', nodeId: 'ldm', status: 'LDM: intent=WIFI_OFF · conf=0.96', durationMs: 750 },
      { edgeId: 'l1-l2', nodeId: 'task-router', status: 'Task Router: simple deterministic command', durationMs: 650 },
      { edgeId: 'l2-fast', nodeId: 'fast-path', status: 'Fast Path: regex WIFI_SET(false) · 11 ms', durationMs: 700 },
      { edgeId: 'l2-m1', nodeId: 'local-reasoning', status: 'Plan: [disable_wifi] + Tanglish reply', durationMs: 700 },
      { edgeId: 'l2-l3', nodeId: 'capability-registry', status: 'Registry: Connectivity → Wi-Fi matched', durationMs: 700 },
      { edgeId: 'l3-1', nodeId: 'capability-validation', status: 'Validation: permission granted · low risk', durationMs: 700 },
      { edgeId: 'l3-l4', nodeId: 'kotlin-modules', status: 'AVAWifiModule.setWifiEnabled(false)', durationMs: 650 },
      { edgeId: 'l4-1', nodeId: 'android-os', status: 'Android WifiManager state updated', durationMs: 700 },
      { edgeId: 'l4-l5', nodeId: 'state-observation', status: 'State Observer: wifiState = DISABLED', durationMs: 650 },
      { edgeId: 'l5-1', nodeId: 'verification', status: 'Verification: expected OFF == actual OFF', durationMs: 650 },
      { edgeId: 'l5-2', nodeId: 'success-diamond', status: 'Success? → YES', durationMs: 550 },
      { edgeId: 'l5-yes', nodeId: 'task-completed', status: 'Task Completed: local memory updated', durationMs: 700 },
      { edgeId: 'l2-l1', nodeId: 'voice-reply', status: 'Voice Reply: "Wi-Fi off pannitten"', durationMs: 1100 },
    ],
  },
  deep: {
    label: 'Deep Path (LLM)',
    steps: [
      { nodeId: 'user-goal', status: 'Input: "Movie mode set pannu"', durationMs: 650 },
      { edgeId: 'l1-1', nodeId: 'ldm', status: 'LDM: multi-intent goal · conf=0.84', durationMs: 750 },
      { edgeId: 'l1-l2', nodeId: 'task-router', status: 'Task Router: complex goal → Deep Path', durationMs: 650 },
      { edgeId: 'l2-deep', nodeId: 'deep-path', status: 'Deep Path (Qwen3-4B): decomposing steps', durationMs: 850 },
      { edgeId: 'l2-m2', nodeId: 'local-reasoning', status: 'Plan: [dim_brightness, enable_dnd, vol_70]', durationMs: 750 },
      { edgeId: 'l2-l3', nodeId: 'capability-registry', status: 'Registry: Device Control capabilities matched', durationMs: 700 },
      { edgeId: 'l3-1', nodeId: 'capability-validation', status: 'Validation: 3/3 actions permitted', durationMs: 700 },
      { edgeId: 'l3-l4', nodeId: 'kotlin-modules', status: 'AVASettingsModule executing 3 steps', durationMs: 700 },
      { edgeId: 'l4-1', nodeId: 'android-os', status: 'Android Display + Audio + DND updated', durationMs: 700 },
      { edgeId: 'l4-l5', nodeId: 'state-observation', status: 'State Observer: reading updated settings', durationMs: 650 },
      { edgeId: 'l5-1', nodeId: 'verification', status: 'Verification: all 3 outcomes matched', durationMs: 650 },
      { edgeId: 'l5-2', nodeId: 'success-diamond', status: 'Success? → YES', durationMs: 550 },
      { edgeId: 'l5-yes', nodeId: 'task-completed', status: 'Task Completed: memory updated', durationMs: 700 },
      { edgeId: 'l2-l1', nodeId: 'voice-reply', status: 'Voice Reply: "Movie mode ready!"', durationMs: 1100 },
    ],
  },
  recovery: {
    label: 'Recovery Loop',
    steps: [
      { nodeId: 'user-goal', status: 'Input: "Bluetooth connect pannu"', durationMs: 600 },
      { edgeId: 'l1-1', nodeId: 'ldm', status: 'LDM: intent=BT_CONNECT', durationMs: 650 },
      { edgeId: 'l1-l2', nodeId: 'task-router', status: 'Task Router: Fast Path', durationMs: 600 },
      { edgeId: 'l2-fast', nodeId: 'fast-path', status: 'Fast Path: BT_CONNECT()', durationMs: 600 },
      { edgeId: 'l2-m1', nodeId: 'local-reasoning', status: 'Plan: [connect_bt_device]', durationMs: 600 },
      { edgeId: 'l2-l3', nodeId: 'capability-registry', status: 'Registry: Connectivity → Bluetooth', durationMs: 600 },
      { edgeId: 'l3-1', nodeId: 'capability-validation', status: 'Validation: BLUETOOTH_CONNECT ok', durationMs: 600 },
      { edgeId: 'l3-l4', nodeId: 'kotlin-modules', status: 'AVABluetoothModule.connect()', durationMs: 600 },
      { edgeId: 'l4-1', nodeId: 'android-os', status: 'BluetoothAdapter: device unreachable', durationMs: 650 },
      { edgeId: 'l4-l5', nodeId: 'state-observation', status: 'State Observer: connected = false', durationMs: 650 },
      { edgeId: 'l5-1', nodeId: 'verification', status: 'Verification: mismatch detected', durationMs: 650 },
      { edgeId: 'l5-2', nodeId: 'success-diamond', status: 'Success? → NO', durationMs: 600 },
      { edgeId: 'l5-no', nodeId: 'recovery-controller', status: 'Recovery: replanning (ask / retry)', durationMs: 750 },
      { edgeId: 'l5-l2-loop', nodeId: 'local-reasoning', status: 'Revised Plan: prompt user to pair device', durationMs: 750 },
      { edgeId: 'l2-l1', nodeId: 'voice-reply', status: 'Voice Reply: "Device range-la illa, check pannunga"', durationMs: 1100 },
    ],
  },
};

function TravelingPacket({
  pathD,
  color,
  durationMs,
}: {
  pathD: string;
  color: string;
  durationMs: number;
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const [points, setPoints] = useState<{
    head: Point;
    trail1: Point;
    trail2: Point;
    progressLen: number;
    totalLen: number;
  } | null>(null);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const total = el.getTotalLength();
    if (!total) return;

    let rafId = 0;
    const start = performance.now();
    const travelMs = Math.max(380, Math.min(durationMs * 0.78, 620));

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / travelMs);
      // easeInOutCubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const curLen = eased * total;
      const t1Len = Math.max(0, curLen - 16);
      const t2Len = Math.max(0, curLen - 30);

      setPoints({
        head: el.getPointAtLength(curLen),
        trail1: el.getPointAtLength(t1Len),
        trail2: el.getPointAtLength(t2Len),
        progressLen: curLen,
        totalLen: total,
      });

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pathD, durationMs]);

  return (
    <g>
      {/* Soft glowing aura along the entire active wire */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinejoin="round"
        strokeOpacity={0.18}
      />
      {/* Base reference path for length measurement */}
      <path
        ref={pathRef}
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={2.6}
        strokeLinejoin="round"
        strokeOpacity={0.35}
      />
      {/* Progressive illuminated wire up to the packet */}
      {points && (
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${points.progressLen} ${points.totalLen}`}
          filter="url(#flow-glow)"
        />
      )}
      {points && (
        <>
          <circle
            cx={points.trail2.x}
            cy={points.trail2.y}
            r={3}
            fill={color}
            fillOpacity={0.35}
          />
          <circle
            cx={points.trail1.x}
            cy={points.trail1.y}
            r={4.2}
            fill={color}
            fillOpacity={0.65}
          />
          <g transform={`translate(${points.head.x}, ${points.head.y})`} filter="url(#flow-glow)">
            <circle r={11} fill={color} fillOpacity={0.25} />
            <circle r={6} fill={color} stroke="#ffffff" strokeWidth={2} />
          </g>
        </>
      )}
    </g>
  );
}

// ─── Node Definitions ─────────────────────────────────────────────────────────

const nodeDefs: Record<string, NodeDef> = {
  'user-goal': {
    id: 'user-goal',
    name: 'User Goal',
    layer: 1,
    Icon: Mic,
    shortDesc: 'Voice / text input — raw command in Tamil, English or Tanglish',
    fullDesc:
      'The entry point of AVA. Accepts voice or text input from the user. Supports multilingual input including Tamil, English, and code-mixed Tanglish. The raw utterance is passed directly to the Linguistic Dialect Module.',
    techDetail:
      'Implemented via Android SpeechRecognizer API for voice and TextInput for typed commands. Supports real-time streaming to the LDM.',
  },
  ldm: {
    id: 'ldm',
    name: 'Linguistic Dialect Module (LDM)',
    layer: 1,
    Icon: Languages,
    shortDesc: 'Understands code-mixed speech and text; extracts intent, entities and confidence',
    fullDesc:
      'The LDM is the linguistic intelligence core. It handles code-mixed input (e.g. "Wi-Fi off pannu da"), identifies the dominant language, extracts intent and entities, and assigns a confidence score. Output is an English-translated goal passed to the Cognitive Layer.',
    techDetail:
      'Lightweight NLP pipeline: tokenisation → language ID → intent classification. Custom rule set for Tamil/Tanglish code-mix patterns. Output: { intent, entities, confidence, normalizedGoal, detectedLang }.',
  },
  'voice-reply': {
    id: 'voice-reply',
    name: 'Voice Reply · Dialect Adaptation',
    layer: 1,
    Icon: Volume2,
    shortDesc: 'Replies on the task status in the same dialect as the user',
    fullDesc:
      'Closes the interaction loop by speaking the response back to the user in the same language/dialect they used. If the user spoke Tamil or Tanglish, AVA responds in the matching dialect.',
    techDetail:
      'Android TextToSpeech API with locale selection (ta-IN, en-IN). Response text generated by Cognitive Layer and tagged with detectedLang for TTS locale selection.',
  },
  'task-router': {
    id: 'task-router',
    name: 'Task Router',
    layer: 2,
    Icon: GitBranch,
    shortDesc: 'Picks fast or deep path based on complexity and ambiguity',
    fullDesc:
      'Analyses the translated goal from the LDM and decides whether the task is deterministic (pattern matching) or requires reasoning (local LLM). It is the routing brain of the Cognitive Layer.',
    techDetail:
      'If intent confidence > 0.90 AND matched in fast-path registry → Fast Path. Else → Deep Path. Latency target: < 5 ms.',
  },
  'fast-path': {
    id: 'fast-path',
    name: 'Fast Path (Deterministic)',
    layer: 2,
    Icon: Zap,
    shortDesc: 'Instant rule-based execution of simple commands',
    fullDesc:
      'Bypasses the LLM entirely for deterministic commands. Uses a registry of regex patterns mapped to direct action tokens. Commands like "Set volume to 60%" or "Turn off Wi-Fi" resolve in under 15 ms without neural inference.',
    techDetail:
      'patterns.ts: list of { pattern: RegExp, action: ActionToken, extract: (match) ⇒ Args }. Zero network calls, zero model inference.',
  },
  'deep-path': {
    id: 'deep-path',
    name: 'Deep Path (Local LLM)',
    layer: 2,
    Icon: Brain,
    shortDesc: 'Local connected LLM reasons over complex requests',
    fullDesc:
      'For ambiguous or multi-step goals, invokes the on-device Qwen3-4B model running via llama.cpp on the device SoC. The model reasons through the goal, decomposes it into executable steps, and produces a structured JSON plan.',
    techDetail:
      'Qwen3-4B-Instruct (Q4_K_M). Runtime: llama.cpp JNI bridge. Context: 4,096 tokens. Output: { steps: ActionStep[], rationale, confidence }.',
  },
  'local-reasoning': {
    id: 'local-reasoning',
    name: 'Local Reasoning & Reply',
    layer: 2,
    Icon: ListChecks,
    shortDesc: 'Goal is converted to ordered steps and a sensible reply is generated',
    fullDesc:
      'Takes output from either Fast Path or Deep Path and converts it into an ordered executable plan for Layer 3, while also generating the natural-language reply sent back up to Voice Reply in Layer 1.',
    techDetail:
      'Fast Path wraps action token into single-step ActionPlan. Deep Path validates and orders LLM output. Generates dialect-tagged reply string.',
  },
  'capability-registry': {
    id: 'capability-registry',
    name: 'Capability Registry',
    layer: 3,
    Icon: Database,
    shortDesc: 'Registered capabilities (examples)',
    fullDesc:
      'Declarative registry of all actions AVA is authorised and able to perform. Each capability entry specifies the required Android permission, native bridge method, and risk level.',
    techDetail:
      'JSON manifest loaded at runtime: { id, category, action, permission, bridgeMethod, riskLevel: low|medium|high }.',
    subItems: [
      { name: 'Device Control', examples: 'Volume, Brightness, DND' },
      { name: 'Connectivity', examples: 'Wi-Fi, Bluetooth, Mobile Data' },
      { name: 'Applications', examples: 'Launch, Close, Settings' },
      { name: 'Media', examples: 'Play, Pause, Next' },
      { name: 'Communication', examples: 'Call, Message' },
      { name: 'System Operations', examples: 'Battery saver, Airplane mode' },
    ],
  },
  'capability-validation': {
    id: 'capability-validation',
    name: 'Capability Validation',
    layer: 3,
    Icon: ShieldCheck,
    shortDesc: 'Checks the plan against registered capabilities, permissions and risk',
    fullDesc:
      'Before any action executes, the validator cross-checks every step against the Capability Registry. It verifies capability existence, Android permission status, and risk policy.',
    techDetail:
      'Result: { valid: boolean, reason?, requiresConfirmation? }. High-risk actions require explicit user confirmation even if permission is granted.',
  },
  'kotlin-modules': {
    id: 'kotlin-modules',
    name: 'Kotlin Native Modules',
    layer: 4,
    Icon: Code2,
    shortDesc: 'Execute validated actions through Android APIs and system services',
    fullDesc:
      'Each validated action is dispatched to the corresponding Kotlin module (AVASettingsModule.kt, AVAMediaModule.kt, etc.) which interfaces directly with Android system APIs.',
    techDetail:
      'Modules: AVASettingsModule (AudioManager, DisplayManager), AVAWifiModule, AVABluetoothModule, AVAMediaModule, AVAAppModule. All implement AVABridge.',
  },
  'android-os': {
    id: 'android-os',
    name: 'Android Operating System',
    layer: 4,
    Icon: Smartphone,
    shortDesc: 'Apps, System Services, and Device State',
    fullDesc:
      "AVA's Kotlin modules call Android system APIs that control apps, system services, and hardware device state. This is the only layer that directly modifies device behaviour.",
    techDetail:
      'Targets Android 10+ (API 29+). Uses Accessibility Service for app interaction and direct Android system service bindings for audio, connectivity, and display.',
    subItems: [
      { name: 'Apps', examples: 'PackageManager, Intent dispatch' },
      { name: 'System Services', examples: 'AudioManager, WifiManager, BluetoothAdapter' },
      { name: 'Device State', examples: 'BatteryManager, DisplayManager' },
    ],
  },
  'state-observation': {
    id: 'state-observation',
    name: 'State Observation',
    layer: 5,
    Icon: ScanEye,
    shortDesc: 'Reads device state and API responses',
    fullDesc:
      'After the Platform Layer executes an action, the State Observer reads back actual device state and API responses to verify the action took effect.',
    techDetail:
      'Android ContentObserver + BroadcastReceiver. Polling: 200 ms with 2 s timeout. Captures: { previousState, currentState, apiResponse, timestamp }.',
  },
  verification: {
    id: 'verification',
    name: 'Verification',
    layer: 5,
    Icon: GitCommitHorizontal,
    shortDesc: 'Compares expected vs actual outcomes',
    fullDesc:
      'Compares the expected state from the action plan against the observed actual state. Match routes to Task Completed; mismatch routes to Recovery Controller.',
    techDetail:
      'Tolerance: ±5% for numeric values (volume, brightness). Binary match for toggle states. Result: { success: boolean, delta?: object }.',
  },
  'task-completed': {
    id: 'task-completed',
    name: 'Task Completed',
    layer: 5,
    Icon: CheckCircle2,
    shortDesc: 'Updates memory and ends',
    fullDesc:
      "Task is marked complete. Interaction record is written to AVA's local SQLite memory store and execution context is cleared.",
    techDetail:
      'SQLite memory store: { taskId, goal, steps, outcome, timestamp }. Triggers Voice Reply callback with pre-generated response.',
  },
  'recovery-controller': {
    id: 'recovery-controller',
    name: 'Recovery Controller',
    layer: 5,
    Icon: RefreshCcw,
    shortDesc: 'Retries, clarifies, replans, rolls back or stops safely',
    fullDesc:
      'When verification fails, analyses the failure and selects a recovery strategy: retry, replan with modified approach (looping back to Layer 2), ask user for clarification, roll back partial changes, or stop safely.',
    techDetail:
      'Strategies: RETRY (up to 2×), REPLAN (sent to Layer 2 Local Reasoning & Reply with failure context), CLARIFY, ROLLBACK, ABORT.',
  },
};

// ─── Connector Types & SVG Overlay ────────────────────────────────────────────

interface Point {
  x: number;
  y: number;
}

interface ConnectorPath {
  id: string;
  d: string;
  endX: number;
  endY: number;
  angle: number;
  label?: string;
  labelPos?: Point;
  color: string;
  dashed?: boolean;
}

function makeOrthogonalPath(pts: Point[]): string {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

function useDiagramConnectors(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [paths, setPaths] = useState<ConnectorPath[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const compute = useCallback(() => {
    const root = containerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    if (rootRect.width < 900) {
      setPaths([]);
      return;
    }

    setSize({ w: rootRect.width, h: rootRect.height });

    const getBox = (id: string) => {
      const el = root.querySelector(`[data-node="${id}"]`) as HTMLElement | null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        left: r.left - rootRect.left,
        right: r.right - rootRect.left,
        top: r.top - rootRect.top,
        bottom: r.bottom - rootRect.top,
        cx: r.left - rootRect.left + r.width / 2,
        cy: r.top - rootRect.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    };

    const next: ConnectorPath[] = [];

    const addLine = (
      id: string,
      pts: Point[],
      color: string,
      label?: string,
      labelPos?: Point,
      dashed?: boolean
    ) => {
      if (pts.length < 2) return;
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const angle = (Math.atan2(last.y - prev.y, last.x - prev.x) * 180) / Math.PI;
      next.push({
        id,
        d: makeOrthogonalPath(pts),
        endX: last.x,
        endY: last.y,
        angle,
        label,
        labelPos,
        color,
        dashed,
      });
    };

    const userGoal = getBox('user-goal');
    const ldm = getBox('ldm');
    const voiceReply = getBox('voice-reply');
    const taskRouter = getBox('task-router');
    const fastPath = getBox('fast-path');
    const deepPath = getBox('deep-path');
    const localReasoning = getBox('local-reasoning');
    const capRegistry = getBox('capability-registry');
    const capValidation = getBox('capability-validation');
    const kotlinModules = getBox('kotlin-modules');
    const androidOs = getBox('android-os');
    const stateObs = getBox('state-observation');
    const verification = getBox('verification');
    const diamond = getBox('success-diamond');
    const taskCompleted = getBox('task-completed');
    const recovery = getBox('recovery-controller');

    const c = '#475569';

    // L1 horizontal
    if (userGoal && ldm) {
      addLine('l1-1', [{ x: userGoal.right, y: userGoal.cy }, { x: ldm.left - 3, y: ldm.cy }], c);
    }
    if (ldm && voiceReply) {
      addLine('l1-2', [{ x: ldm.right, y: ldm.cy }, { x: voiceReply.left - 3, y: voiceReply.cy }], c);
    }

    // L1 -> L2: LDM bottom -> Task Router top
    if (ldm && taskRouter) {
      const startX = ldm.left + ldm.w * 0.25;
      const midY = (ldm.bottom + taskRouter.top) / 2;
      addLine(
        'l1-l2',
        [
          { x: startX, y: ldm.bottom },
          { x: startX, y: midY },
          { x: taskRouter.cx, y: midY },
          { x: taskRouter.cx, y: taskRouter.top - 3 },
        ],
        c,
        'English translated goal / query',
        { x: (startX + taskRouter.cx) / 2 - 20, y: midY }
      );
    }

    // L2 -> L1: Local Reasoning top -> Voice Reply bottom
    if (localReasoning && voiceReply) {
      const x = localReasoning.cx + 20;
      const midY = (voiceReply.bottom + localReasoning.top) / 2;
      addLine(
        'l2-l1',
        [
          { x, y: localReasoning.top },
          { x, y: midY },
          { x: voiceReply.cx, y: midY },
          { x: voiceReply.cx, y: voiceReply.bottom + 3 },
        ],
        c,
        'Reply to the user',
        { x: x - 62, y: midY }
      );
    }

    // L2 internal fork/merge
    if (taskRouter && fastPath && deepPath) {
      const splitX = (taskRouter.right + fastPath.left) / 2;
      addLine(
        'l2-fast',
        [
          { x: taskRouter.right, y: taskRouter.cy },
          { x: splitX, y: taskRouter.cy },
          { x: splitX, y: fastPath.cy },
          { x: fastPath.left - 3, y: fastPath.cy },
        ],
        c
      );
      addLine(
        'l2-deep',
        [
          { x: taskRouter.right, y: taskRouter.cy },
          { x: splitX, y: taskRouter.cy },
          { x: splitX, y: deepPath.cy },
          { x: deepPath.left - 3, y: deepPath.cy },
        ],
        c
      );
    }
    if (fastPath && deepPath && localReasoning) {
      const mergeX = (fastPath.right + localReasoning.left) / 2;
      addLine(
        'l2-m1',
        [
          { x: fastPath.right, y: fastPath.cy },
          { x: mergeX, y: fastPath.cy },
          { x: mergeX, y: localReasoning.cy },
          { x: localReasoning.left - 3, y: localReasoning.cy },
        ],
        c
      );
      addLine(
        'l2-m2',
        [
          { x: deepPath.right, y: deepPath.cy },
          { x: mergeX, y: deepPath.cy },
          { x: mergeX, y: localReasoning.cy },
          { x: localReasoning.left - 3, y: localReasoning.cy },
        ],
        c
      );
    }

    // L2 -> L3: Local Reasoning bottom -> Capability Registry top
    if (localReasoning && capRegistry) {
      const startX = localReasoning.cx - 10;
      const endX = capRegistry.cx - 40;
      const midY = (localReasoning.bottom + capRegistry.top) / 2;
      addLine(
        'l2-l3',
        [
          { x: startX, y: localReasoning.bottom },
          { x: startX, y: midY },
          { x: endX, y: midY },
          { x: endX, y: capRegistry.top - 3 },
        ],
        c,
        'Executable plan',
        { x: startX + 45, y: midY }
      );
    }

    // L3 horizontal
    if (capRegistry && capValidation) {
      addLine(
        'l3-1',
        [
          { x: capRegistry.right, y: capValidation.cy },
          { x: capValidation.left - 3, y: capValidation.cy },
        ],
        c
      );
    }

    // L3 -> L4: Capability Validation bottom -> Kotlin Modules top
    if (capValidation && kotlinModules) {
      const startX = capValidation.cx;
      const endX = kotlinModules.cx - 20;
      const midY = (capValidation.bottom + kotlinModules.top) / 2;
      addLine(
        'l3-l4',
        [
          { x: startX, y: capValidation.bottom },
          { x: startX, y: midY },
          { x: endX, y: midY },
          { x: endX, y: kotlinModules.top - 3 },
        ],
        c,
        'Validated action',
        { x: startX + 52, y: midY }
      );
    }

    // L4 horizontal
    if (kotlinModules && androidOs) {
      addLine(
        'l4-1',
        [
          { x: kotlinModules.right, y: kotlinModules.cy },
          { x: androidOs.left - 3, y: kotlinModules.cy },
        ],
        c
      );
    }

    // L4 -> L5: Android OS bottom -> State Observation top
    if (androidOs && stateObs) {
      const startX = androidOs.cx - 20;
      const endX = stateObs.cx;
      const midY = (androidOs.bottom + stateObs.top) / 2;
      addLine(
        'l4-l5',
        [
          { x: startX, y: androidOs.bottom },
          { x: startX, y: midY },
          { x: endX, y: midY },
          { x: endX, y: stateObs.top - 3 },
        ],
        c,
        'Execution result',
        { x: endX + 54, y: midY }
      );
    }

    // L5 horizontal
    if (stateObs && verification) {
      addLine('l5-1', [{ x: stateObs.right, y: stateObs.cy }, { x: verification.left - 3, y: verification.cy }], c);
    }
    if (verification && diamond) {
      addLine('l5-2', [{ x: verification.right, y: verification.cy }, { x: diamond.left - 3, y: diamond.cy }], c);
    }
    if (diamond && taskCompleted) {
      addLine(
        'l5-yes',
        [
          { x: diamond.right, y: diamond.cy },
          { x: taskCompleted.left - 3, y: diamond.cy },
        ],
        '#15803d',
        'Yes',
        { x: (diamond.right + taskCompleted.left) / 2, y: diamond.cy - 10 }
      );
    }
    if (diamond && recovery) {
      addLine(
        'l5-no',
        [
          { x: diamond.cx, y: diamond.bottom },
          { x: diamond.cx, y: recovery.cy },
          { x: recovery.left - 3, y: recovery.cy },
        ],
        '#dc2626',
        'No',
        { x: diamond.cx + 14, y: (diamond.bottom + recovery.cy) / 2 }
      );
    }

    // L5 Recovery -> L2 Local Reasoning right-side return loop
    if (recovery && localReasoning) {
      const gutterX = rootRect.width - 14;
      addLine(
        'l5-l2-loop',
        [
          { x: recovery.right, y: recovery.cy },
          { x: gutterX, y: recovery.cy },
          { x: gutterX, y: localReasoning.cy },
          { x: localReasoning.right + 3, y: localReasoning.cy },
        ],
        '#475569',
        'Revised plan / next step',
        { x: gutterX - 72, y: recovery.cy - 10 }
      );
    }

    setPaths(next);
  }, [containerRef]);

  useLayoutEffect(() => {
    compute();
  }, [compute]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => compute());
    ro.observe(root);
    window.addEventListener('resize', compute);
    const t = setTimeout(compute, 120);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
      clearTimeout(t);
    };
  }, [compute, containerRef]);

  return { paths, size };
}

// ─── Detail Modal / Drawer ────────────────────────────────────────────────────

function DetailPanel({ nodeId, onClose }: { nodeId: string; onClose: () => void }) {
  const node = nodeDefs[nodeId];
  const [techOpen, setTechOpen] = useState(false);

  if (!node) return null;
  const { Icon } = node;

  const layerColors: Record<number, string> = {
    1: 'bg-[#e0486c]',
    2: 'bg-[#f57c1f]',
    3: 'bg-[#c69214]',
    4: 'bg-[#1e8e5a]',
    5: 'bg-[#2b78c5]',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-navy/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl border-[3px] border-navy bg-cream-50 p-5 shadow-chunk-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-navy text-white ${layerColors[node.layer]}`}>
              <Icon size={20} />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                Layer {node.layer}
              </span>
              <h3 className="font-display text-sm uppercase leading-snug text-ink">{node.name}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border-2 border-navy p-1 text-ink hover:bg-navy hover:text-cream-100"
            aria-label="Close detail panel"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-ink-soft">{node.fullDesc}</p>

        {node.subItems && node.subItems.length > 0 && (
          <div className="rounded-xl border-2 border-navy/25 bg-white p-3">
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted">
              Components
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {node.subItems.map((item) => (
                <div key={item.name} className="rounded-lg border border-navy/15 bg-cream-50 p-2">
                  <p className="text-xs font-bold text-ink">{item.name}</p>
                  {item.examples && (
                    <p className="mt-0.5 text-[10px] leading-snug text-ink-muted">{item.examples}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {node.techDetail && (
          <div className="rounded-xl border-2 border-navy/25 bg-white">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 p-3 text-left"
              onClick={() => setTechOpen((v) => !v)}
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-dark">
                Technical Implementation Detail
              </span>
              <ChevronDown
                size={14}
                className={`text-ink-muted transition-transform ${techOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {techOpen && (
              <div className="border-t border-navy/15 p-3">
                <p className="font-mono text-[11px] leading-relaxed text-ink-soft">{node.techDetail}</p>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-auto rounded-xl border-[3px] border-navy bg-navy px-4 py-2 font-display text-xs uppercase tracking-wide text-cream-100 shadow-chunk-sm hover:bg-navy-deep"
        >
          Close
        </button>
      </aside>
    </div>
  );
}

// ─── Reusable Diagram Building Blocks ─────────────────────────────────────────

function LayerBadge({
  num,
  title,
  subtitle,
  Icon,
  bgClass,
}: {
  num: number;
  title: string;
  subtitle: string;
  Icon: IconType;
  bgClass: string;
}) {
  return (
    <div
      className={`flex w-full shrink-0 flex-col justify-between rounded-xl p-2.5 text-white shadow-sm lg:w-[152px] ${bgClass}`}
    >
      <div className="flex items-center justify-between">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-xs font-extrabold">
          {num}
        </span>
        <Icon size={16} className="opacity-90" />
      </div>
      <div className="mt-1">
        <p className="text-[12px] font-bold leading-tight">{title}</p>
        <p className="mt-0.5 text-[9.5px] leading-tight text-white/85">{subtitle}</p>
      </div>
    </div>
  );
}

function NodeCard({
  id,
  iconBg,
  borderClass,
  selected,
  onSelect,
  activeFlow = false,
  visitedFlow = false,
  compact = false,
  className = '',
}: {
  id: string;
  iconBg: string;
  borderClass: string;
  selected: boolean;
  onSelect: (id: string) => void;
  activeFlow?: boolean;
  visitedFlow?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const node = nodeDefs[id];
  if (!node) return null;
  const { Icon } = node;

  return (
    <button
      type="button"
      data-node={id}
      onClick={() => onSelect(selected ? '' : id)}
      className={`group relative flex items-center gap-2.5 rounded-xl border bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${borderClass} ${
        activeFlow
          ? 'z-30 scale-[1.03] ring-2 ring-[#f57c1f] ring-offset-2 shadow-lg'
          : visitedFlow
            ? 'ring-1 ring-[#1e8e5a]/50 bg-[#f0fdf4]/40'
            : selected
              ? 'ring-2 ring-navy ring-offset-1'
              : ''
      } ${compact ? 'px-2.5 py-1.5' : 'px-3 py-2'} ${className}`}
    >
      {activeFlow && (
        <span className="absolute -right-1 -top-1 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f57c1f] opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-[#f57c1f]" />
        </span>
      )}
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg text-white ${iconBg} ${
          compact ? 'h-7 w-7' : 'h-8 w-8'
        }`}
      >
        <Icon size={compact ? 14 : 16} />
      </div>
      <div className="min-w-0">
        <p className="text-[11.5px] font-bold leading-tight text-slate-800">{node.name}</p>
        <p className="mt-0.5 text-[9.5px] leading-snug text-slate-500">{node.shortDesc}</p>
      </div>
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ArchitecturePage() {
  const [selected, setSelected] = useState('');
  const [scenario, setScenario] = useState<ScenarioKey>('fast');
  const [isPlaying, setIsPlaying] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const diagramRef = useRef<HTMLDivElement | null>(null);
  const { paths, size } = useDiagramConnectors(diagramRef);

  const steps = SCENARIOS[scenario].steps;
  const currentStep = stepIndex >= 0 && stepIndex < steps.length ? steps[stepIndex] : null;
  const activeNodeId = currentStep?.nodeId ?? '';
  const activeEdgeId = currentStep?.edgeId ?? '';
  const visitedNodes = new Set(
    stepIndex >= 0 ? steps.slice(0, stepIndex + 1).map((s) => s.nodeId) : []
  );
  const visitedEdges = new Set(
    stepIndex >= 0
      ? steps
          .slice(0, stepIndex + 1)
          .map((s) => s.edgeId)
          .filter((id): id is string => Boolean(id))
      : []
  );

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex < 0) {
      setStepIndex(0);
      return;
    }
    if (stepIndex >= steps.length - 1) {
      const doneTimer = setTimeout(() => setIsPlaying(false), steps[stepIndex].durationMs);
      return () => clearTimeout(doneTimer);
    }
    const timer = setTimeout(() => {
      setStepIndex((i) => i + 1);
    }, steps[stepIndex].durationMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps]);

  const handleStartFlow = () => {
    setSelected('');
    setStepIndex(0);
    setIsPlaying(true);
  };

  const handleStopFlow = () => {
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleScenarioChange = (next: ScenarioKey) => {
    setScenario(next);
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleBack = () => {
    window.location.hash = '';
    setTimeout(() => {
      const el = document.getElementById('showcase');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900 lg:h-screen lg:overflow-hidden">
      {/* ── Top Bar ── */}
      <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: Back & Title */}
          <div className="flex items-center justify-between gap-3 lg:justify-start">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-navy bg-cream-50 px-2.5 py-1 font-display text-[11px] uppercase tracking-wide text-ink shadow-chunk-sm transition-transform hover:-translate-y-0.5 hover:bg-mustard-100"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <h1 className="text-sm font-extrabold tracking-tight text-slate-800 sm:text-base">
                AVA — Layered System Architecture
              </h1>
            </div>
          </div>

          {/* Center: Scenario Selector + Glowing Start Flow Button */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(Object.keys(SCENARIOS) as ScenarioKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleScenarioChange(key)}
                  className={`rounded-md px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                    scenario === key
                      ? 'bg-navy text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {SCENARIOS[key].label}
                </button>
              ))}
            </div>

            {isPlaying ? (
              <button
                type="button"
                onClick={handleStopFlow}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-navy bg-[#dc2626] px-4 py-1.5 font-display text-xs uppercase tracking-wide text-white shadow-[0_0_16px_rgba(220,38,38,0.45)] transition-transform hover:-translate-y-0.5"
              >
                <Square size={12} fill="currentColor" /> Stop Flow
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartFlow}
                className="relative inline-flex items-center gap-2 rounded-xl border-2 border-navy bg-[#1e8e5a] px-4 py-1.5 font-display text-xs uppercase tracking-wide text-white shadow-[0_0_20px_rgba(30,142,90,0.6)] ring-2 ring-[#1e8e5a]/35 transition-all hover:-translate-y-0.5 hover:shadow-[0_0_26px_rgba(30,142,90,0.8)]"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-80" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
                </span>
                {stepIndex >= 0 ? <RotateCcw size={13} /> : <Play size={13} fill="currentColor" />}
                {stepIndex >= 0 ? 'Replay Flow' : 'Start Flow'}
              </button>
            )}
          </div>

          {/* Right: Live Step Status or Inspect Hint */}
          <div className="flex items-center justify-center lg:justify-end">
            {currentStep ? (
              <div className="flex items-center gap-1.5 rounded-full border border-[#f57c1f]/45 bg-[#fff7ed] px-3 py-1 text-[10.5px] font-semibold text-[#c2410c] shadow-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#f57c1f]" />
                <span className="truncate max-w-[340px]">
                  Step {stepIndex + 1}/{steps.length}: {currentStep.status}
                </span>
              </div>
            ) : (
              <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[10px] text-slate-500 lg:inline-block">
                Click any block to inspect
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── Full-Viewport 5-Layer Architecture Canvas ── */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-3 py-2.5 lg:min-h-0 lg:px-5 lg:py-2">
        <div
          ref={diagramRef}
          className="relative flex flex-1 flex-col justify-between gap-2.5 lg:min-h-0 lg:gap-2 lg:pr-7"
        >
          {/* SVG Orthogonal Arrows Overlay (Desktop) */}
          {size.w > 0 && (
            <svg
              className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
              width={size.w}
              height={size.h}
              viewBox={`0 0 ${size.w} ${size.h}`}
            >
              <defs>
                <filter id="flow-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {paths.map((p) => {
                const isActive = p.id === activeEdgeId;
                const isVisited = visitedEdges.has(p.id);
                const strokeColor = isActive
                  ? '#f57c1f'
                  : isVisited
                    ? '#1e8e5a'
                    : p.color;
                return (
                  <g key={p.id}>
                    <path
                      d={p.d}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isActive ? 2.6 : isVisited ? 2.1 : 1.6}
                      strokeOpacity={stepIndex >= 0 && !isActive && !isVisited ? 0.35 : 1}
                      strokeDasharray={p.dashed ? '4 3' : undefined}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="-6,-3.5 0,0 -6,3.5"
                      fill={strokeColor}
                      fillOpacity={stepIndex >= 0 && !isActive && !isVisited ? 0.35 : 1}
                      transform={`translate(${p.endX}, ${p.endY}) rotate(${p.angle})`}
                    />
                    {isActive && currentStep && (
                      <TravelingPacket
                        key={`${p.id}-${stepIndex}`}
                        pathD={p.d}
                        color={p.id === 'l5-no' ? '#dc2626' : '#f57c1f'}
                        durationMs={currentStep.durationMs}
                      />
                    )}
                    {p.label && p.labelPos && (
                      <g transform={`translate(${p.labelPos.x}, ${p.labelPos.y})`}>
                        <rect
                          x={-p.label.length * 2.85 - 5}
                          y={-8}
                          width={p.label.length * 5.7 + 10}
                          height={15}
                          rx={3}
                          fill="#ffffff"
                          fillOpacity={0.94}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isActive ? '#c2410c' : p.color === '#475569' ? '#334155' : p.color}
                          fontSize="9.5"
                          fontWeight={isActive ? '700' : '600'}
                          fontFamily="ui-sans-serif, system-ui, sans-serif"
                        >
                          {p.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* ── LAYER 1: Input / Linguistic Layer ── */}
          <section className="relative z-10 flex flex-col gap-2.5 rounded-xl border border-[#e0486c]/30 bg-[#fdf2f5] p-2 shadow-sm lg:flex-1 lg:flex-row lg:items-stretch">
            <LayerBadge
              num={1}
              title="Input / Linguistic Layer"
              subtitle="Understands and replies to the user"
              Icon={Mic}
              bgClass="bg-[#e0486c]"
            />
            <div className="grid flex-1 grid-cols-1 items-center gap-3 md:grid-cols-3 lg:gap-8 lg:px-3">
              <NodeCard
                id="user-goal"
                iconBg="bg-[#e0486c]"
                borderClass="border-[#e0486c]/50"
                selected={selected === 'user-goal'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'user-goal'}
                visitedFlow={visitedNodes.has('user-goal')}
              />
              <NodeCard
                id="ldm"
                iconBg="bg-[#e0486c]"
                borderClass="border-[#e0486c]/50"
                selected={selected === 'ldm'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'ldm'}
                visitedFlow={visitedNodes.has('ldm')}
              />
              <NodeCard
                id="voice-reply"
                iconBg="bg-[#e0486c]"
                borderClass="border-[#e0486c]/50"
                selected={selected === 'voice-reply'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'voice-reply'}
                visitedFlow={visitedNodes.has('voice-reply')}
              />
            </div>
          </section>

          {/* ── LAYER 2: Cognitive Layer ── */}
          <section className="relative z-10 flex flex-col gap-2.5 rounded-xl border border-[#f57c1f]/35 bg-[#fff7ed] p-2 shadow-sm lg:flex-[1.25] lg:flex-row lg:items-stretch">
            <LayerBadge
              num={2}
              title="Cognitive Layer"
              subtitle="Decides how to achieve the goal"
              Icon={Brain}
              bgClass="bg-[#f57c1f]"
            />
            <div className="grid flex-1 grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1.15fr_1fr] lg:gap-8 lg:px-3">
              <NodeCard
                id="task-router"
                iconBg="bg-[#f57c1f]"
                borderClass="border-[#f57c1f]/50"
                selected={selected === 'task-router'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'task-router'}
                visitedFlow={visitedNodes.has('task-router')}
              />
              <div className="flex flex-col gap-1.5">
                <NodeCard
                  id="fast-path"
                  iconBg="bg-[#f57c1f]"
                  borderClass="border-[#f57c1f]/50"
                  selected={selected === 'fast-path'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'fast-path'}
                  visitedFlow={visitedNodes.has('fast-path')}
                  compact
                />
                <NodeCard
                  id="deep-path"
                  iconBg="bg-[#f57c1f]"
                  borderClass="border-[#f57c1f]/50"
                  selected={selected === 'deep-path'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'deep-path'}
                  visitedFlow={visitedNodes.has('deep-path')}
                  compact
                />
              </div>
              <NodeCard
                id="local-reasoning"
                iconBg="bg-[#f57c1f]"
                borderClass="border-[#f57c1f]/50"
                selected={selected === 'local-reasoning'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'local-reasoning'}
                visitedFlow={visitedNodes.has('local-reasoning')}
              />
            </div>
          </section>

          {/* ── LAYER 3: Execution Boundary ── */}
          <section className="relative z-10 flex flex-col gap-2.5 rounded-xl border border-[#c69214]/35 bg-[#fefce8] p-2 shadow-sm lg:flex-[1.25] lg:flex-row lg:items-stretch">
            <LayerBadge
              num={3}
              title="Execution Boundary"
              subtitle="Ensures safe and valid execution"
              Icon={ShieldCheck}
              bgClass="bg-[#c69214]"
            />
            <div className="grid flex-1 grid-cols-1 items-center gap-3 md:grid-cols-[1.55fr_1fr] lg:gap-8 lg:px-3">
              {/* Capability Registry container with 6 sub-cards */}
              <button
                type="button"
                data-node="capability-registry"
                onClick={() =>
                  setSelected(selected === 'capability-registry' ? '' : 'capability-registry')
                }
                className={`relative flex flex-col gap-1.5 rounded-xl border border-[#c69214]/60 bg-white px-3 py-2 text-left shadow-sm transition-all duration-200 hover:shadow-md ${
                  activeNodeId === 'capability-registry'
                    ? 'z-30 scale-[1.02] ring-2 ring-[#f57c1f] ring-offset-2 shadow-lg'
                    : visitedNodes.has('capability-registry')
                      ? 'ring-1 ring-[#1e8e5a]/50'
                      : selected === 'capability-registry'
                        ? 'ring-2 ring-navy ring-offset-1'
                        : ''
                }`}
              >
                {activeNodeId === 'capability-registry' && (
                  <span className="absolute -right-1 -top-1 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f57c1f] opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-[#f57c1f]" />
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#c69214] text-white">
                    <Database size={13} />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11.5px] font-bold text-slate-800">Capability Registry</span>
                    <span className="text-[9.5px] text-slate-500">Registered capabilities (examples)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                  {[
                    { name: 'Device Control', ex: 'Volume, Brightness, DND', Icon: Sun },
                    { name: 'Connectivity', ex: 'Wi-Fi, Bluetooth, Mobile Data', Icon: Wifi },
                    { name: 'Applications', ex: 'Launch, Close, Settings', Icon: AppWindow },
                    { name: 'Media', ex: 'Play, Pause, Next', Icon: Play },
                    { name: 'Communication', ex: 'Call, Message', Icon: Phone },
                    { name: 'System Operations', ex: 'Battery saver, Airplane mode', Icon: BatteryCharging },
                  ].map((cap) => (
                    <div
                      key={cap.name}
                      className="flex items-center gap-1.5 rounded-md border border-[#c69214]/30 bg-[#fefce8]/80 px-1.5 py-1"
                    >
                      <cap.Icon size={11} className="shrink-0 text-[#a16207]" />
                      <div className="min-w-0">
                        <p className="truncate text-[9.5px] font-bold leading-tight text-slate-800">
                          {cap.name}
                        </p>
                        <p className="truncate text-[8px] leading-tight text-slate-500">{cap.ex}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </button>

              <NodeCard
                id="capability-validation"
                iconBg="bg-[#c69214]"
                borderClass="border-[#c69214]/60"
                selected={selected === 'capability-validation'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'capability-validation'}
                visitedFlow={visitedNodes.has('capability-validation')}
              />
            </div>
          </section>

          {/* ── LAYER 4: Platform Layer ── */}
          <section className="relative z-10 flex flex-col gap-2.5 rounded-xl border border-[#1e8e5a]/30 bg-[#f0fdf4] p-2 shadow-sm lg:flex-1 lg:flex-row lg:items-stretch">
            <LayerBadge
              num={4}
              title="Platform Layer"
              subtitle="Executes on the Android device"
              Icon={Smartphone}
              bgClass="bg-[#1e8e5a]"
            />
            <div className="grid flex-1 grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1.4fr] lg:gap-8 lg:px-3">
              <NodeCard
                id="kotlin-modules"
                iconBg="bg-[#1e8e5a]"
                borderClass="border-[#1e8e5a]/50"
                selected={selected === 'kotlin-modules'}
                onSelect={setSelected}
                activeFlow={activeNodeId === 'kotlin-modules'}
                visitedFlow={visitedNodes.has('kotlin-modules')}
              />

              {/* Android OS container with 3 inner pills */}
              <button
                type="button"
                data-node="android-os"
                onClick={() => setSelected(selected === 'android-os' ? '' : 'android-os')}
                className={`relative flex items-center gap-3 rounded-xl border border-[#1e8e5a]/50 bg-white px-3 py-2 text-left shadow-sm transition-all duration-200 hover:shadow-md ${
                  activeNodeId === 'android-os'
                    ? 'z-30 scale-[1.02] ring-2 ring-[#f57c1f] ring-offset-2 shadow-lg'
                    : visitedNodes.has('android-os')
                      ? 'ring-1 ring-[#1e8e5a]/50'
                      : selected === 'android-os'
                        ? 'ring-2 ring-navy ring-offset-1'
                        : ''
                }`}
              >
                {activeNodeId === 'android-os' && (
                  <span className="absolute -right-1 -top-1 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f57c1f] opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-[#f57c1f]" />
                  </span>
                )}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1e8e5a] text-white">
                  <Smartphone size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-[11.5px] font-bold leading-tight text-slate-800">
                    Android Operating System
                  </p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {[
                      { label: 'Apps', Icon: AppWindow },
                      { label: 'System Services', Icon: Layers },
                      { label: 'Device State', Icon: Activity },
                    ].map((pill) => (
                      <span
                        key={pill.label}
                        className="flex items-center gap-1 rounded-md border border-[#1e8e5a]/30 bg-[#f0fdf4] px-2 py-1 text-[9.5px] font-semibold text-slate-700"
                      >
                        <pill.Icon size={11} className="shrink-0 text-[#1e8e5a]" />
                        <span className="truncate">{pill.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* ── LAYER 5: Feedback Layer ── */}
          <section className="relative z-10 flex flex-col gap-2.5 rounded-xl border border-[#2b78c5]/30 bg-[#eff6ff] p-2 shadow-sm lg:flex-[1.35] lg:flex-row lg:items-stretch">
            <LayerBadge
              num={5}
              title="Feedback Layer"
              subtitle="Verify, recover and continue"
              Icon={RefreshCcw}
              bgClass="bg-[#2b78c5]"
            />
            <div className="flex flex-1 flex-col justify-center gap-2 lg:px-3">
              {/* Top row: State Observation -> Verification -> Success? -> Task Completed */}
              <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1fr_auto_1fr] lg:gap-6">
                <NodeCard
                  id="state-observation"
                  iconBg="bg-[#2b78c5]"
                  borderClass="border-[#2b78c5]/50"
                  selected={selected === 'state-observation'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'state-observation'}
                  visitedFlow={visitedNodes.has('state-observation')}
                  compact
                />
                <NodeCard
                  id="verification"
                  iconBg="bg-[#2b78c5]"
                  borderClass="border-[#2b78c5]/50"
                  selected={selected === 'verification'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'verification'}
                  visitedFlow={visitedNodes.has('verification')}
                  compact
                />

                {/* Decision Diamond */}
                <div className="flex items-center justify-center py-1">
                  <div
                    data-node="success-diamond"
                    className={`flex h-12 w-12 rotate-45 items-center justify-center rounded-md border-2 border-[#2b78c5] bg-white shadow-sm transition-all duration-200 ${
                      activeNodeId === 'success-diamond'
                        ? 'scale-110 ring-2 ring-[#f57c1f] ring-offset-2 shadow-lg'
                        : visitedNodes.has('success-diamond')
                          ? 'ring-1 ring-[#1e8e5a]/60'
                          : ''
                    }`}
                  >
                    <span className="-rotate-45 text-[9.5px] font-bold text-slate-800">Success?</span>
                  </div>
                </div>

                <NodeCard
                  id="task-completed"
                  iconBg="bg-[#1e8e5a]"
                  borderClass="border-[#1e8e5a]/60"
                  selected={selected === 'task-completed'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'task-completed'}
                  visitedFlow={visitedNodes.has('task-completed')}
                  compact
                />
              </div>

              {/* Bottom row: Recovery Controller aligned under Task Completed */}
              <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1fr_auto_1fr] lg:gap-6">
                <div className="hidden md:block" />
                <div className="hidden md:block" />
                <div className="hidden w-12 md:block" />
                <NodeCard
                  id="recovery-controller"
                  iconBg="bg-[#dc2626]"
                  borderClass="border-[#dc2626]/60"
                  selected={selected === 'recovery-controller'}
                  onSelect={setSelected}
                  activeFlow={activeNodeId === 'recovery-controller'}
                  visitedFlow={visitedNodes.has('recovery-controller')}
                  compact
                />
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ── Detail Panel ── */}
      {selected && <DetailPanel nodeId={selected} onClose={() => setSelected('')} />}
    </div>
  );
}
