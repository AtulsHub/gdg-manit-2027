import {
  eventConfig,
  faqsConfig,
  mediaConfig,
  navigationConfig,
  projectsConfig,
  scheduleConfig,
  speakersConfig,
  sponsorsConfig,
  topicsConfig,
} from "@/config";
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

export default function HomePage() {
  return (
    <>
      <ScrollProgress />
      <Navbar event={eventConfig} items={navigationConfig} />
      <main id="main-content">
        <HeroSection event={eventConfig} />
        <CountdownSection event={eventConfig} />
        <AboutSection />
        <WhyAttendSection />
        <LearningJourneySection topics={topicsConfig} />
        <WorkshopExperienceSection />
        <ProjectsSection projects={projectsConfig} />
        <SpeakersSection speakers={speakersConfig} />
        <ScheduleSection items={scheduleConfig} />
        <WhoShouldAttendSection prerequisites={eventConfig.prerequisites} />
        <BeforeYouComeSection items={eventConfig.beforeYouCome} />
        <RegistrationSection event={eventConfig} />
        <SponsorsSection sponsors={sponsorsConfig} />
        <GallerySection photos={mediaConfig.gallery} />
        <FaqSection items={faqsConfig} />
        <VenueContactSection event={eventConfig} />
      </main>
      <Footer event={eventConfig} navigation={navigationConfig} />
    </>
  );
}
