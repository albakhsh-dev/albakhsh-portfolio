export interface TimelineMilestone {
  id: string;
  month: string;
  year: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  highlights: string[];
  associatedCertIds: string[];
  color: string;
}

export const TIMELINE_DATA: TimelineMilestone[] = [
  {
    id: 'milestone-apr-2026',
    month: 'APR',
    year: '2026',
    title: 'Python Using AI Workshop',
    subtitle: 'The Algorithmic Ignition',
    badge: 'AI for Techies',
    description: 'Initiated accelerated coding path. Mastered leveraging AI for lightning-fast Python visual scripts, algorithmic reasoning, and near-instant automated debugging.',
    highlights: [
      'Interactive visual code generation in minutes',
      'Automated error parsing & debug cycles in seconds',
      'Foundation for asynchronous scripting & API consumption'
    ],
    associatedCertIds: ['cert-python-ai'],
    color: '#CCFF00',
  },
  {
    id: 'milestone-may-2026',
    month: 'MAY',
    year: '2026',
    title: 'AI Tools & ChatGPT Mastery',
    subtitle: '10x Workflow Acceleration',
    badge: 'be10x Executive',
    description: 'Scaled workflow velocity by an order of magnitude. Formulated prompt engineering patterns that collapsed traditional multi-hour analytical workflows into sub-30 minute iterations.',
    highlights: [
      'Presentations and strategic decks generated in <5 min',
      'Complex dataset extraction & analysis in <30 min',
      'Deep integration of LLM reasoning into daily development loops'
    ],
    associatedCertIds: ['cert-ai-tools-chatgpt'],
    color: '#00F0FF',
  },
  {
    id: 'milestone-jun-2026',
    month: 'JUN',
    year: '2026',
    title: 'Foundations, Products & AI Agents',
    subtitle: 'Autonomous Systems & n8n Engineering',
    badge: 'be10x Phase 1 Mastery (ISO / DPIIT)',
    description: 'Deep institutional acceleration with IIT Kharagpur mentors. Transitioned from prompt user to AI systems builder — architecting n8n automations, autonomous AI Employees, real-time Voice Agents, and RAG knowledge bases.',
    highlights: [
      'Certified AI Foundations & Tools Specialist (Jun 11)',
      'Phase 1.2: Built and commercialized AI products (Jun 11)',
      'Phase 1.3: Autonomous multi-agent pipelines with n8n & MCP (Jun 11)'
    ],
    associatedCertIds: ['cert-ai-foundations-tools', 'cert-build-products-business', 'cert-ai-agents-automation'],
    color: '#00F0FF',
  },
  {
    id: 'milestone-jul-2026',
    month: 'JUL',
    year: '2026',
    title: 'Product, Analytics, Leadership & Capstone',
    subtitle: 'Full-Stack AI Generalist Mastery',
    badge: 'Flagship Capstone Completion',
    description: 'Culmination of the AI Career Accelerator. Mastered enterprise AI data analytics (Excel + Power BI), AI strategy and executive branding, completed the agentic career pipeline, and engineered the end-to-end Capstone Project.',
    highlights: [
      'Certified AI Product Development Professional (Jul 3)',
      'Certified AI Data Analytics Specialist (Excel & Power BI) (Jul 29)',
      'Career Readiness & Agentic Job Pipeline (Jul 29)',
      'Certified in AI Strategy, Branding & Leadership (Jul 29)',
      'Mastery Capstone: Production autonomous multi-agent system deployed (Jul 29)'
    ],
    associatedCertIds: [
      'cert-product-dev-pro',
      'cert-data-analytics-specialist',
      'cert-career-readiness',
      'cert-strategy-branding-leadership',
      'cert-capstone-project'
    ],
    color: '#CCFF00',
  },
];
