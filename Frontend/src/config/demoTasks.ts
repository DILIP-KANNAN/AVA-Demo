import type { PhoneScreenKey } from '@/components/demo/PhoneScreen';

export type LangCode = 'en' | 'ta' | 'tanglish';

export type LanguageOption = {
  code: 'en' | 'ta' | 'tanglish';
  label: string;
  hint: string;
};

export const languages: LanguageOption[] = [
  { code: 'en', label: 'English', hint: 'Goal understood in English' },
  { code: 'ta', label: 'தமிழ் (Tamil)', hint: 'Goal understood in Tamil' },
  { code: 'tanglish', label: 'Tanglish', hint: 'Tamil words, Latin script' },
];

export type DemoStep = {
  id: number;
  name: string;
  tool: string;
  params: Record<string, string>;
  reason: string;
  expected: string;
  result?: string;
  /** Screen shown on the simulated device while this step runs. */
  screen: PhoneScreenKey;
  /** Highlighted element description for screen-reader style callouts. */
  screenFocus?: string;
  /** If set, this step fails (used for the replanning demo). */
  failReason?: string;
  /** Replacement steps executed after a failure is observed. */
  recovery?: DemoStep[];
};

export type DemoTask = {
  id: string;
  category: 'fastpath' | 'deep_llm';
  badge: string;
  goal: string;
  goalTa: string;
  goalTanglish: string;
  interpreted: { en: string; ta: string; tanglish: string };
  finalResponse: { en: string; ta: string; tanglish: string };
  rawPayload: {
    type: 'regex' | 'llm_gbnf';
    title: string;
    content: string;
  };
  steps: DemoStep[];
};

export const demoTasks: DemoTask[] = [
  {
    id: 'wifi',
    category: 'fastpath',
    badge: '⚡ Fast-Path: Rule-Based Regex (< 15ms)',
    goal: 'Turn on Wi-Fi',
    goalTa: 'வைஃபை ஆன் செய்',
    goalTanglish: 'Wi-Fi on pannu',
    interpreted: {
      en: 'Intent: toggle device Wi-Fi state to ENABLED (Fast-Path Regex match).',
      ta: 'நோக்கம்: வைஃபை அமைப்பை இயக்கு (Regex விரைவு வழி).',
      tanglish: 'Intent: Wi-Fi on pannanum (Regex Fast-Path).',
    },
    finalResponse: {
      en: 'Wi-Fi has been turned on.',
      ta: 'வைஃபை இயக்கப்பட்டது.',
      tanglish: 'Wi-Fi on aayiduchu.',
    },
    rawPayload: {
      type: 'regex',
      title: 'Fast-Path Rule Matcher (patterns.ts)',
      content: JSON.stringify(
        {
          matchedPattern: "/\\b(turn on|enable)\\s+wi-?fi\\b/i",
          extractedAction: "wifi",
          args: { enabled: true },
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
        params: { pattern: 'turn on wifi', engine: 'patterns.ts', latency: '< 15ms' },
        reason: 'Direct regex match on hardware intent pattern. Completely bypasses LLM prompt evaluation and token generation.',
        expected: 'Immediate deterministic hardware action token.',
        result: 'Matched: wifi(enabled=true). Latency: 11ms.',
        screen: 'home',
      },
      {
        id: 2,
        name: 'Native Bridge Dispatch',
        tool: 'SettingsBridge.controlSetting',
        params: { setting: 'wifi', value: 'true', bridge: 'AVASettingsModule.kt' },
        reason: 'Dispatches intent directly to Android WifiManager via Kotlin bridge with zero IPC overhead.',
        expected: 'Wi-Fi hardware state updated to active.',
        result: 'WifiManager: status changed to ENABLED. Status bar updated.',
        screen: 'home',
      },
      {
        id: 3,
        name: 'Voice Confirmation',
        tool: 'Speaker.say',
        params: { text: 'Wi-Fi has been turned on', interlock: 'checked' },
        reason: 'Android TTS confirms completion with audio interlock check.',
        expected: 'Spoken acknowledgment.',
        result: 'Response spoken. Audio channel cleared.',
        screen: 'home',
      },
    ],
  },
  {
    id: 'volume',
    category: 'fastpath',
    badge: '⚡ Fast-Path: Rule-Based Regex (< 15ms)',
    goal: 'Set media volume to 80%',
    goalTa: 'மீடியா வால்யூமை 80% ஆக மாற்று',
    goalTanglish: 'Media volume 80% vey',
    interpreted: {
      en: 'Intent: set AudioManager.STREAM_MUSIC level to 80% (Fast-Path Regex match).',
      ta: 'நோக்கம்: மீடியா ஒலியை 80% ஆக அமை (Regex விரைவு வழி).',
      tanglish: 'Intent: Media volume 80% set pannanum (Regex Fast-Path).',
    },
    finalResponse: {
      en: 'Media volume set to 80%.',
      ta: 'மீடியா வால்யூம் 80% ஆக வைக்கப்பட்டது.',
      tanglish: 'Media volume 80% aaiduchu.',
    },
    rawPayload: {
      type: 'regex',
      title: 'Fast-Path Rule Matcher (patterns.ts)',
      content: JSON.stringify(
        {
          matchedPattern: "/\\b(set|change)\\s+media\\s+volume\\s+to\\s+(\\d+)%?\\b/i",
          extractedAction: "set_volume",
          args: { level: 80, stream: "STREAM_MUSIC" },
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
        params: { pattern: 'set volume to 80%', engine: 'patterns.ts', latency: '< 15ms' },
        reason: 'Deterministic regex match extracts level=80 and stream=STREAM_MUSIC without prompting LLM.',
        expected: 'Parsed volume level 80.',
        result: 'Matched: set_volume(level=80, stream=media). Latency: 9ms.',
        screen: 'home',
      },
      {
        id: 2,
        name: 'Native Bridge Dispatch',
        tool: 'SettingsBridge.setLevel',
        params: { stream: 'STREAM_MUSIC', level: '80', bridge: 'AVASettingsModule.kt' },
        reason: 'Direct call to AudioManager.setStreamVolume() via Kotlin native module.',
        expected: 'AudioManager volume updated.',
        result: 'AudioManager: STREAM_MUSIC index updated to 12/15 (80%).',
        screen: 'home',
      },
      {
        id: 3,
        name: 'Voice Confirmation',
        tool: 'Speaker.say',
        params: { text: 'Media volume set to 80%', interlock: 'checked' },
        reason: 'Native Android TTS confirms adjustment.',
        expected: 'Spoken confirmation.',
        result: 'Response spoken. Audio channel cleared.',
        screen: 'home',
      },
    ],
  },
  {
    id: 'shopping',
    category: 'deep_llm',
    badge: '🧠 Deep-Path: Local LLM (GBNF Constrained, ~1.8s)',
    goal: 'Open shopping app, search for rice and read the first three results.',
    goalTa: 'ஷாப்பிங் ஆப்பைத் திறந்து, அரிசியைத் தேடி முதல் மூன்று முடிவுகளைப் படி.',
    goalTanglish: 'Shopping app open panni, rice search pannitu first three results paaru.',
    interpreted: {
      en: 'Goal: open the Shopping app, search for “rice”, read the top three results aloud.',
      ta: 'நோக்கம்: ஷாப்பிங் ஆப்பைத் திறந்து “அரிசி” தேடி முதல் மூன்று முடிவுகளை வாசித்துச் சொல்.',
      tanglish: 'Goal: Shopping app open panni “rice” search pannanum, top 3 results padikanum.',
    },
    finalResponse: {
      en: 'Done. Top 3 results for rice: 1) Ponni Boiled Rice 5 kg — ₹340, 2) Sona Masoori 10 kg — ₹620, 3) Basmati Premium 1 kg — ₹145. The cheapest per kilo is Ponni Boiled Rice.',
      ta: 'முடிந்தது. அரிசிக்கான முதல் 3 முடிவுகள்: 1) பொன்னி பச்சரிசி 5 கிலோ — ₹340, 2) சோனா மசூரி 10 கிலோ — ₹620, 3) பாஸ்மதி 1 கிலோ — ₹145.',
      tanglish: 'Done! Rice search panninen — 1) Ponni Boiled Rice 5kg ₹340, 2) Sona Masoori 10kg ₹620, 3) Basmati 1kg ₹145.',
    },
    rawPayload: {
      type: 'llm_gbnf',
      title: 'Local LLM Inference Engine (Qwen3-4B + GBNF Grammar)',
      content: JSON.stringify(
        {
          engine: "llama.rn (llama.cpp v3)",
          model: "Qwen3-4B-Instruct-2507-Q4_K_M.gguf",
          contextState: "ensureFreshContext (n_past = 0)",
          grammar: "AVA_GBNF_GRAMMAR (deterministic JSON constraint)",
          sampling: { temperature: 0.0, penalty_repeat: 1.0, top_p: 1.0 },
          ttft: "1.42s (Snapdragon 680 CPU)",
          generated_plan: {
            thought: "User requests searching for rice in the shopping app and extracting the top 3 items with prices.",
            plan: [
              { step: 1, tool: "launch_app", args: { app: "ShopEasy" } },
              { step: 2, tool: "set_text", args: { field: "search_box", text: "rice" } },
              { step: 3, tool: "observe_screen", args: { region: "results", count: 3 } },
              { step: 4, tool: "verify_and_speak", args: { condition: "count >= 3" } }
            ]
          }
        },
        null,
        2
      ),
    },
    steps: [
      {
        id: 1,
        name: 'Intent Understanding',
        tool: 'LinguisticDecisionModule.parse',
        params: { input: 'voice/text', language: 'auto (en / ta / tanglish)' },
        reason: 'Normalise the spoken or typed goal before any Android tool is touched.',
        expected: 'Structured goal + detected language.',
        result: 'Structured goal. Language: English.',
        screen: 'home',
      },
      {
        id: 2,
        name: 'Context Retrieval',
        tool: 'ShortTermMemory.read',
        params: { scope: 'current_task', lookup: 'recent_apps, screen_state' },
        reason: 'Check what is already on screen to avoid unnecessary navigation.',
        expected: 'Current app state and recent usage hints.',
        result: 'Launcher is idle; Shopping app was used 2 days ago.',
        screen: 'home',
      },
      {
        id: 3,
        name: 'Tool Selection',
        tool: 'CapabilityRegistry.match',
        params: { capabilities: 'app.launch, ui.type, ui.read', permission: 'user_granted' },
        reason: 'Only tools whose Android permissions are already granted may enter the plan.',
        expected: 'Ordered tool chain: launch → type → read.',
        result: '3 tools matched. All permissions granted.',
        screen: 'home',
      },
      {
        id: 4,
        name: 'Workflow Planning',
        tool: 'TaskPlanner.plan',
        params: { steps: '4', depends_on: 'sequential' },
        reason: 'Each action depends on the previous screen state, so steps run in order.',
        expected: 'Ordered plan with expected outcomes.',
        result: 'Plan ready: launch app → tap search → type “rice” → read 3 results.',
        screen: 'home',
      },
      {
        id: 5,
        name: 'Tool Execution',
        tool: 'AndroidExecutor.launchApp("ShopEasy")',
        params: { app: 'ShopEasy', wait_for: 'idle_screen' },
        reason: 'The shopping app must be foreground before UI tools can act.',
        expected: 'ShopEasy home screen visible.',
        result: 'ShopEasy launched, home screen idle.',
        screen: 'shopHome',
        screenFocus: 'ShopEasy app home screen',
      },
      {
        id: 6,
        name: 'Tool Execution',
        tool: 'AndroidExecutor.setText("rice")',
        params: { field: 'search_box', text: 'rice' },
        reason: 'Search field identified by accessibility node on the current screen.',
        expected: 'Search box contains “rice”.',
        result: 'Text “rice” entered into the search box.',
        screen: 'shopSearch',
        screenFocus: 'search box with “rice” typed',
      },
      {
        id: 7,
        name: 'Observation',
        tool: 'ScreenObserver.snapshot',
        params: { region: 'result_list', max_items: '3' },
        reason: 'Verification step: confirm the app actually shows results before reading them.',
        expected: 'At least 3 result items are present.',
        result: '3 result cards found with names and prices.',
        screen: 'shopResults',
        screenFocus: 'first three search results',
      },
      {
        id: 8,
        name: 'Verification & Response',
        tool: 'Verifier.check + Speaker.say',
        params: { postcondition: 'results_count >= 3', output: 'speech, current_language' },
        reason: 'Postcondition met, so the summary is spoken in the selected language.',
        expected: 'Spoken summary of the first three results.',
        result: 'Postcondition passed. Response spoken.',
        screen: 'shopResults',
        screenFocus: 'postcondition passed badge',
      },
    ],
  },
  {
    id: 'assignment',
    category: 'deep_llm',
    badge: '🧠 Deep-Path: Local LLM (GBNF Constrained, ~1.8s)',
    goal: 'Find my assignment PDF and tell me its submission date.',
    goalTa: 'எனது அசைன்மெண்ட் PDFஐக் கண்டுபிடித்து, அதன் விதிக்கப்படும் தேதியைச் சொல்.',
    goalTanglish: 'En assignment PDF find pannanu, submission date enna nu sollu.',
    interpreted: {
      en: 'Goal: locate the assignment PDF on device storage and extract its submission date.',
      ta: 'நோக்கம்: அசைன்மெண்ட் PDFஐக் கண்டுபிடித்து, விதிக்கும் தேதியை வாசித்துச் சொல்.',
      tanglish: 'Goal: Assignment PDF kandupidikanum, submission date edukum.',
    },
    finalResponse: {
      en: 'Found “CS101_Assignment2.pdf” in Documents, updated 3 days ago. The embedded brief states the submission date is Monday, 8 December 2025. Reminder set.',
      ta: 'ஆவணங்களில் “CS101_Assignment2.pdf” கிடைத்தது. விதிக்கும் தேதி: திங்கள், 8 டிசம்பர் 2025.',
      tanglish: 'Documents-la “CS101_Assignment2.pdf” kitti. Submission date Monday, 8 December 2025.',
    },
    rawPayload: {
      type: 'llm_gbnf',
      title: 'Local LLM Inference Engine (Qwen3-4B + GBNF Grammar)',
      content: JSON.stringify(
        {
          engine: "llama.rn (llama.cpp v3)",
          model: "Qwen3-4B-Instruct-2507-Q4_K_M.gguf",
          contextState: "ensureFreshContext (n_past = 0)",
          grammar: "AVA_GBNF_GRAMMAR (deterministic JSON constraint)",
          sampling: { temperature: 0.0, penalty_repeat: 1.0, top_p: 1.0 },
          ttft: "1.38s (Snapdragon 680 CPU)",
          generated_plan: {
            thought: "Goal requires searching Documents folder for assignment PDF and extracting date information from first 2 pages.",
            plan: [
              { step: 1, tool: "files_search", args: { query: "assignment", scope: "Documents", format: "pdf" } },
              { step: 2, tool: "pdf_extract_text", args: { file: "CS101_Assignment2.pdf", max_pages: 2 } },
              { step: 3, tool: "extract_date_entity", args: { pattern: "submission_date" } }
            ]
          }
        },
        null,
        2
      ),
    },
    steps: [
      {
        id: 1,
        name: 'Intent Understanding',
        tool: 'LinguisticDecisionModule.parse',
        params: { input: 'voice/text', language: 'auto (en / ta / tanglish)' },
        reason: 'The goal mixes an entity (“assignment PDF”) with a question (“submission date”).',
        expected: 'Entity + information need separated.',
        result: 'Entity: assignment PDF. Need: submission date.',
        screen: 'home',
      },
      {
        id: 2,
        name: 'Context Retrieval',
        tool: 'LongTermMemory.recall',
        params: { key: 'assignment_files, study_apps' },
        reason: 'Memory keeps user-approved file habits so the plan can target the right folder first.',
        expected: 'Likely folder or app for course files.',
        result: 'Course files usually live in Documents/College.',
        screen: 'home',
      },
      {
        id: 3,
        name: 'Tool Selection',
        tool: 'CapabilityRegistry.match',
        params: { capabilities: 'files.search, files.read, date.extract', permission: 'user_granted' },
        reason: 'Storage-scoped tools require the file permission the user granted during setup.',
        expected: 'Search + read + extract tool chain.',
        result: '3 tools matched. File permission: granted.',
        screen: 'home',
      },
      {
        id: 4,
        name: 'Workflow Planning',
        tool: 'TaskPlanner.plan',
        params: { steps: '3', depends_on: 'sequential' },
        reason: 'Reading a file only makes sense after a successful search.',
        expected: 'search → read → answer plan.',
        result: 'Plan ready: search files → open PDF → extract date.',
        screen: 'home',
      },
      {
        id: 5,
        name: 'Tool Execution',
        tool: 'FileSearchTool.query("assignment")',
        params: { scope: 'Documents', type: 'pdf', sort: 'recent' },
        reason: 'Scoped to the Documents folder suggested by long-term memory.',
        expected: 'One or more matching PDFs.',
        result: 'Match: CS101_Assignment2.pdf (modified 3 days ago).',
        screen: 'files',
        screenFocus: 'assignment PDF search result',
      },
      {
        id: 6,
        name: 'Tool Execution',
        tool: 'PdfReaderTool.extract(2)',
        params: { file: 'CS101_Assignment2.pdf', pages: '1-2' },
        reason: 'Submission dates are typically on the first pages of the brief.',
        expected: 'Raw text containing a date.',
        result: 'Extracted brief text; date found on page 2.',
        screen: 'pdf',
        screenFocus: 'PDF brief with highlighted date',
      },
      {
        id: 7,
        name: 'Verification & Response',
        tool: 'Verifier.check + Speaker.say',
        params: { postcondition: 'date_pattern_found', output: 'speech, current_language' },
        reason: 'A valid date pattern was extracted, so the answer is spoken.',
        expected: 'Spoken submission date.',
        result: 'Date verified: Monday, 8 December 2025.',
        screen: 'pdf',
        screenFocus: 'verified submission date',
      },
    ],
  },
  {
    id: 'messages',
    category: 'deep_llm',
    badge: '🧠 Deep-Path: Local LLM (GBNF Constrained, ~1.8s)',
    goal: 'Open my messages and summarize the important ones.',
    goalTa: 'எனது செய்திகளைத் திறந்து, முக்கியமானவற்றைச் சுருக்கமாகச் சொல்.',
    goalTanglish: 'Messages open pannitu important ones summary sollu.',
    interpreted: {
      en: 'Goal: open Messages, rank unread threads by importance, summarize the top ones.',
      ta: 'நோக்கம்: செய்திகளைத் திறந்து, முக்கிய உரையாடல்களை வரிசைப்படுத்திச் சுருக்கம் சொல்.',
      tanglish: 'Goal: Messages open panni, important threads summary pannanum.',
    },
    finalResponse: {
      en: '3 important messages: 1) College office — fee payment deadline extended to Friday. 2) Mom — call her this evening. 3) Courier — parcel arriving today between 3–6 pm.',
      ta: '3 முக்கியச் செய்திகள்: 1) கல்லூரி அலுவலகம் — கட்டண நேரம் வெள்ளிக்கு நீட்டிப்பு. 2) அம்மா — இன்று மாலை அழைக்கவும். 3) கூரியர் — இன்று 3–6 மணி.',
      tanglish: '3 important messages: College fee deadline Friday, Mom call pannu evening, Courier parcel 3-6 pm.',
    },
    rawPayload: {
      type: 'llm_gbnf',
      title: 'Local LLM Inference Engine (Qwen3-4B + GBNF Grammar)',
      content: JSON.stringify(
        {
          engine: "llama.rn (llama.cpp v3)",
          model: "Qwen3-4B-Instruct-2507-Q4_K_M.gguf",
          contextState: "ensureFreshContext (n_past = 0)",
          grammar: "AVA_GBNF_GRAMMAR (deterministic JSON constraint)",
          sampling: { temperature: 0.0, penalty_repeat: 1.0, top_p: 1.0 },
          ttft: "1.45s (Snapdragon 680 CPU)",
          generated_plan: {
            thought: "User wants unread messages prioritized by important contacts and summarized into 3 items.",
            plan: [
              { step: 1, tool: "launch_app", args: { app: "Messages", filter: "unread" } },
              { step: 2, tool: "accessibility_crawl", args: { target: "thread_list", priority_only: true } },
              { step: 3, tool: "summarize_text", args: { max_items: 3, format: "bulleted_speech" } }
            ]
          }
        },
        null,
        2
      ),
    },
    steps: [
      {
        id: 1,
        name: 'Intent Understanding',
        tool: 'LinguisticDecisionModule.parse',
        params: { input: 'voice/text', language: 'auto (en / ta / tanglish)' },
        reason: '“Important” is subjective, so the intent needs an explicit ranking rule.',
        expected: 'Ranking rule derived from user-approved preferences.',
        result: 'Rule: unread + known contacts + action words.',
        screen: 'home',
      },
      {
        id: 2,
        name: 'Context Retrieval',
        tool: 'ShortTermMemory.read + LongTermMemory.recall',
        params: { scope: 'session', keys: 'important_contacts, muted_threads' },
        reason: 'Memory decides whose messages count as important — nothing is auto-learned.',
        expected: 'Contact priority list.',
        result: 'Priority: College office, Mom, Courier.',
        screen: 'home',
      },
      {
        id: 3,
        name: 'Tool Selection',
        tool: 'CapabilityRegistry.match',
        params: { capabilities: 'app.launch, sms.read, text.summarize', permission: 'user_granted' },
        reason: 'Reading SMS needs an explicitly granted messaging permission.',
        expected: 'Launch + read + summarize chain.',
        result: '3 tools matched. SMS permission: granted.',
        screen: 'home',
      },
      {
        id: 4,
        name: 'Workflow Planning',
        tool: 'TaskPlanner.plan',
        params: { steps: '3', depends_on: 'sequential' },
        reason: 'Summaries depend on successfully reading the thread list.',
        expected: 'launch → read → summarize plan.',
        result: 'Plan ready: open Messages → read unread → summarize top 3.',
        screen: 'home',
      },
      {
        id: 5,
        name: 'Tool Execution',
        tool: 'AndroidExecutor.launchApp("Messages")',
        params: { app: 'Messages', target: 'unread_view' },
        reason: 'The unread view avoids touching already-read conversations.',
        expected: 'Unread thread list visible.',
        result: 'Messages app opened; 6 unread threads.',
        screen: 'messages',
        screenFocus: 'unread message list',
      },
      {
        id: 6,
        name: 'Observation',
        tool: 'ScreenObserver.snapshot',
        params: { region: 'thread_list', filter: 'priority_contacts' },
        reason: 'Observes real screen content so ranking uses what is actually visible.',
        expected: 'Threads from priority contacts identified.',
        result: '3 priority threads selected for summary.',
        screen: 'messages',
        screenFocus: 'three highlighted priority threads',
      },
      {
        id: 7,
        name: 'Verification & Response',
        tool: 'Verifier.check + Speaker.say',
        params: { postcondition: 'summaries >= 3', output: 'speech, current_language' },
        reason: 'Enough summaries were produced to satisfy the postcondition.',
        expected: 'Spoken summary of important messages.',
        result: 'Postcondition passed. Response spoken.',
        screen: 'messages',
        screenFocus: 'summary ready badge',
      },
    ],
  },
];

export const failureInjection = {
  /** 0-based index of the step that fails when the user triggers the demo. */
  taskStepIndex: { shopping: 5, assignment: 5, messages: 5 } as Record<string, number>,
  failReasons: {
    shopping:
      'Tool call failed: the search box did not receive focus — the app showed a “Session expired, please sign in” dialog instead of the expected screen.',
    assignment:
      'Tool call failed: the PDF could not be opened — a “Sign in to College Drive” dialog appeared instead of the document view.',
    messages:
      'Tool call failed: the unread list did not load — a “Session expired, please sign in” dialog blocked the message list.',
  } as Record<string, string>,
  observation:
    'ScreenObserver: state changed. A sign-in dialog is now blocking the target element, so the original step can no longer run.',
  replan: {
    name: 'Replanning',
    tool: 'TaskPlanner.revisePlan',
    reason: 'Observation shows a blocking dialog; the remaining plan must be regenerated, not replayed.',
    expected: 'A new plan that first closes the dialog.',
    result: 'New plan: dismiss dialog via saved credential → retry the failed step → continue.',
    params: { cause: 'sign_in_dialog', strategy: 'observe_state_and_regenerate' },
  },
  recovery: {
    name: 'Tool Execution (recovery)',
    tool: 'AndroidExecutor.tap("Use saved account")',
    params: { element: 'sign_in_dialog_button', strategy: 'user_stored_credential' },
    reason: 'The dialog offers a saved-account shortcut; tapping it restores the expected state.',
    expected: 'Dialog dismissed, target element reachable again.',
    result: 'Signed in with the saved account. Dialog dismissed.',
  },
  retry: {
    name: 'Tool Execution (retry)',
    reason: 'Original goal unchanged; the failed step is retried on the restored screen.',
    result: 'Step succeeded on retry — the plan continues from here.',
    paramsExtra: { retry: '2' },
  },
};
