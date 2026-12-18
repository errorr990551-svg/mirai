import { useEffect } from 'react';
import { updateMeta, injectOrganizationSchema } from '../utils/seo';
import HeroSection from './HeroSection';
import AboutSection from './AboutSection';
import HomeProductSections from './HomeProductSections';
import HomeSemiconductorSection from './HomeSemiconductorSection';
import IndustriesSection from './IndustriesSection';
import HomeQualityAndDelivery from './HomeQualityAndDelivery';
import FAQSection from './FAQSection';
import HomeContactSection from './HomeContactSection';

// The home page loads as its own file, so other pages do not download its sections.
export default function HomePage() {
  useEffect(() => {
    updateMeta(
      'Electronic Components Distributor India | Mirai Tech',
      'Authorized electronic components distributor in Mumbai since 1999. Genuine ICs, MOSFETs, microcontrollers & passives with CoC, GST bill & pan-India delivery.',
      'electronic components distributor India, semiconductor distributor Mumbai, buy electronic components India',
      'Mirai Technologies',
      'Mirai Technologies'
    );
    injectOrganizationSchema();
  }, []);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <HomeProductSections />
      <HomeSemiconductorSection />
      <IndustriesSection />
      <HomeQualityAndDelivery />
      <FAQSection />
      <HomeContactSection />
    </>
  );
}
