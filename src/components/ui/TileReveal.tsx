import React, { useEffect, useRef, useState } from 'react';

export interface SkillItem {
  id: string;
  name: string;
  level: string;
  percentage: number;
  desc: string;
}

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    id: "skill-01",
    name: "AI Agents & Multi-Agent Swarms",
    level: "95%",
    percentage: 95,
    desc: "Autonomous execution loops, agentic state machines, self-correction algorithms, and tool delegation."
  },
  {
    id: "skill-02",
    name: "n8n Workflow Automation",
    level: "96%",
    percentage: 96,
    desc: "Industrial webhook pipelines, asynchronous queue management, conditional error catchers, and API integrations."
  },
  {
    id: "skill-03",
    name: "Model Context Protocol (MCP)",
    level: "92%",
    percentage: 92,
    desc: "Client/Server architecture enabling LLMs to safely read environments, query databases, and trigger verified actions."
  },
  {
    id: "skill-04",
    name: "RAG Knowledge Systems",
    level: "90%",
    percentage: 90,
    desc: "Vector chunking strategies, hybrid keyword + dense semantic search, embedding index optimization, and hallucination bounds."
  },
  {
    id: "skill-05",
    name: "Smart Voice Agents",
    level: "88%",
    percentage: 88,
    desc: "Real-time conversational streaming, sub-second speech-to-text / text-to-speech audio synthesis with natural interruptions."
  },
  {
    id: "skill-06",
    name: "Generative AI Ecosystem",
    level: "95%",
    percentage: 95,
    desc: "Deep model ergonomics (Claude, GPT, Gemini, Llama), context caching, token economy budgeting, and temperature tuning."
  },
  {
    id: "skill-07",
    name: "Prompt Engineering",
    level: "94%",
    percentage: 94,
    desc: "Few-shot conditioning, structured JSON schema outputs, chain-of-thought routing, and metaprompt frameworks."
  },
  {
    id: "skill-08",
    name: "Python Automation",
    level: "88%",
    percentage: 88,
    desc: "Asynchronous scripting, FastAPI endpoints, automated testing harness, and rapid visual data manipulation."
  },
  {
    id: "skill-09",
    name: "AI Product Building",
    level: "92%",
    percentage: 92,
    desc: "Zero-to-one MVP scoping, UX design for probabilistic AI outputs, defensible technical moats, and deployment velocity."
  },
  {
    id: "skill-10",
    name: "AI Image & Video Generation",
    level: "90%",
    percentage: 90,
    desc: "Diffusion pipelines (Midjourney, Flux), AI video production, storyboard composition, and brand aesthetic direction."
  }
];

export interface TileRevealProps {
  /** Skills to render as the tiles (defaults to the 10 verified competencies from Photo 2) */
  skills?: SkillItem[];
  /** Optional custom CSS classes */
  className?: string;
}

export const TileReveal: React.FC<TileRevealProps> = ({
  skills = DEFAULT_SKILLS,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vh = window.innerHeight;

      const enterStart = vh * 0.95;
      const enterEnd = vh * 0.22;
      const totalDist = enterStart - enterEnd;
      const currentDist = enterStart - rect.top;

      targetProgress.current = Math.max(0, Math.min(1, currentDist / totalDist));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();

    let animId: number;
    const tick = () => {
      currentProgress.current += (targetProgress.current - currentProgress.current) * 0.10;
      setProgress(currentProgress.current);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-24 relative ${className}`}
    >
      {skills.map((skill, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);

        const enterFromTop = col % 2 === 1;
        const flightDistance = enterFromTop ? -320 : 320;
        const flightRotation = enterFromTop ? 3.0 : -3.0;

        const delay = col * 0.07 + row * 0.05;
        const cardProgress = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
        const ease = 1 - Math.pow(1 - cardProgress, 3);

        const currentY = (1 - ease) * flightDistance;
        const currentRot = (1 - ease) * flightRotation;
        const opacity = Math.min(1, ease * 1.6);

        const barProgress = Math.max(0, (cardProgress - 0.40) / 0.60);
        const currentBarWidth = `${(barProgress * skill.percentage).toFixed(1)}%`;

        return (
          <div
            key={skill.id}
            className="bg-[#0d0e12] border border-white/10 rounded-lg p-5 flex flex-col justify-between min-h-[140px] transition-colors duration-200 hover:border-white/30 hover:bg-[#121319]"
            style={{
              transform: `translate3d(0, ${currentY.toFixed(2)}px, 0) rotate(${currentRot.toFixed(2)}deg)`,
              opacity: opacity.toFixed(3),
              willChange: 'transform, opacity',
            }}
          >
            <div>
              <div className="flex justify-between items-baseline gap-2 mb-3">
                <span className="font-semibold text-white text-[15.5px] leading-tight tracking-tight">
                  {skill.name}
                </span>
                <span className="font-mono text-[#8e8e93] text-xs font-medium whitespace-nowrap">
                  {skill.level}
                </span>
              </div>
              <div className="w-full h-[2px] bg-white/10 mb-3.5 relative overflow-hidden rounded-full">
                <div
                  className="h-full bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)] transition-[width] duration-150"
                  style={{ width: currentBarWidth }}
                />
              </div>
            </div>
            <p className="text-[#8e8e93] text-[13px] leading-relaxed m-0">
              {skill.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default TileReveal;
