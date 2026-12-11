import { motion, useScroll, useSpring } from 'framer-motion';
import Navigation from './components/landing/Navigation';
import HeroSection from './components/landing/HeroSection';
import FeaturesSection from './components/landing/FeaturesSection';
import HowItWorksSection from './components/landing/HowItWorksSection';
import ChannelsSection from './components/landing/ChannelsSection';
import TestimonialsSection from './components/landing/TestimonialsSection';
import PricingSection from './components/landing/PricingSection';
import FAQSection from './components/landing/FAQSection';
import FinalCallToAction from './components/landing/FinalCallToAction';
import Footer from './components/landing/Footer';

export default function App() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    mass: 0.18,
  });

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-400"
      />

      <Navigation />

      <main className="relative flex flex-col gap-0">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ChannelsSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
        <FinalCallToAction />
      </main>

      <Footer />
    </div>
  );
}
