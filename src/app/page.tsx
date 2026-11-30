import BottomDock from "@/components/layout/BottomDock";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import AICapabilities from "@/components/sections/AICapabilities";
import SkillsMatrix from "@/components/sections/SkillsMatrix";
import ExperienceTimeline from "@/components/sections/ExperienceTimeline";
import AchievementsGrid from "@/components/sections/AchievementsGrid";
import ContactSection from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-porcelain text-ink flex flex-col relative">
      <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
        <HeroSection />
        <FeaturedProjects />
        <AICapabilities />
        <SkillsMatrix />
        <ExperienceTimeline />
        <AchievementsGrid />
        <ContactSection />
      </main>
      <Footer />
      <BottomDock />
    </div>
  );
}
