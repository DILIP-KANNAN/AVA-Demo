import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/layout/Hero';
import { Marquee } from '@/components/layout/Marquee';
import { DemoSection } from '@/components/demo/DemoSection';
import { ModulesSection } from '@/components/sections/ModulesSection';
import { ResearchSection } from '@/components/sections/ResearchSection';
import { PrivacySection } from '@/components/sections/PrivacySection';
import { ShowcaseSection, Footer } from '@/components/sections/ShowcaseSection';
import { DownloadToast } from '@/components/layout/DownloadToast';
import { useDemoEngine } from '@/hooks/useDemoEngine';

function App() {
  const engine = useDemoEngine();

  return (
    <div className="min-h-screen bg-cream-50">
      <a
        href="#demo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border-[3px] focus:border-navy focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold"
      >
        Skip to live demo
      </a>
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <DemoSection engine={engine} />
        <ModulesSection />
        <ResearchSection />
        <PrivacySection />
        <ShowcaseSection />
      </main>
      <Footer />
      <DownloadToast />
    </div>
  );
}

export default App;
