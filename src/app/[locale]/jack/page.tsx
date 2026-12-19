import type { Metadata } from 'next';
import { Kanit } from 'next/font/google';
import './jack.css';
import { HeroSection } from '@/components/jack/HeroSection';
import { MarqueeSection } from '@/components/jack/MarqueeSection';
import { AboutSection } from '@/components/jack/AboutSection';
import { ServicesSection } from '@/components/jack/ServicesSection';
import { ProjectsSection } from '@/components/jack/ProjectsSection';

const kanit = Kanit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: {
    absolute: 'Jack -- 3D Creator',
  },
  description: 'A 3D creator driven by crafting striking and unforgettable projects.',
};

export default function JackPortfolioPage() {
  return (
    <main
      className={`${kanit.className} bg-[#0C0C0C] min-h-screen text-[#D7E2EA]`}
      style={{ overflowX: 'clip' }}
    >
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
    </main>
  );
}
