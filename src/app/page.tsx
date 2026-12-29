import { navigationConfig, speakersConfig } from "@/config";
import { getLiveCmsBundle } from "@/lib/cms-store";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { CountdownSection } from "@/components/sections/CountdownSection";
import { PromptToActionSection } from "@/components/sections/PromptToActionSection";
import { EventActivitiesSection } from "@/components/sections/EventActivitiesSection";
import { SpeakersSection } from "@/components/sections/SpeakersSection";
import { ScheduleSection } from "@/components/sections/ScheduleSection";
import { WhoShouldAttendSection } from "@/components/sections/WhoShouldAttendSection";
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
        <PromptToActionSection />
        <EventActivitiesSection />
        <SpeakersSection speakers={speakersConfig} />
        <ScheduleSection items={cms.schedule} />
        <WhoShouldAttendSection prerequisites={cms.event.prerequisites} />
        <FaqSection items={cms.faqs} />
        <VenueContactSection event={cms.event} />
      </main>
      <Footer event={cms.event} navigation={navigationConfig} />
      <FloatingMascot />
    </>
  );
}
