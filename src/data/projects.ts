import type { LucideIcon } from 'lucide-react';
import {
  Blocks,
  Users,
  Coins,
  Newspaper,
  Cpu,
  ScanFace,
  Eye,
  Send,
  Zap,
  Landmark,
} from 'lucide-react';

export type ProjectCategory = 'web' | 'ai' | 'systems';

export interface Project {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind gradient classes for the card banner. */
  accent: string;
  tools: string[];
  category: ProjectCategory;
  featured?: boolean;
  liveUrl?: string;
  sourceUrl: string;
}

const GITHUB = 'https://github.com/DevSurafel';

export const projects: Project[] = [
  {
    id: 'defilance',
    title: 'DeFiLance: Decentralized Freelance Marketplace',
    description:
      'Full-stack freelance marketplace with smart-contract escrow payments, real-time chat, social media account trading, credential verification and Telegram bot integration. Job posting, bidding, milestone payments, dispute resolution and admin dashboards.',
    icon: Blocks,
    accent: 'from-violet-600 via-indigo-600 to-blue-600',
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Solidity', 'Hardhat', 'Ethers.js', 'Polygon'],
    category: 'web',
    featured: true,
    liveUrl: 'https://de-fi-lance-beta.vercel.app',
    sourceUrl: `${GITHUB}/decentralized-marketplace`,
  },
  {
    id: 'deepfake',
    title: 'Deepfake Detection (Published Research)',
    description:
      'CNN-based deepfake video detection using physiological eye-blink patterns: dlib facial landmarks, eye aspect ratio (EAR) features and depthwise separable convolutions, evaluated on FaceForensics++. Streamlit app with per-frame results and CSV export.',
    icon: ScanFace,
    accent: 'from-rose-600 via-pink-600 to-fuchsia-600',
    tools: ['Python', 'TensorFlow/Keras', 'OpenCV', 'dlib', 'Streamlit'],
    category: 'ai',
    featured: true,
    sourceUrl: `${GITHUB}/deepfake-detector`,
  },
  {
    id: 'fake-news',
    title: 'Fake News Detection System',
    description:
      'End-to-end ML pipeline for fake news classification using TF-IDF features, speaker credibility metrics, Random Forest and RoBERTa models, served in real time through a FastAPI API and a browser extension.',
    icon: Newspaper,
    accent: 'from-amber-500 via-orange-600 to-red-600',
    tools: ['Python', 'scikit-learn', 'PyTorch', 'RoBERTa', 'FastAPI', 'Docker'],
    category: 'ai',
    featured: true,
    sourceUrl: `${GITHUB}/fake-news-detector`,
  },
  {
    id: 'code-together',
    title: 'CodeTogether: Collaborative Editor',
    description:
      'Real-time multi-user coding environment with live code sync, multi-language execution, an integrated terminal, teacher-mode editor locking and a doubt chat system.',
    icon: Users,
    accent: 'from-sky-500 via-cyan-600 to-teal-600',
    tools: ['React', 'Node.js', 'Express', 'Socket.IO', 'CodeMirror', 'Judge0 API'],
    category: 'web',
    sourceUrl: `${GITHUB}/code-together`,
  },
  {
    id: 'digital-birr',
    title: 'Digital Birr: Telegram Tap Game',
    description:
      'Tap-to-earn Telegram Mini App with an energy system, rank levels, tasks, referral rewards, leaderboards and an upgradeable boost economy.',
    icon: Coins,
    accent: 'from-emerald-500 via-green-600 to-teal-700',
    tools: ['React', 'Firebase Firestore', 'Telegram Web App API', 'Netlify Functions', 'Telegraf.js'],
    category: 'web',
    sourceUrl: `${GITHUB}/digital-birr`,
  },
  {
    id: 'cpu-scheduler',
    title: 'CPU Scheduling Simulator',
    description:
      'Interactive educational tool that visualizes CPU scheduling algorithms with queue animations, step-by-step execution controls and performance metrics.',
    icon: Cpu,
    accent: 'from-slate-600 via-slate-700 to-zinc-800',
    tools: ['Java', 'JavaFX', 'JFoenix'],
    category: 'systems',
    sourceUrl: `${GITHUB}/os-scheduling-simulator`,
  },
  {
    id: 'eye-blink',
    title: 'Blink + Gesture Control',
    description:
      'Hands-free webcam control: a double blink takes a screenshot and a three-finger gesture starts or stops screen recording, using real-time face mesh and hand landmark tracking.',
    icon: Eye,
    accent: 'from-blue-600 via-indigo-700 to-purple-700',
    tools: ['Python', 'MediaPipe', 'OpenCV', 'PyAutoGUI'],
    category: 'ai',
    sourceUrl: `${GITHUB}/eye-blink-screenshot`,
  },
  {
    id: 'invite-tracker',
    title: 'Telegram Invite Tracker Bot',
    description:
      'Telegram bot that tracks member invitations per user with unique referral codes, reward balances, progress buttons and withdrawal milestones.',
    icon: Send,
    accent: 'from-cyan-500 via-sky-600 to-blue-700',
    tools: ['Python', 'python-telegram-bot', 'Pyrogram', 'Firebase', 'Flask'],
    category: 'systems',
    sourceUrl: `${GITHUB}/telegram-invite-tracker`,
  },
  {
    id: 'hft-sniper',
    title: 'HFT Token Listing Bot',
    description:
      'Low-latency Rust bot that watches the Bitget exchange for a specific token listing and fires a market sell order as soon as trading opens.',
    icon: Zap,
    accent: 'from-yellow-500 via-amber-600 to-orange-700',
    tools: ['Rust', 'Tokio', 'WebSockets', 'reqwest'],
    category: 'systems',
    sourceUrl: `${GITHUB}/hft-token-sniper`,
  },
  {
    id: 'bank-app',
    title: 'Simple Bank Application',
    description:
      'Console banking app in core Java: check balance, deposit, withdraw, transfer funds, transaction history and account details.',
    icon: Landmark,
    accent: 'from-stone-500 via-stone-600 to-neutral-700',
    tools: ['Java'],
    category: 'systems',
    sourceUrl: `${GITHUB}/simple-bank-application`,
  },
];

export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'systems', label: 'Systems & Bots' },
];
