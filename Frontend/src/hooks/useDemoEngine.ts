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

  // Hardware state simulation for Fast-Path execution
  const [wifiEnabled, setWifiEnabled] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(50);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const task = useMemo(() => demoTasks.find((t) => t.id === taskId) ?? demoTasks[0], [taskId]);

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
        setWifiEnabled(true);
        setToastMessage('Wi-Fi: Connected');
      } else if (currentTask.id === 'volume' && index === 1) {
        setVolumeLevel(80);
        setShowVolumeSlider(true);
        setToastMessage('Media Volume: 80%');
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
        }
      }, stepDuration);
    },
    [task],
  );

  const start = useCallback(
    (goalOverride?: string) => {
      clearTimers();
      const goal = (goalOverride ?? goalInput).trim();
      let chosenTask = task;

      // Real-time regex pattern routing for custom text
      if (goal) {
        if (/\bwi-?fi\b/i.test(goal)) {
          const match = demoTasks.find((t) => t.id === 'wifi');
          if (match) {
            chosenTask = match;
            setTaskId('wifi');
          }
        } else if (/\b(volume|sound|mute)\b/i.test(goal)) {
          const match = demoTasks.find((t) => t.id === 'volume');
          if (match) {
            chosenTask = match;
            setTaskId('volume');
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
    [goalInput, task, failureEnabled, clearTimers, startTick, runFrom],
  );

  const stop = useCallback(() => {
    clearTimers();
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
    setPhase('cancelled');
    setOverlay('none');
    setActiveStep(-1);
  }, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setSteps([]);
    setActiveStep(-1);
    setOverlay('none');
    setRecognized('');
    setElapsed(0);
    setFailureSeen(false);
    setWifiEnabled(false);
    setVolumeLevel(50);
    setToastMessage(null);
    setShowVolumeSlider(false);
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
      const t = demoTasks.find((x) => x.id === id);
      if (t) setGoalInput(t.goal);
      if (phase !== 'idle') reset();
    },
    [phase, reset],
  );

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
    volumeLevel,
    toastMessage,
    showVolumeSlider,
  };
}

export type DemoEngine = ReturnType<typeof useDemoEngine>;
