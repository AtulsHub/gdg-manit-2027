import {
  mediaConfig,
  navigationConfig,
  projectsConfig,
  speakersConfig,
  sponsorsConfig,
} from "@/config";
import { getLiveCmsBundle } from "@/lib/cms-store";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { CountdownSection } from "@/components/sections/CountdownSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhyAttendSection } from "@/components/sections/WhyAttendSection";
import { LearningJourneySection } from "@/components/sections/LearningJourneySection";
import { WorkshopExperienceSection } from "@/components/sections/WorkshopExperienceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SpeakersSection } from "@/components/sections/SpeakersSection";
import { ScheduleSection } from "@/components/sections/ScheduleSection";
import { WhoShouldAttendSection } from "@/components/sections/WhoShouldAttendSection";
import { BeforeYouComeSection } from "@/components/sections/BeforeYouComeSection";
import { RegistrationSection } from "@/components/sections/RegistrationSection";
import { SponsorsSection } from "@/components/sections/SponsorsSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { FaqSection } from "@/components/sections/FaqSection";
import { VenueContactSection } from "@/components/sections/VenueContactSection";
import { Footer } from "@/components/sections/Footer";
import { FloatingMascot } from "@/components/mascot/FloatingMascot";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const cms = getLiveCmsBundle();

  return (
    <>
      <ScrollProgress />
      <Navbar event={cms.event} items={navigationConfig} />
      <main id="main-content">
        <HeroSection event={cms.event} />
        <CountdownSection event={cms.event} />
        <AboutSection />
        <WhyAttendSection />
        <LearningJourneySection topics={cms.topics} />
        <WorkshopExperienceSection />
        <ProjectsSection projects={projectsConfig} />
        <SpeakersSection speakers={speakersConfig} />
        <ScheduleSection items={cms.schedule} />
        <WhoShouldAttendSection prerequisites={cms.event.prerequisites} />
        <BeforeYouComeSection items={cms.event.beforeYouCome} />
        <RegistrationSection event={cms.event} />
        <SponsorsSection sponsors={sponsorsConfig} />
        <GallerySection photos={mediaConfig.gallery} />
        <FaqSection items={cms.faqs} />
        <VenueContactSection event={cms.event} />
      </main>
      <Footer event={cms.event} navigation={navigationConfig} />
      <FloatingMascot />
    </>
  );
}
