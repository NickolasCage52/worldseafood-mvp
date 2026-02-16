import { Nav } from '@/components/Nav';
import { Hero } from '@/components/Hero';
import { ProblemSection } from '@/components/ProblemSection';
import { HowItWorks } from '@/components/HowItWorks';
import { RequirementsSection } from '@/components/RequirementsSection';
import { DemoSection } from '@/components/DemoSection';
import { TimelineSection } from '@/components/TimelineSection';
import { TariffsSection } from '@/components/TariffsSection';
import { GuaranteesSection } from '@/components/GuaranteesSection';
import { FaqSection } from '@/components/FaqSection';
import { WhyUsSection } from '@/components/WhyUsSection';
import { CompetitorsSection } from '@/components/CompetitorsSection';
import { FinalCtaSection } from '@/components/FinalCtaSection';

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ProblemSection />
        <HowItWorks />
        <RequirementsSection />
        <DemoSection />
        <TimelineSection />
        <TariffsSection />
        <GuaranteesSection />
        <FaqSection />
        <WhyUsSection />
        <CompetitorsSection />
        <FinalCtaSection />
      </main>
    </>
  );
}
