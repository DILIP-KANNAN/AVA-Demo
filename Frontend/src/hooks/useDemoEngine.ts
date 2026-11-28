import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  demoTasks,
  failureInjection,
  type DemoStep,
  type DemoTask,
  type LangCode,
} from '@/config/demoTasks';
import type { PhoneScreenKey } from '@/components/demo/PhoneScreen';

export type StepStatus = 'pending' | 'running' | 'completed' | 'failed';
export type Phase =
  | 'idle'
  | 'listening'
  | 'recognized'
  | 'running'
  | 'paused'
  | 'done'
  | 'cancelled';

export type DeviceOverlay = 'none' | 'signin' | 'mic' | 'final';

export type RuntimeStep = {
  key: string;
  step: DemoStep;
  status: StepStatus;
  isRecovery: boolean;
  willFail: boolean;
};

let keyCounter = 0;
const nextKey = () => `s${keyCounter++}`;

const STEP_MS_DEEP = 1800;
const STEP_MS_FAST = 850;

/** Real Browser Text-to-Speech */
export function speakText(text: string, lang: LangCode) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (lang === 'ta') {
      utterance.lang = 'ta-IN';
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis error:', err);
  }
}

/** Parses dynamic hardware commands (e.g. any volume percentage 0-100%, Wi-Fi on/off, Bluetooth) */
function parseDynamicCommand(goal: string, lang: LangCode): {
  task: DemoTask;
  volumeLevel?: number;
  wifiState?: boolean;
  bluetoothState?: boolean;
} | null {
  // 1. VOLUME MATCH (any percentage 0-100%, mute, max)
  const volMatch = goal.match(/(?:set|change|put|turn)?\s*(?:the\s*)?(?:media\s*)?volume\s*(?:to\s*|at\s*)?(\d+)%?|(\d+)%\s*volume/i);
  const muteMatch = /\b(mute|unmute|silent|silence)\b/i.test(goal);
  const maxVolMatch = /\b(max|full|maximum)\s+volume\b/i.test(goal);

  if (volMatch || muteMatch || maxVolMatch) {
    let level = 50;
    if (muteMatch) level = 0;
    else if (maxVolMatch) level = 100;
    else if (volMatch) {
      const parsed = parseInt(volMatch[1] || volMatch[2], 10);
      level = Math.max(0, Math.min(100, isNaN(parsed) ? 50 : parsed));
    }

    const task: DemoTask = {
      id: 'volume',
      category: 'fastpath',
      badge: `⚡ Fast-Path: Regex (${level}%) < 15ms`,
      goal: goal || `Set media volume to ${level}%`,
      goalTa: `மீடியா வால்யூமை ${level}% ஆக மாற்று`,
      goalTanglish: `Media volume ${level}% vey`,
      interpreted: {
        en: `Intent: set AudioManager.STREAM_MUSIC level to ${level}% (Fast-Path Regex match).`,
        ta: `நோக்கம்: மீடியா ஒலியை ${level}% ஆக அமை (Regex விரைவு வழி).`,
        tanglish: `Intent: Media volume ${level}% set pannanum (Regex Fast-Path).`,
      },
      finalResponse: {
        en: `Media volume set to ${level}%.`,
        ta: `மீடியா வால்யூம் ${level}% ஆக வைக்கப்பட்டது.`,
        tanglish: `Media volume ${level}% aaiduchu.`,
      },
      rawPayload: {
        type: 'regex',
        title: 'Fast-Path Rule Matcher (patterns.ts)',
        content: JSON.stringify(
          {
            matchedPattern: "/\\b(volume|sound|mute)\\b.*(\\d+)?/i",
            extractedAction: "set_volume",
            args: { level: level, stream: "STREAM_MUSIC" },
            latency: "9ms",
            targetBridge: "AVASettingsModule.kt -> AudioManager",
            bypassLLM: true,
            confidence: 1.0,
          },
          null,
          2
        ),
      },
      steps: [
        {
          id: 1,
          name: 'Rule Match & POS Classifier',
          tool: 'RegexClassifier.match',
          params: { pattern: goal, extractedLevel: `${level}%`, latency: '< 15ms' },
          reason: `Regex parser extracted level=${level} deterministically. Zero LLM prompt tokens generated.`,
          expected: `Parsed volume level ${level}%.`,
          result: `Matched: set_volume(level=${level}, stream=media). Latency: 9ms.`,
          screen: 'home',
        },
        {
          id: 2,
          name: 'Native Bridge Dispatch',
          tool: 'SettingsBridge.setLevel',
          params: { stream: 'STREAM_MUSIC', level: `${level}`, bridge: 'AVASettingsModule.kt' },
          reason: 'Direct JNI call to Android AudioManager.setStreamVolume().',
          expected: 'AudioManager volume updated.',
          result: `AudioManager: STREAM_MUSIC index updated to ${Math.round((level / 100) * 15)}/15 (${level}%).`,
          screen: 'home',
        },
        {
          id: 3,
          name: 'Voice Confirmation',
          tool: 'Speaker.say',
          params: { text: `Media volume set to ${level}%`, interlock: 'checked' },
          reason: 'Native Android TTS confirms adjustment with audio interlock check.',
          expected: 'Spoken confirmation.',
          result: 'Response spoken. Audio channel cleared.',
          screen: 'home',
        },
      ],
    };

    return {
      task,
      volumeLevel: level,
    };
  }

  // 2. WI-FI MATCH (ON / OFF)
  if (/\bwi-?fi\b/i.test(goal)) {
    const isOff = /\b(off|disable|turn off|disconnect|stop)\b/i.test(goal);
    const targetState = !isOff;
    const stateStr = targetState ? 'ENABLED' : 'DISABLED';
    const spokenState = targetState ? 'turned on' : 'turned off';

    const task: DemoTask = {
      id: 'wifi',
      category: 'fastpath',
      badge: `⚡ Fast-Path: Regex (Wi-Fi ${targetState ? 'ON' : 'OFF'}) < 15ms`,
      goal: goal || `Turn ${targetState ? 'on' : 'off'} Wi-Fi`,
      goalTa: `வைஃபை ${targetState ? 'ஆன் செய்' : 'ஆஃப் செய்'}`,
      goalTanglish: `Wi-Fi ${targetState ? 'on pannu' : 'off pannu'}`,
      interpreted: {
        en: `Intent: toggle device Wi-Fi state to ${stateStr} (Fast-Path Regex match).`,
        ta: `நோக்கம்: வைஃபை அமைப்பை ${targetState ? 'இயக்கு' : 'முடக்கு'} (Regex விரைவு வழி).`,
        tanglish: `Intent: Wi-Fi ${targetState ? 'on pannanum' : 'off pannanum'} (Regex Fast-Path).`,
      },
      finalResponse: {
        en: `Wi-Fi has been ${spokenState}.`,
        ta: `வைஃபை ${targetState ? 'இயக்கப்பட்டது' : 'முடக்கப்பட்டது'}.`,
        tanglish: `Wi-Fi ${targetState ? 'on aayiduchu' : 'off aayiduchu'}.`,
      },
      rawPayload: {
        type: 'regex',
        title: 'Fast-Path Rule Matcher (patterns.ts)',
        content: JSON.stringify(
          {
            matchedPattern: "/\\b(turn on|enable|turn off|disable)\\s+wi-?fi\\b/i",
            extractedAction: "wifi",
            args: { enabled: targetState },
            latency: "11ms",
            targetBridge: "AVASettingsModule.kt -> WifiManager",
            bypassLLM: true,
            confidence: 1.0,
          },
          null,
          2
        ),
      },
      steps: [
        {
          id: 1,
          name: 'Rule Match & POS Classifier',
          tool: 'RegexClassifier.match',
          params: { pattern: goal, state: `${targetState}`, latency: '< 15ms' },
          reason: 'Direct regex match on hardware intent pattern. Completely bypasses LLM prompt evaluation.',
          expected: 'Immediate deterministic hardware action token.',
          result: `Matched: wifi(enabled=${targetState}). Latency: 11ms.`,
          screen: 'home',
        },
        {
          id: 2,
          name: 'Native Bridge Dispatch',
          tool: 'SettingsBridge.controlSetting',
          params: { setting: 'wifi', value: `${targetState}`, bridge: 'AVASettingsModule.kt' },
          reason: 'Dispatches intent directly to Android WifiManager via Kotlin bridge.',
          expected: `Wi-Fi hardware state updated to ${stateStr}.`,
          result: `WifiManager: status changed to ${stateStr}. Status bar updated.`,
          screen: 'home',
        },
        {
          id: 3,
          name: 'Voice Confirmation',
          tool: 'Speaker.say',
          params: { text: `Wi-Fi has been ${spokenState}`, interlock: 'checked' },
          reason: 'Android TTS confirms completion with audio interlock check.',
          expected: 'Spoken acknowledgment.',
          result: 'Response spoken. Audio channel cleared.',
          screen: 'home',
        },
      ],
    };

    return {
      task,
      wifiState: targetState,
    };
  }

  // 3. BLUETOOTH MATCH (ON / OFF)
  if (/\b(bluetooth|bt)\b/i.test(goal)) {
    const isOff = /\b(off|disable|turn off|stop)\b/i.test(goal);
    const targetState = !isOff;
    const stateStr = targetState ? 'ENABLED' : 'DISABLED';

    const task: DemoTask = {
      id: 'bluetooth',
      category: 'fastpath',
      badge: `⚡ Fast-Path: Regex (Bluetooth ${targetState ? 'ON' : 'OFF'}) < 15ms`,
      goal: goal || `Turn ${targetState ? 'on' : 'off'} Bluetooth`,
      goalTa: `புளூடூத்தை ${targetState ? 'ஆன் செய்' : 'ஆஃப் செய்'}`,
      goalTanglish: `Bluetooth ${targetState ? 'on pannu' : 'off pannu'}`,
      interpreted: {
        en: `Intent: toggle BluetoothAdapter state to ${stateStr} (Fast-Path Regex match).`,
        ta: `நோக்கம்: புளூடூத் அமைப்பை ${targetState ? 'இயக்கு' : 'முடக்கு'} (Regex விரைவு வழி).`,
        tanglish: `Intent: Bluetooth ${targetState ? 'on pannanum' : 'off pannanum'} (Regex Fast-Path).`,
      },
      finalResponse: {
        en: `Bluetooth has been turned ${targetState ? 'on' : 'off'}.`,
        ta: `புளூடூத் ${targetState ? 'இயக்கப்பட்டது' : 'முடக்கப்பட்டது'}.`,
        tanglish: `Bluetooth ${targetState ? 'on aayiduchu' : 'off aayiduchu'}.`,
      },
      rawPayload: {
        type: 'regex',
        title: 'Fast-Path Rule Matcher (patterns.ts)',
        content: JSON.stringify(
          {
            matchedPattern: "/\\b(bluetooth|bt)\\b/i",
            extractedAction: "bluetooth",
            args: { enabled: targetState },
            latency: "10ms",
            targetBridge: "AVASettingsModule.kt -> BluetoothAdapter",
            bypassLLM: true,
          },
          null,
          2
        ),
      },
      steps: [
        {
          id: 1,
          name: 'Rule Match & POS Classifier',
          tool: 'RegexClassifier.match',
          params: { pattern: goal, state: `${targetState}`, latency: '< 15ms' },
          reason: 'Direct regex match on hardware intent pattern.',
          expected: 'Immediate deterministic hardware action token.',
          result: `Matched: bluetooth(enabled=${targetState}). Latency: 10ms.`,
          screen: 'home',
        },
        {
          id: 2,
          name: 'Native Bridge Dispatch',
          tool: 'SettingsBridge.controlSetting',
          params: { setting: 'bluetooth', value: `${targetState}`, bridge: 'AVASettingsModule.kt' },
          reason: 'Dispatches intent to BluetoothAdapter.enable()/disable().',
          expected: `Bluetooth state updated to ${stateStr}.`,
          result: `BluetoothAdapter: state updated to ${stateStr}.`,
          screen: 'home',
        },
        {
          id: 3,
          name: 'Voice Confirmation',
          tool: 'Speaker.say',
          params: { text: `Bluetooth has been turned ${targetState ? 'on' : 'off'}`, interlock: 'checked' },
          reason: 'TTS confirms completion.',
          expected: 'Spoken acknowledgment.',
          result: 'Response spoken. Audio channel cleared.',
          screen: 'home',
        },
      ],
    };

    return {
      task,
      bluetoothState: targetState,
    };
  }

  return null;
}

function buildSteps(task: DemoTask, failureEnabled: boolean): RuntimeStep[] {
  const base: RuntimeStep[] = task.steps.map((s) => ({
    key: nextKey(),
    step: s,
    status: 'pending',
    isRecovery: false,
    willFail: false,
  }));

  if (!failureEnabled) return base;

  const failIdx = failureInjection.taskStepIndex[task.id] ?? 5;
  const target = base[failIdx];
  if (!target) return base;

  const failNotice: RuntimeStep = {
    key: nextKey(),
    isRecovery: true,
    willFail: false,
    status: 'pending',
    step: {
      ...target.step,
      id: target.step.id + 0.1,
      name: 'Failure Observed',
      tool: 'ScreenObserver.compare',
      params: { expected: target.step.expected, actual: 'sign_in_dialog' },
      reason: failureInjection.failReasons[task.id] ?? failureInjection.observation,
      expected: 'Expected screen state.',
      result: failureInjection.observation,
      screen: 'shopSignin',
      screenFocus: 'sign-in dialog blocking the screen',
    },
  };

  const replan: RuntimeStep = {
    key: nextKey(),
    isRecovery: true,
    willFail: false,
    status: 'pending',
    step: {
      id: target.step.id + 0.2,
      name: failureInjection.replan.name,
      tool: failureInjection.replan.tool,
      params: failureInjection.replan.params,
      reason: failureInjection.replan.reason,
      expected: failureInjection.replan.expected,
      result: failureInjection.replan.result,
      screen: 'shopSignin',
      screenFocus: 'sign-in dialog blocking the screen',
    },
  };

  const recover: RuntimeStep = {
    key: nextKey(),
    isRecovery: true,
    willFail: false,
    status: 'pending',
    step: {
      id: target.step.id + 0.3,
      name: failureInjection.recovery.name,
      tool: failureInjection.recovery.tool,
      params: failureInjection.recovery.params,
      reason: failureInjection.recovery.reason,
      expected: failureInjection.recovery.expected,
      result: failureInjection.recovery.result,
      screen: 'shopHome',
      screenFocus: 'app screen after the dialog was dismissed',
    },
  };

  const retry: RuntimeStep = {
    key: nextKey(),
    isRecovery: true,
    willFail: false,
    status: 'pending',
    step: {
      id: target.step.id + 0.4,
      name: failureInjection.retry.name,
      tool: target.step.tool,
      params: { ...target.step.params, ...failureInjection.retry.paramsExtra },
      reason: failureInjection.retry.reason,
      expected: target.step.expected,
      result: failureInjection.retry.result,
      screen: target.step.screen,
      screenFocus: target.step.screenFocus,
    },
  };

  return [
    ...base.slice(0, failIdx),
    { ...target, willFail: true },
    failNotice,
    replan,
    recover,
    retry,
    ...base.slice(failIdx + 1),
  ];
}

/**
 * Deterministic demo engine: no network, no model. The same task always
 * produces the same execution trace, and the failure mode deterministically
 * fails the configured step and replans around it.
 */
export function useDemoEngine() {
  const [lang, setLang] = useState<LangCode>('en');
  const [taskId, setTaskId] = useState<string>(demoTasks[0].id);
  const [goalInput, setGoalInput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [steps, setSteps] = useState<RuntimeStep[]>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [overlay, setOverlay] = useState<DeviceOverlay>('none');
  const [recognized, setRecognized] = useState('');
  const [failureEnabled, setFailureEnabled] = useState(false);
  const [failureSeen, setFailureSeen] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Dynamic custom task generated via regex rules
  const [dynamicTask, setDynamicTask] = useState<DemoTask | null>(null);
  const [unsupportedWarning, setUnsupportedWarning] = useState<string | null>(null);

  // Hardware state simulation for Fast-Path execution
  const [wifiEnabled, setWifiEnabled] = useState(false);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(50);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const task = useMemo(() => {
    if (dynamicTask) return dynamicTask;
    return demoTasks.find((t) => t.id === taskId) ?? demoTasks[0];
  }, [dynamicTask, taskId]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (tickRef.current) clearInterval(tickRef.current);
    timerRef.current = null;
    tickRef.current = null;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startTick = useCallback(() => {
    if (!tickRef.current) {
      tickRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
  }, []);

  /** Runs the step at `index` from the given snapshot, then chains onward. */
  const runFrom = useCallback(
    (snapshot: RuntimeStep[], index: number, activeTaskInstance?: DemoTask) => {
      const currentTask = activeTaskInstance ?? task;
      if (index >= snapshot.length) {
        setPhase('done');
        setOverlay('final');
        if (tickRef.current) {
          clearInterval(tickRef.current);
          tickRef.current = null;
        }
        // Speak final voice response aloud
        speakText(currentTask.finalResponse[lang], lang);
        return;
      }

      const current = snapshot[index];
      setSteps((prev) =>
        prev.map((s, i) => (i === index ? { ...s, status: 'running' as StepStatus } : s)),
      );
      setActiveStep(index);
      setOverlay(current.step.screen === 'shopSignin' ? 'signin' : 'none');

      // Trigger hardware feedback if fast-path action executes
      if (currentTask.id === 'wifi' && index === 1) {
        const isOff = current.step.params.state === 'false';
        setWifiEnabled(!isOff);
        setToastMessage(!isOff ? 'Wi-Fi: Connected' : 'Wi-Fi: Disconnected');
      } else if (currentTask.id === 'volume' && index === 1) {
        const lvl = parseInt(current.step.params.level, 10);
        const finalLvl = isNaN(lvl) ? 80 : lvl;
        setVolumeLevel(finalLvl);
        setShowVolumeSlider(true);
        setToastMessage(`Media Volume: ${finalLvl}%`);
      } else if (currentTask.id === 'bluetooth' && index === 1) {
        const isOff = current.step.params.state === 'false';
        setBluetoothEnabled(!isOff);
        setToastMessage(!isOff ? 'Bluetooth: Connected' : 'Bluetooth: Off');
      }

      const isFast = currentTask.category === 'fastpath';
      const stepDuration = isFast ? STEP_MS_FAST : STEP_MS_DEEP;

      timerRef.current = setTimeout(() => {
        const failed = current.willFail;
        setSteps((prev) =>
          prev.map((s, i) =>
            i === index ? { ...s, status: (failed ? 'failed' : 'completed') as StepStatus } : s,
          ),
        );

        if (failed) {
          setFailureSeen(true);
          timerRef.current = setTimeout(() => runFrom(snapshot, index + 1, currentTask), 1000);
        } else if (index + 1 < snapshot.length) {
          const interStepDelay = isFast ? 400 : 700;
          timerRef.current = setTimeout(() => runFrom(snapshot, index + 1, currentTask), interStepDelay);
        } else {
          setPhase('done');
          setOverlay('final');
          setActiveStep(-1);
          if (tickRef.current) {
            clearInterval(tickRef.current);
            tickRef.current = null;
          }
          // Speak final voice response aloud
          speakText(currentTask.finalResponse[lang], lang);
        }
      }, stepDuration);
    },
    [task, lang],
  );

  const start = useCallback(
    (goalOverride?: string) => {
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      const goal = (goalOverride ?? goalInput).trim();
      let chosenTask = task;
      setUnsupportedWarning(null);

      // Real-time dynamic regex command parser (handles any volume %, wifi on/off, bluetooth)
      if (goal) {
        const dynamicResult = parseDynamicCommand(goal, lang);
        if (dynamicResult) {
          chosenTask = dynamicResult.task;
          setDynamicTask(chosenTask);
          if (dynamicResult.volumeLevel !== undefined) {
            setVolumeLevel(dynamicResult.volumeLevel);
            setShowVolumeSlider(true);
          }
          if (dynamicResult.wifiState !== undefined) {
            setWifiEnabled(dynamicResult.wifiState);
          }
        } else {
          // Check if user typed keywords corresponding to preset tasks
          if (/\b(rice|shop|shopping|store|buy)\b/i.test(goal)) {
            const match = demoTasks.find((t) => t.id === 'shopping');
            if (match) {
              chosenTask = match;
              setTaskId('shopping');
              setDynamicTask(null);
            }
          } else if (/\b(pdf|assignment|document|file)\b/i.test(goal)) {
            const match = demoTasks.find((t) => t.id === 'assignment');
            if (match) {
              chosenTask = match;
              setTaskId('assignment');
              setDynamicTask(null);
            }
          } else if (/\b(message|sms|chat|text|unread)\b/i.test(goal)) {
            const match = demoTasks.find((t) => t.id === 'messages');
            if (match) {
              chosenTask = match;
              setTaskId('messages');
              setDynamicTask(null);
            }
          } else {
            // Unsupported query in static demo: notify user that LLM is not connected
            setUnsupportedWarning(
              `Demo Simulator Notice: On-device Local LLM (Qwen3-4B) is not connected to this static web preview. Supported live commands: Fast-Path hardware rules (Wi-Fi on/off, Volume 0–100%, Bluetooth) and 3 ReAct agent scenarios (Shopping, PDF date, Messages). Running the closest supported scenario (${task.goal}).`
            );
          }
        }
      }

      setFailureSeen(false);
      setElapsed(0);
      setOverlay('mic');
      setRecognized(goal || chosenTask.goal);
      setPhase('recognized');

      const snapshot = buildSteps(chosenTask, failureEnabled);
      setSteps(snapshot.map((s) => ({ ...s, status: 'pending' as StepStatus })));
      setActiveStep(-1);

      const startupDelay = chosenTask.category === 'fastpath' ? 500 : 1000;

      timerRef.current = setTimeout(() => {
        setPhase('running');
        startTick();
        runFrom(snapshot, 0, chosenTask);
      }, startupDelay);
    },
    [goalInput, task, lang, failureEnabled, clearTimers, startTick, runFrom],
  );

  const stop = useCallback(() => {
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPhase('paused');
  }, [clearTimers]);

  const resume = useCallback(() => {
    if (phase !== 'paused') return;
    const nextIdx = steps.findIndex((s) => s.status === 'pending');
    if (nextIdx === -1) {
      setPhase('done');
      return;
    }
    setPhase('running');
    startTick();
    runFrom(steps, nextIdx, task);
  }, [phase, steps, task, startTick, runFrom]);

  const cancel = useCallback(() => {
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPhase('cancelled');
    setOverlay('none');
    setActiveStep(-1);
  }, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPhase('idle');
    setSteps([]);
    setActiveStep(-1);
    setOverlay('none');
    setRecognized('');
    setElapsed(0);
    setFailureSeen(false);
    setWifiEnabled(false);
    setBluetoothEnabled(false);
    setVolumeLevel(50);
    setToastMessage(null);
    setShowVolumeSlider(false);
    setDynamicTask(null);
    setUnsupportedWarning(null);
  }, [clearTimers]);

  const toggleFailure = useCallback(
    (value: boolean) => {
      setFailureEnabled(value);
      if (phase === 'running' || phase === 'paused') reset();
    },
    [phase, reset],
  );

  const selectTask = useCallback(
    (id: string) => {
      setTaskId(id);
      setDynamicTask(null);
      setUnsupportedWarning(null);
      const t = demoTasks.find((x) => x.id === id);
      if (t) setGoalInput(t.goal);
      if (phase !== 'idle') reset();
    },
    [phase, reset],
  );

  const speakCurrentResponse = useCallback(() => {
    speakText(task.finalResponse[lang], lang);
  }, [task, lang]);

  const currentScreen = useMemo<PhoneScreenKey>(() => {
    if (phase === 'idle' || phase === 'listening' || phase === 'recognized') {
      return overlay === 'mic' ? 'home' : 'home';
    }
    const active = steps[activeStep];
    if (active) return active.step.screen;
    if (phase === 'done' && steps.length) return steps[steps.length - 1].step.screen;
    return 'home';
  }, [phase, steps, activeStep, overlay]);

  const currentFocus = useMemo(() => {
    const active = steps[activeStep];
    return active?.step.screenFocus ?? '';
  }, [steps, activeStep]);

  const progress = useMemo(() => {
    if (!steps.length) return 0;
    const done = steps.filter((s) => s.status === 'completed' || s.status === 'failed').length;
    return Math.round((done / steps.length) * 100);
  }, [steps]);

  return {
    lang,
    setLang,
    task,
    taskId,
    selectTask,
    goalInput,
    setGoalInput,
    phase,
    steps,
    activeStep,
    overlay,
    recognized,
    failureEnabled,
    failureSeen,
    toggleFailure,
    elapsed,
    progress,
    start,
    stop,
    resume,
    cancel,
    reset,
    currentScreen,
    currentFocus,
    demoTasks,
    wifiEnabled,
    bluetoothEnabled,
    volumeLevel,
    toastMessage,
    showVolumeSlider,
    unsupportedWarning,
    speakCurrentResponse,
  };
}

export type DemoEngine = ReturnType<typeof useDemoEngine>;
