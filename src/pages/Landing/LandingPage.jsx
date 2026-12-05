import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from './sections/HeroSection.jsx';
import CategoriesSection from './sections/CategoriesSection.jsx';
import HowItWorksSection from './sections/HowItWorksSection.jsx';
import ProvidersSection from './sections/ProvidersSection.jsx';
import CtaSection from './sections/CtaSection.jsx';
import { CommunityHighlights, CompaniesSection, RewardsPromo, RoadsideBanner } from './sections/ExpansionSections.jsx';

// 01 Landing - Desktop / M01 Landing - Mobile
export default function LandingPage() {
  const { hash } = useLocation();

  // Header/footer link "كيف تعمل المنصة" → /#how-it-works
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <HowItWorksSection />
      <ProvidersSection />
      <CompaniesSection />
      <RoadsideBanner />
      <RewardsPromo />
      <CommunityHighlights />
      <CtaSection />
    </>
  );
}
