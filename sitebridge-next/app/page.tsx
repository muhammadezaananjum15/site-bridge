import Link from 'next/link';
import {
  AudienceSections,
  ConstructionHero,
  CustomerStories,
  HowItWorks,
  PlatformCapabilities,
  ProductCarousel,
  SiteMission,
  StickyFeatureStory,
  TrustMarquee,
  WorkflowShowcase,
} from '../components/landing-experience';
import { MotionPage } from '../components/motion-page';

export default function Home() {
  return (
    <MotionPage>
      {/* 1. Restored Building-Style Construction Hero */}
      <ConstructionHero />

      {/* 2. Draggable, Auto-Scrolling Product Screenshot Carousel */}
      <ProductCarousel />

      {/* 3. Kinetic Scroll Reveal Mission Statement */}
      <SiteMission />

      {/* 4. Featured Large Workflow Cards with Hover Zoom */}
      <WorkflowShowcase />

      {/* 5. Three-Column Numbered Story with Sticky Preview */}
      <StickyFeatureStory />

      {/* 6. Core Connected Capabilities */}
      <PlatformCapabilities />

      {/* 7. Four-Step Progress Sequence with Scroll-Fill Indicator */}
      <HowItWorks />

      {/* 8. Studio Field Scenarios & Customer Stories */}
      <CustomerStories />

      {/* 9. Seamless Looping Trust Marquee */}
      <TrustMarquee />

      {/* 10. Audience Workflow Sections (Contractor vs. Laborer) */}
      <AudienceSections />

      {/* 11. High-Impact Studio Conversion Section */}
      <section className="closing-cta" id="get-started">
        <span>YOUR NEXT PROJECT DESERVES A CLEARER VIEW</span>
        <h2>
          Ready to run your
          <br />
          site <i>smarter?</i>
        </h2>
        <p>
          Start with the work you do every day. Keep your project, crew, and next
          opportunity in view.
        </p>
        <Link href="/signup">
          Create an account <b>↗</b>
        </Link>
      </section>
    </MotionPage>
  );
}
