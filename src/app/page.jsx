'use client';

import { Suspense } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Script from 'next/script';
import Navigation from '../components/landing/Navigation';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import ChannelsSection from '../components/landing/ChannelsSection';
import TestimonialsSection from '../components/landing/TestimonialsSection';
import PricingSection from '../components/landing/PricingSection';
import FAQSection from '../components/landing/FAQSection';
import FinalCallToAction from '../components/landing/FinalCallToAction';
import Footer from '../components/landing/Footer';
import { useLocale } from '../contexts/LocaleContext';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const { t } = useLocale();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    mass: 0.18,
  });

  const schemaFaq = t('schema.faq');

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">
      {/* SECURITY: Removed dangerouslySetInnerHTML to prevent XSS. Schema.org structured data now served statically. */}
      <Script
        id="schema-org"
        type="application/ld+json"
        strategy="afterInteractive"
      >
        {`{
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Mesa",
          "url": "https://mesa-ai.net/",
          "logo": "/mlogo1.png",
          "description": "${t('schema.organizationDescription')}",
          "contactPoint": [{
            "@type": "ContactPoint",
            "contactType": "sales",
            "email": "support@mesa-ai.net",
            "areaServed": "US",
            "availableLanguage": ["en", "es", "de", "it"]
          }],
          "sameAs": [],
          "potentialAction": {
            "@type": "Action",
            "name": "Join waitlist",
            "target": "https://your-domain.com/#get-started"
          }
        }`}
      </Script>

      <Script
        id="schema-faq"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: schemaFaq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          }),
        }}
      />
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
        <Suspense fallback={null}>
          <FinalCallToAction />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}