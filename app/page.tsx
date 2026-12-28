import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import MarqueeSection from '@/components/MarqueeSection';
import CategoriesSection from '@/components/CategoriesSection';
import LiveSlider from '@/components/LiveSlider';
import ProductsSection from '@/components/ProductsSection';
import VerticalMarquee from '@/components/VerticalMarquee';
import StatsSection from '@/components/StatsSection';
import AboutSection from '@/components/AboutSection';
import ServicesSection from '@/components/ServicesSection';
import FAQSection from '@/components/FAQSection';
import VideoSection from '@/components/VideoSection';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';

export default function Home() {
  return (
    <>
      <ScrollReveal />
      <Navbar />
      <main>
        <HeroSection />
        <MarqueeSection />
        <div id="new-arrivals">
          <ProductsSection filter="newArrival" title="New Arrivals" subtitle="Just Landed" />
        </div>
        <CategoriesSection />
        <VideoSection apiEndpoint="/api/category-video-section" />
        <div className="h-12" />
        <LiveSlider />
        <VerticalMarquee />
        <div id="featured">
          <ProductsSection filter="featured" title="Featured Products" subtitle="Editor's Pick" />
        </div>
        <StatsSection />
        <AboutSection />
        <ServicesSection />
        <FAQSection />
        <VideoSection />
      </main>
      <Footer />
    </>
  );
}
