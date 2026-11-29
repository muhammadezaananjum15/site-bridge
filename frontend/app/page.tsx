import {
  AudienceSections,
  ConstructionHero,
  ContactSection,
  FAQSection,
  HowItWorks,
  PlatformCapabilities,
  SiteMission,
  TrustMarquee,
  WorkflowShowcase,
} from '../components/landing-experience';
import { MotionPage } from '../components/motion-page';

export default function Home() {
  return (
    <MotionPage>
      <ConstructionHero />
      <SiteMission />
      <PlatformCapabilities />
      <WorkflowShowcase />
      <HowItWorks />
      <TrustMarquee />
      <AudienceSections />
      <FAQSection />
      <ContactSection />
    </MotionPage>
  );
}
