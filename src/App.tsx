import React from 'react';
import { ShatterType } from './components/ui/ShatterType';
import { TileReveal } from './components/ui/TileReveal';
import { ArcCursor } from './components/ui/ArcCursor';
import { DollyGallery } from './components/ui/DollyGallery';

export const App: React.FC = () => {
  const sampleCerts = [
    {
      id: '01',
      title: 'Python Using AI Workshop',
      category: 'workshops',
      image: '/assets/certificates/01-python-workshop.png',
      badge: 'Verified Credential',
    },
    {
      id: '02',
      title: 'AI Tools & ChatGPT Workshop',
      category: 'workshops',
      image: '/assets/certificates/02-ai-tools-workshop.jpg',
      badge: 'Executive Workshop',
    },
    {
      id: '03',
      title: 'Certified AI Foundations & Tools Specialist',
      category: 'workshops',
      image: '/assets/certificates/03-ai-foundations.jpg',
      badge: 'Certificate of Mastery',
    },
    {
      id: '04',
      title: 'Phase 1.2: Build Products & Launch an AI Business',
      category: 'products',
      image: '/assets/certificates/04-build-products-business.jpg',
      badge: 'Certificate of Mastery',
    },
    {
      id: '05',
      title: 'Phase 1.3: AI Agents & Automation Systems',
      category: 'agents',
      image: '/assets/certificates/05-ai-agents-automation.jpg',
      badge: 'Certificate of Mastery',
    },
  ];

  return (
    <div className="min-h-screen bg-[#05060A] text-[#f4f1ea] flex flex-col items-center justify-center p-8 gap-12">
      <ArcCursor
        mode="glow"
        colors={['#e2e8f5', '#b0b8c8']}
        strands={3}
        length={0.35}
        bend={16}
        thickness={1.8}
        glow={20}
        crackle={0.75}
        speed={1.25}
      />
      {/* Shatter Type Hero Component */}
      <section className="text-center flex flex-col items-center">
        <div className="font-mono text-xs text-[#8d8b86] uppercase tracking-[0.2em] mb-4">
          AI Generalist · Agents · Automation · Products
        </div>

        <ShatterType
          text="ALBAKHSH"
          fontSize={108}
          blastRadius={190}
          crackRadius={290}
          shatterForce={28}
          autoReassembleDelay={3200}
        />
      </section>

      {/* Dolly Gallery 3D Depth Fly-Through */}
      <section className="w-full max-w-5xl mt-8">
        <div className="font-mono text-xs text-[#8d8b86] uppercase tracking-[0.2em] mb-4 text-center">
          Dolly 3D Fly-Through Gallery
        </div>
        <DollyGallery items={sampleCerts} />
      </section>

      {/* Skills Matrix Reveal Preview */}
      <section className="w-full max-w-5xl mt-12">
        <TileReveal />
      </section>
    </div>
  );
};

export default App;
