export type NavLink = { label: string; href: string };

export const siteConfig = {
  brand: {
    name: 'AVA',
    longName: 'Autonomous Virtual Assistant',
    tagline: 'Your Phone. Your Voice. Your Freedom.',
  },
  hero: {
    heading: 'Your Phone. Your Voice. Your Freedom.',
    subheading:
      'Meet AVA — an offline-first AI accessibility agent that transforms how people interact with smartphones. Speak naturally, express your goals and let your phone take care of the steps.',
    notice:
      'This is an interactive proof-of-concept demonstration. The complete AVA experience is available through our Android application.',
    statusLabel: 'OFFLINE-FIRST • ACCESSIBILITY-FOCUSED • LOCAL AI',
  },
  links: {
    // Configure the download and media destinations here.
    androidApp: 'https://github.com/DILIP-KANNAN/AVA-Operating-layer/releases/download/v0.1.0/AVA-v0.1.0-release.apk',
    demoVideo: 'https://www.youtube.com/watch?v=demo-placeholder',
    demoVideoEmbed: '', // Optional: if set, the video opens in an in-page modal.
    github: 'https://github.com/DILIP-KANNAN/AVA-Operating-layer',
    researchPaper: '/AVA-HOTMOBILE.pdf',
    architectureDoc: '#',
    implementationDoc: '#',
    linguisticModuleEval: '#',
    contactEmail: 'team@ava-project.example.org',
  },
  nav: [
    { label: 'Home', href: '#home' },
    { label: 'Live Demo', href: '#demo' },
    { label: 'Architecture', href: '#architecture' },
    { label: 'Research', href: '#research' },
    { label: 'Privacy', href: '#privacy' },
    { label: 'Download', href: '#download' },
  ] as NavLink[],
  footer: {
    identity:
      'AVA — Autonomous Virtual Assistant. A research-backed Android agent that runs on your device.',
    team: [
      { name: 'Team Member One', role: 'Systems & Planning' },
      { name: 'Team Member Two', role: 'Linguistics & UX' },
      { name: 'Team Member Three', role: 'Execution & Recovery' },
      { name: 'Team Member Four', role: 'Research & Evaluation' },
    ],
    contact: 'team@ava-project.example.org',
    disclaimer:
      'This website is a simulation for demonstration purposes only. It does not access any operating system, files or applications. AVA is a research prototype and makes no absolute security or privacy guarantees.',
  },
} as const;
