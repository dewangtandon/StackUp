import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import {
  Home,
  Star,
  BarChart2,
  User,
  Moon,
  Wallet,
  Sun,
  ArrowLeft,
  Zap,
  Check,
  Send,
  Bot,
} from 'lucide-react';

const THEMES = {
  dark: {
    bg: '#0B0F1A',
    surface1: '#151B2E',
    surface2: '#1C2440',
    border: '#252D45',
    textPrimary: '#ECF0F9',
    textMuted: '#7A89A8',
    accent: '#6C5CE7',
    green: '#00CFA3',
    yellow: '#F5C842',
    red: '#FF6161',
  },
  light: {
    bg: '#EEEDF7',
    surface1: '#FFFFFF',
    surface2: '#F4F3FF',
    border: '#DDD9F5',
    textPrimary: '#14112B',
    textMuted: '#6B6890',
    accent: '#5B4FD4',
    green: '#009977',
    yellow: '#B8890A',
    red: '#D44040',
  },
};

const PRODUCTS = {
  liquid: {
    name: 'Liquid Fund',
    return: 7.0,
    risk: 'Very Low',
    horizon: 'Any',
    withdrawal: 'T+1 (next day)',
    color: 'var(--green)',
  },
  gold: {
    name: 'Gold SGB',
    return: 10.5,
    risk: 'Low',
    horizon: '5+ years',
    withdrawal: 'After 5 years',
    color: 'var(--yellow)',
  },
  tbill: {
    name: 'T-Bills',
    return: 6.9,
    risk: 'Zero',
    horizon: '3–12 months',
    withdrawal: 'On maturity',
    color: 'var(--text-muted)',
  },
  nifty: {
    name: 'Nifty 50 SIP',
    return: 12.0,
    risk: 'Medium',
    horizon: '1+ year',
    withdrawal: 'T+3',
    color: 'var(--accent)',
  },
};

const APP_DATA = {
  zupee: {
    name: 'Zupee',
    brandColor: '#F5C842',
    idle: 340,
    desc: 'Ludo & card games',
    letter: 'Z',
  },
  winzo: {
    name: 'WinZo',
    brandColor: '#FF6C6C',
    idle: 180,
    desc: 'Multi-game platform',
    letter: 'W',
  },
};

export default function StackUp() {
  const [theme, setTheme] = useState('dark');
  const [screen, setScreen] = useState('splash');
  const [linkedApps, setLinkedApps] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [investmentProfile, setInvestmentProfile] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [withdrawStep, setWithdrawStep] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const [portfolioBalance, setPortfolioBalance] = useState(2547.20);
  const [walletBalance, setWalletBalance] = useState(0.00);

  const totalIdle = linkedApps.reduce(
    (sum, app) => sum + APP_DATA[app].idle,
    0
  );
  const dailyEarn = ((totalIdle * 0.07) / 365).toFixed(2);

  const toggleTheme = () =>
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const enableDemoMode = () => {
    setDemoMode(true);
    setLinkedApps(['zupee', 'winzo']);
    setInvestmentProfile('moderate');
    setScreen('home');
  };

  const ThemeStyles = () => {
    const t = THEMES[theme];
    return (
      <style>{`
        .stackup-app {
          --bg: ${t.bg};
          --surface1: ${t.surface1};
          --surface2: ${t.surface2};
          --border: ${t.border};
          --text-primary: ${t.textPrimary};
          --text-muted: ${t.textMuted};
          --accent: ${t.accent};
          --green: ${t.green};
          --yellow: ${t.yellow};
          --red: ${t.red};
          background-color: var(--bg);
          color: var(--text-primary);
          transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        .stackup-app * {
          transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
          box-sizing: border-box;
        }
        .slide-fade-in {
          animation: slideFadeIn 250ms ease forwards;
        }
        @keyframes slideFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-yellow {
          0% { opacity: 1; border-color: rgba(245, 200, 66, 0.3); }
          50% { opacity: 0.35; border-color: rgba(245, 200, 66, 0.1); }
          100% { opacity: 1; border-color: rgba(245, 200, 66, 0.3); }
        }
        .animate-pulse-yellow {
          animation: pulse-yellow 1.7s infinite;
        }
        .progress-transition {
          transition: width 300ms ease;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    );
  };

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return (
          <SplashScreen
            onDemo={enableDemoMode}
            onNext={() => setScreen('link')}
          />
        );
      case 'link':
        return (
          <LinkAppsScreen
            linkedApps={linkedApps}
            setLinkedApps={setLinkedApps}
            totalIdle={totalIdle}
            dailyEarn={dailyEarn}
            onNext={() => setScreen('quiz')}
          />
        );
      case 'quiz':
        return (
          <QuizScreen
            quizIndex={quizIndex}
            setQuizIndex={setQuizIndex}
            quizAnswers={quizAnswers}
            setQuizAnswers={setQuizAnswers}
            onComplete={(profile) => {
              setInvestmentProfile(profile);
              setScreen('result');
            }}
          />
        );
      case 'result':
        return (
          <ResultScreen
            profile={investmentProfile}
            onNext={() => setScreen('home')}
          />
        );
      case 'home':
        return (
          <HomeScreen
            theme={theme}
            toggleTheme={toggleTheme}
            totalIdle={totalIdle}
            dailyEarn={dailyEarn}
            linkedApps={linkedApps}
            onInvest={() => setScreen('advisor')}
          />
        );
      case 'advisor':
        return (
          <AdvisorScreen
            chatMessages={chatMessages}
            setChatMessages={setChatMessages}
            isChatLoading={isChatLoading}
            setIsChatLoading={setIsChatLoading}
            investmentProfile={investmentProfile}
            totalIdle={totalIdle}
          />
        );
      case 'portfolio':
        return (
          <PortfolioScreen
            onWithdraw={() => {
              setWithdrawStep(0);
              setScreen('withdraw');
            }}
          />
        );
      case 'withdraw':
        return (
          <WithdrawScreen
            step={withdrawStep}
            setStep={setWithdrawStep}
            onBack={() => setScreen('portfolio')}
            onHome={() => setScreen('home')}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            theme={theme}
            toggleTheme={toggleTheme}
            linkedApps={linkedApps}
          />
        );
      default:
        return null;
    }
  };

  const showNav = ['home', 'advisor', 'portfolio', 'profile'].includes(screen);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="stackup-app relative w-[375px] h-[720px] rounded-[40px] border-[8px] border-gray-800 overflow-hidden shadow-2xl flex flex-col">
        <ThemeStyles />

        <div className="flex-1 overflow-y-auto hide-scrollbar relative">
          {renderScreen()}
        </div>

        {showNav && (
          <div className="flex justify-between items-center px-6 py-4 bg-[var(--surface1)] border-t border-[var(--border)] pb-6">
            <NavItem
              icon={<Home size={20} />}
              label="Home"
              active={screen === 'home'}
              onClick={() => setScreen('home')}
            />
            <NavItem
              icon={<Star size={20} />}
              label="Advisor"
              active={screen === 'advisor'}
              onClick={() => setScreen('advisor')}
            />
            <NavItem
              icon={<BarChart2 size={20} />}
              label="Portfolio"
              active={screen === 'portfolio'}
              onClick={() => setScreen('portfolio')}
            />
            <NavItem
              icon={<User size={20} />}
              label="Profile"
              active={screen === 'profile'}
              onClick={() => setScreen('profile')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className="flex flex-col items-center gap-1 cursor-pointer"
    >
      <div style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}>
        {icon}
      </div>
      <span
        style={{
          fontSize: '10px',
          color: active ? 'var(--accent)' : 'var(--text-muted)',
          fontWeight: active ? 500 : 400,
        }}
      >
        {label}
      </span>
    </div>
  );
}

// --- SCREENS ---

function SplashScreen({ onDemo, onNext }) {
  return (
    <div className="slide-fade-in flex flex-col items-center justify-center h-full px-6">
      <div className="flex flex-col items-center flex-1 justify-center w-full">
        <div className="w-[76px] h-[76px] rounded-[18px] bg-[var(--accent)] flex items-center justify-center mb-6">
          <Zap size={40} color="white" />
        </div>
        <h1 className="text-[32px] font-medium mb-2 text-[var(--text-primary)]">
          StackUp
        </h1>
        <p className="text-[15px] text-[var(--text-muted)] text-center leading-[1.75] max-w-[240px]">
          Your idle gaming money, quietly growing for you.
        </p>
      </div>

      <div className="w-full pb-8 flex flex-col items-center">
        <button
          onClick={onNext}
          className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] mb-3 active:scale-95 transition-transform"
        >
          Get Started
        </button>
        <p className="text-[12px] text-[var(--text-muted)] mb-6">
          Connects with Zupee, WinZo & more
        </p>
        <button
          onClick={onDemo}
          className="text-[13px] text-[var(--text-muted)] underline decoration-[var(--text-muted)] underline-offset-4 active:opacity-70"
        >
          Skip to demo →
        </button>
      </div>
    </div>
  );
}

function LinkAppsScreen({
  linkedApps,
  setLinkedApps,
  totalIdle,
  dailyEarn,
  onNext,
}) {
  const toggleApp = (id) => {
    setLinkedApps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="slide-fade-in p-6 pb-24 min-h-full flex flex-col">
      <h2 className="text-[22px] font-medium mt-8 mb-3 text-[var(--text-primary)]">
        Connect your apps
      </h2>
      <p className="text-[14px] text-[var(--text-muted)] leading-[1.7] mb-8">
        We detect idle money sitting in your gaming wallets and help you invest
        it — automatically.
      </p>

      <div className="flex flex-col gap-4 mb-8">
        {Object.entries(APP_DATA).map(([id, data]) => {
          const isLinked = linkedApps.includes(id);
          return (
            <div
              key={id}
              className="bg-[var(--surface1)] p-4 rounded-[18px] border flex items-center transition-all duration-300"
              style={{
                borderColor: isLinked
                  ? `${data.brandColor}66`
                  : 'var(--border)',
              }}
            >
              <div
                className="w-[50px] h-[50px] rounded-[14px] flex items-center justify-center text-white text-[20px] font-bold mr-4"
                style={{ backgroundColor: data.brandColor }}
              >
                {data.letter}
              </div>
              <div className="flex-1">
                <div className="text-[15px] font-medium mb-1">{data.name}</div>
                <div className="text-[12px] text-[var(--text-muted)]">
                  {data.desc}
                </div>
                {isLinked && (
                  <div className="slide-fade-in text-[12px] text-[var(--green)] font-medium mt-1">
                    ₹{data.idle} idle detected
                  </div>
                )}
              </div>
              <button
                onClick={() => toggleApp(id)}
                className="px-4 py-2 rounded-full text-[13px] font-medium transition-all"
                style={
                  isLinked
                    ? {
                        backgroundColor: 'var(--green)',
                        color: 'white',
                        border: '1px solid var(--green)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {isLinked ? 'Connected ✓' : 'Connect'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-auto">
        {linkedApps.length > 0 ? (
          <div className="slide-fade-in flex flex-col gap-6">
            <div className="bg-[var(--surface2)] p-4 border-l-[3px] border-[var(--green)] rounded-r-[12px]">
              <div className="text-[13px] font-medium text-[var(--green)] mb-1">
                ₹{totalIdle} idle detected across wallets
              </div>
              <div className="text-[12px] text-[var(--text-primary)] leading-relaxed">
                Earning 0% right now. A Liquid Fund would pay ₹{dailyEarn} per
                day on this amount.
              </div>
            </div>
            <button
              onClick={onNext}
              className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] active:scale-95 transition-transform"
            >
              Find my investment style →
            </button>
          </div>
        ) : (
          <div className="text-center text-[14px] text-[var(--text-muted)] py-4">
            Connect at least one app to continue.
          </div>
        )}
      </div>
    </div>
  );
}

function QuizScreen({
  quizIndex,
  setQuizIndex,
  quizAnswers,
  setQuizAnswers,
  onComplete,
}) {
  const QUESTIONS = [
    {
      q: 'When you win ₹500 in a game, what is your first instinct?',
      options: [
        { label: 'Withdraw it right away', type: 'conservative' },
        { label: 'Play a few more rounds', type: 'moderate' },
        { label: "Let it sit — I'll check later", type: 'growth' },
      ],
    },
    {
      q: 'How long can you set money aside without needing it?',
      options: [
        { label: 'Less than a week', type: 'conservative' },
        { label: '1 to 3 months', type: 'moderate' },
        { label: '6 months or more', type: 'growth' },
      ],
    },
    {
      q: 'How do you feel if your ₹1,000 drops to ₹950 briefly?',
      options: [
        { label: 'Very anxious — keep it safe', type: 'conservative' },
        { label: 'Okay, as long as it recovers', type: 'moderate' },
        { label: 'Fine — short dips are normal', type: 'growth' },
      ],
    },
  ];

  const handleSelect = (type) => {
    const newAnswers = [...quizAnswers, type];
    setQuizAnswers(newAnswers);

    if (quizIndex < QUESTIONS.length - 1) {
      setQuizIndex((prev) => prev + 1);
    } else {
      // Calculate result
      const counts = newAnswers.reduce((acc, curr) => {
        acc[curr] = (acc[curr] || 0) + 1;
        return acc;
      }, {});
      const result = Object.keys(counts).reduce((a, b) =>
        counts[a] > counts[b] ? a : b
      );
      onComplete(result);
    }
  };

  const progress = (quizIndex / QUESTIONS.length) * 100;

  return (
    <div
      key={quizIndex}
      className="slide-fade-in p-6 flex flex-col h-full pt-12"
    >
      <div className="text-[12px] text-[var(--text-muted)] mb-3">
        Question {quizIndex + 1} of 3
      </div>
      <div className="w-full h-[3px] bg-[var(--border)] rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] progress-transition"
          style={{ width: `${progress}%` }}
        />
      </div>

      <h2 className="text-[19px] font-medium leading-[1.5] mb-[30px] text-[var(--text-primary)]">
        {QUESTIONS[quizIndex].q}
      </h2>

      <div className="flex flex-col gap-4">
        {QUESTIONS[quizIndex].options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleSelect(opt.type)}
            className="w-full bg-[var(--surface1)] border border-[var(--border)] rounded-[16px] p-4 flex items-center active:scale-[0.97] transition-all text-left"
          >
            <div className="w-[30px] h-[30px] rounded-full border border-[var(--border)] flex items-center justify-center text-[13px] font-medium text-[var(--text-muted)] mr-4 shrink-0">
              {['A', 'B', 'C'][i]}
            </div>
            <div className="text-[14px]">{opt.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ResultScreen({ profile, onNext }) {
  const profiles = {
    conservative: {
      title: 'Safe & Steady',
      color: 'var(--green)',
      desc: 'You prefer certainty over returns. Liquid Funds and Gold SGB are your best fit.',
      recs: ['Liquid Fund', 'Gold SGB', 'T-Bills'],
    },
    moderate: {
      title: 'Balanced Grower',
      color: 'var(--yellow)',
      desc: 'You balance safety with growth. Liquid Fund and Nifty 50 SIP is your ideal mix.',
      recs: ['Liquid Fund', 'Gold SGB', 'Nifty 50 SIP'],
    },
    growth: {
      title: 'Growth Seeker',
      color: 'var(--accent)',
      desc: "You're comfortable with market cycles. Nifty 50 SIP will serve you well long-term.",
      recs: ['Nifty 50 SIP', 'Gold SGB', 'Liquid Fund'],
    },
  };

  const p = profiles[profile || 'moderate'];

  return (
    <div className="slide-fade-in p-6 h-full flex flex-col justify-center items-center text-center">
      <div
        className="w-[84px] h-[84px] rounded-full border-2 flex items-center justify-center mb-6 slide-fade-in"
        style={{ borderColor: p.color, backgroundColor: `${p.color}15` }}
      >
        <Star size={36} color={p.color} />
      </div>

      <div className="text-[13px] text-[var(--text-muted)] tracking-wider mb-2 uppercase">
        Your Investment Personality
      </div>
      <h2 className="text-[26px] font-medium mb-4" style={{ color: p.color }}>
        {p.title}
      </h2>
      <p className="text-[14px] text-[var(--text-muted)] leading-[1.75] mb-8 px-4">
        {p.desc}
      </p>

      <div className="w-full bg-[var(--surface1)] rounded-[16px] p-5 text-left mb-8">
        <div className="text-[13px] font-medium mb-4 text-[var(--text-primary)]">
          Recommended for you:
        </div>
        <ul className="flex flex-col gap-3">
          {p.recs.map((rec, i) => (
            <li key={i} className="flex items-center text-[14px]">
              <div
                className="w-2 h-2 rounded-full mr-3"
                style={{ backgroundColor: p.color }}
              ></div>
              {rec}
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onNext}
        className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] active:scale-95 transition-transform mt-auto"
      >
        Start Growing →
      </button>
    </div>
  );
}

function HomeScreen({
  theme,
  toggleTheme,
  totalIdle,
  dailyEarn,
  linkedApps,
  onInvest,
}) {
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const hasApps = linkedApps.length > 0;

  return (
    <div className="slide-fade-in p-5 pb-8 flex flex-col gap-6">
      <div className="flex justify-between items-center mt-4">
        <div>
          <div className="text-[12px] text-[var(--text-muted)]">
            {getGreeting()}
          </div>
          <div className="text-[21px] font-medium">Arjun</div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={toggleTheme}
            className="w-[38px] h-[38px] rounded-full bg-[var(--surface1)] border border-[var(--border)] flex items-center justify-center"
          >
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <div className="w-[38px] h-[38px] rounded-full bg-[var(--accent)] flex items-center justify-center text-white font-medium text-[16px]">
            A
          </div>
        </div>
      </div>

      {hasApps && totalIdle > 0 && (
        <div className="bg-[var(--surface1)] rounded-[16px] border border-[var(--border)] p-4 relative overflow-hidden animate-pulse-yellow flex flex-col gap-3">
          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--yellow)]"></div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--yellow)] animate-pulse"></div>
            <div className="text-[13px] font-medium text-[var(--yellow)]">
              ₹{totalIdle} sitting idle across your wallets
            </div>
          </div>
          <div className="text-[12px] text-[var(--text-muted)] leading-relaxed">
            {linkedApps.map((id) => APP_DATA[id].name).join(' & ')} wallets
            detected. This could earn ₹{dailyEarn} today in a Liquid Fund.
          </div>
          <button
            onClick={onInvest}
            className="bg-[var(--yellow)] text-[#14112B] text-[12px] font-medium px-4 py-2 rounded-full self-start"
          >
            Invest it now →
          </button>
        </div>
      )}

      <div className="flex gap-3">
        <div className="flex-1 bg-[var(--surface1)] rounded-[16px] p-4">
          <div className="text-[12px] text-[var(--text-muted)] mb-1">
            Invested
          </div>
          <div className="text-[16px] font-medium">₹2,500</div>
        </div>
        <div className="flex-1 bg-[var(--surface1)] rounded-[16px] p-4">
          <div className="text-[12px] text-[var(--text-muted)] mb-1">
            Returns
          </div>
          <div className="text-[16px] font-medium text-[var(--green)]">
            +₹47.20
          </div>
        </div>
        <div className="flex-1 bg-[var(--surface1)] rounded-[16px] p-4">
          <div className="text-[12px] text-[var(--text-muted)] mb-1">
            Streak
          </div>
          <div className="text-[16px] font-medium">7d 🔥</div>
        </div>
      </div>

      <div className="bg-[var(--surface1)] border-l-[3px] border-[var(--accent)] rounded-r-[16px] p-4 flex flex-col gap-2">
        <div className="text-[12px] font-medium text-[var(--accent)]">
          AI Behavioral Insight
        </div>
        <div className="text-[13px] text-[var(--text-primary)] leading-[1.7]">
          Your gaming data shows you play most on weekday evenings 8–10 PM.
          Investment decisions made in that window are 23% more consistent.
          Auto-invest tonight's winnings?
        </div>
        <div className="flex gap-2 mt-2">
          <button className="bg-[var(--accent)] text-white text-[12px] font-medium px-4 py-2 rounded-full">
            Auto Invest →
          </button>

          <button className="border border-[var(--border)] text-[var(--text-muted)] text-[12px] font-medium px-4 py-2 rounded-full">
            Later
          </button>
        </div>
      </div>

      <div>
        <div className="text-[11px] tracking-wider text-[var(--text-muted)] mb-3 uppercase">
          Recent Activity
        </div>
        <div className="flex flex-col">
          {[
            {
              icon: '↑',
              text: 'Liquid Fund return',
              time: 'Today',
              amount: '+₹12.40',
              color: 'var(--green)',
            },
            {
              icon: '◉',
              text: 'WinZo idle detected',
              time: 'Today',
              amount: '₹180.00',
              color: 'var(--green)',
            },
            {
              icon: '↓',
              text: 'Auto-invest executed',
              time: 'Yesterday',
              amount: '-₹100.00',
              color: 'var(--red)',
            },
            {
              icon: '↑',
              text: 'Gold SGB return',
              time: '2 days ago',
              amount: '+₹8.90',
              color: 'var(--green)',
            },
            {
              icon: '◉',
              text: 'Zupee wallet synced',
              time: '3 days ago',
              amount: '₹340.00',
              color: 'var(--green)',
            },
          ].map((act, i) => (
            <div
              key={i}
              className="flex items-center py-3 border-b border-[var(--surface2)] last:border-0"
            >
              <div
                className="w-[38px] h-[38px] rounded-[12px] bg-[var(--surface1)] flex items-center justify-center mr-3 font-bold text-[16px]"
                style={{ color: act.color }}
              >
                {act.icon}
              </div>
              <div className="flex-1">
                <div className="text-[13px] font-medium">{act.text}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {act.time}
                </div>
              </div>
              <div
                className="text-[13px] font-medium"
                style={{ color: act.color }}
              >
                {act.amount}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdvisorScreen({
  chatMessages,
  setChatMessages,
  isChatLoading,
  setIsChatLoading,
  investmentProfile,
  totalIdle,
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (chatMessages.length === 0) {
      setChatMessages([
        {
          role: 'assistant',
          content: `Hi Arjun! You have ₹${totalIdle.toFixed(
            2
          )} idle across your linked gaming wallets. Based on your investment profile, I have some recommendations. Where would you like to start?`,
        },
      ]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatLoading]);

  const handleSend = async (text) => {
    if (!text.trim() || isChatLoading) return;

    const newMessages = [...chatMessages, { role: 'user', content: text }];
    setChatMessages(newMessages);
    setInput('');
    setIsChatLoading(true);

    const systemPrompt = `You are StackUp AI — a friendly, knowledgeable investment advisor built inside StackUp, an app that helps Indian gaming platform users invest their idle wallet money.
User profile:
- Name: Arjun Singh, 26 years old, Tier 2 city India
- Monthly income: ~₹30,000
- Investment personality: ${investmentProfile || 'moderate'}
- Idle money detected: ₹${totalIdle}
- Currently invested: ₹2,500
- Returns so far: +₹47.20
- Gaming pattern: Weekday evenings 8–10 PM

Available investment products:
1. Liquid Fund — Safest, T+1 withdrawal (money next day), ~7% annual return, no lock-in period
2. Gold SGB — Government gold bond, 2.5% annual interest plus gold price appreciation, very safe, 8-year tenure with exit after 5 years
3. T-Bills — Government securities, zero credit risk, 6.8–7.2% return, 91 to 364 day maturity
4. Nifty 50 SIP — Index fund tracking India's top 50 companies, ~12% historical annual return, some market risk, best for 1+ year horizon

Rules:
- Be concise: 3 to 5 sentences per reply
- Use plain English only, no jargon
- Give specific actionable advice with exact rupee amounts
- Reference the user's gaming behavior naturally when relevant
- Be honest about all risks upfront
- English only`;

    try {
      const apiKey = 'AIzaSyDpCI1A7oT6V8l2UfNxuMEWklm4lePiFdo';
      // Fallback for demo if no key is present in environment:
      if (!apiKey) {
        setTimeout(() => {
          setChatMessages([
            ...newMessages,
            {
              role: 'assistant',
              content:
                "I'm running in demo mode right now, but a Liquid Fund would be perfect for that ₹" +
                totalIdle +
                ' idle cash. You can earn daily interest and withdraw it tomorrow if needed. Should I set that up?',
            },
          ]);
          setIsChatLoading(false);
        }, 1500);
        return;
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              { role: 'user', parts: [{ text: systemPrompt }] },
              ...newMessages.map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
              })),
            ],
          }),
        }
      );

      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      const reply = data.candidates[0].content.parts
        .map((p) => p.text)
        .join('');

      setChatMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (err) {
      setChatMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'There was a connection issue. Please try again.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const QuickReply = ({ text }) => (
    <button
      onClick={() => handleSend(text)}
      style={{
        backgroundColor: 'transparent',
        borderColor: 'var(--accent)',
        color: 'var(--accent)',
      }}
      className="border text-[12px] font-medium px-4 py-1.5 rounded-full whitespace-nowrap active:opacity-70 transition-opacity"
    >
      {text}{' '}
    </button>
  );

  return (
    <div className="flex flex-col h-full absolute inset-0">
      <div className="flex items-center justify-between px-5 py-4 bg-[var(--surface1)] border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-[42px] h-[42px] bg-[var(--accent)] rounded-[12px] flex items-center justify-center">
            <Star size={24} color="white" />
          </div>
          <div>
            <div className="text-[15px] font-medium">StackUp AI</div>
            <div className="text-[12px] text-[var(--green)]">
              Always available
            </div>
          </div>
        </div>
        <div className="px-3 py-1 bg-[var(--surface2)] border border-[var(--border)] rounded-full text-[10px] text-[var(--text-muted)] font-medium">
          Gemini powered
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-[18px] flex flex-col gap-[13px]">
        {chatMessages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            } slide-fade-in`}
          >
            <div
              className={`max-w-[85%] p-3 text-[14px] leading-[1.6] ${
                msg.role === 'user'
                  ? 'bg-[var(--accent)] text-white rounded-[18px_18px_4px_18px]'
                  : 'bg-[var(--surface1)] text-[var(--text-primary)] rounded-[18px_18px_18px_4px]'
              }`}
            >
              {msg.content}
            </div>
            {i === 0 && msg.role === 'assistant' && (
              <div
                className="flex gap-2 mt-3 flex-wrap pl-1 slide-fade-in"
                style={{ animationDelay: '300ms' }}
              >
                <QuickReply text="Yes, explain!" />
                <QuickReply text="What are the risks?" />
                <QuickReply text="How much can I earn?" />
              </div>
            )}
          </div>
        ))}
        {isChatLoading && (
          <div className="flex items-start slide-fade-in">
            <div className="bg-[var(--surface1)] text-[var(--text-muted)] text-[14px] p-3 rounded-[18px_18px_18px_4px] flex items-center gap-1">
              <span className="animate-pulse">thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-[var(--surface1)] border-t border-[var(--border)] p-4 flex gap-3 items-center pb-6">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          placeholder="Ask anything about investing..."
          className="flex-1 bg-[var(--surface2)] border border-[var(--border)] h-[44px] rounded-[22px] px-4 text-[14px] outline-none text-[var(--text-primary)] placeholder-[var(--text-muted)]"
        />
        <button
          onClick={() => handleSend(input)}
          disabled={!input.trim() || isChatLoading}
          className="w-[44px] h-[44px] rounded-full bg-[var(--accent)] flex items-center justify-center disabled:opacity-50 transition-opacity shrink-0"
        >
          <Send size={18} color="white" className="ml-1" />
        </button>
      </div>
    </div>
  );
}

function PortfolioScreen({ onWithdraw, portfolioBalance, walletBalance}) {
  const chartData = [
    { value: 2420 },
    { value: 2425 },
    { value: 2422 },
    { value: 2430 },
    { value: 2435 },
    { value: 2432 },
    { value: 2445 },
    { value: 2450 },
    { value: 2448 },
    { value: 2460 },
    { value: 2465 },
    { value: 2470 },
    { value: 2468 },
    { value: 2480 },
    { value: 2490 },
    { value: 2485 },
    { value: 2500 },
    { value: 2510 },
    { value: 2505 },
    { value: 2520 },
    { value: 2530 },
    { value: 2547.2 },
  ];

  return (
    <div className="slide-fade-in p-5 pb-8 flex flex-col gap-6">
      <div className="flex justify-between items-center mt-4">
        <div className="text-[21px] font-medium text-[var(--text-primary)]">Portfolio</div>
        
        <div className="flex items-center gap-2 bg-[var(--surface1)] px-3 py-1.5 rounded-full border border-[var(--border)] shadow-sm">
          <Wallet size={16} style={{ color: 'var(--accent)' }} />
          <div className="flex flex-col">
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider leading-none mb-1">Wallet Balance</span>
            <span className="text-[13px] font-medium leading-none text-[var(--text-primary)]">₹0.00</span>
      
          </div>
        </div>
      </div>
      <div>
        <div className="text-[34px] font-medium leading-none mb-2">
          ₹2,547.20
        </div>
        <div className="text-[13px] text-[var(--green)] font-medium">
          +₹47.20 (+1.89%) this month
        </div>
      </div>

      <div className="bg-[var(--surface1)] rounded-[18px] p-[18px] h-[220px] flex flex-col border border-[var(--border)]">
        <div className="flex-1 w-full min-h-0 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--green)"
                    stopOpacity={0.15}
                  />
                  <stop offset="95%" stopColor="var(--green)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--green)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorValue)"
                activeDot={{
                  r: 4,
                  fill: 'var(--green)',
                  stroke: 'var(--bg)',
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between mt-2 px-1">
          <span className="text-[11px] text-[var(--text-muted)]">
            30 days ago
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">Today</span>
        </div>
      </div>

      <div>
        <div className="text-[11px] tracking-wider text-[var(--text-muted)] mb-3 uppercase">
          Your Holdings
        </div>
        <div className="flex flex-col gap-3">
          {[
            {
              name: 'Liquid Fund',
              inv: 1000,
              ret: 18.4,
              pct: 1.84,
              color: 'var(--green)',
              tag: 'T+1 withdrawal',
            },
            {
              name: 'Gold SGB',
              inv: 1000,
              ret: 21.3,
              pct: 2.13,
              color: 'var(--yellow)',
              tag: 'Govt. backed',
            },
            {
              name: 'Nifty 50 SIP',
              inv: 500,
              ret: 7.5,
              pct: 1.5,
              color: 'var(--accent)',
              tag: 'Index fund',
            },
          ].map((h, i) => (
            <div
              key={i}
              className="bg-[var(--surface1)] rounded-[18px] p-4 border border-[var(--border)]"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-[44px] h-[44px] rounded-[13px] flex items-center justify-center opacity-90"
                    style={{ backgroundColor: `${h.color}22` }}
                  >
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: h.color }}
                    ></div>
                  </div>
                  <div className="text-[14px] font-medium">{h.name}</div>
                </div>
                <div className="text-[14px] font-medium text-[var(--green)]">
                  +₹{h.ret.toFixed(2)}
                </div>
              </div>
              <div className="flex justify-between items-center mb-2">
                <div className="text-[12px] text-[var(--text-muted)] flex items-center gap-2">
                  ₹{h.inv.toFixed(2)}{' '}
                  <span className="w-1 h-1 rounded-full bg-[var(--border)]"></span>{' '}
                  {h.tag}
                </div>
                <div className="text-[12px] text-[var(--green)]">
                  +{h.pct.toFixed(2)}%
                </div>
              </div>
              <div className="w-full h-[3px] bg-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full progress-transition"
                  style={{
                    width: `${(h.pct / 3) * 100}%`,
                    backgroundColor: h.color,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onWithdraw}
        className="w-full bg-transparent border border-[var(--border)] text-[var(--text-primary)] text-[14px] font-medium py-[14px] rounded-[14px] active:bg-[var(--surface1)] transition-all mt-2"
      >
        Withdraw to wallet →
      </button>
    </div>
  );
}

function WithdrawScreen({ step, setStep, onBack, onHome }) {
  const nextStep = () => setStep((prev) => prev + 1);

  return (
    <div className="slide-fade-in p-5 h-full flex flex-col pt-8 absolute inset-0 bg-[var(--bg)] z-10">
      {step < 2 && (
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-[var(--surface1)] border border-[var(--border)] flex items-center justify-center active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-[20px] font-medium">Withdraw</div>
        </div>
      )}

      <div className="flex gap-2 mb-8 px-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex-1 h-[3px] rounded-full transition-colors duration-300"
            style={{
              backgroundColor: i <= step ? 'var(--accent)' : 'var(--border)',
            }}
          ></div>
        ))}
      </div>

      {step === 0 && (
        <div className="slide-fade-in flex-1 flex flex-col">
          <div className="text-[13px] text-[var(--text-muted)] text-center mb-4">
            Available balance: ₹2,547.20
          </div>

          <div className="bg-[var(--surface1)] rounded-[20px] p-[26px] border border-[var(--border)] flex flex-col items-center mb-6">
            <div className="text-[13px] text-[var(--text-muted)] mb-2">
              Withdraw Amount
            </div>
            <div className="text-[44px] font-medium mb-8">₹500</div>
            <div className="flex gap-3 w-full justify-center">
              {['₹100', '₹250', '₹500', 'Max'].map((amt) => (
                <button
                  key={amt}
                  className="bg-[var(--surface2)] border border-[var(--border)] rounded-[20px] px-4 py-2 text-[13px] font-medium active:bg-[var(--border)]"
                >
                  {amt}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--surface2)] border-l-[3px] border-[var(--yellow)] rounded-r-[12px] p-4 mb-auto">
            <div className="text-[12px] font-medium text-[var(--yellow)] mb-1">
              AI Insight
            </div>
            <div className="text-[13px] text-[var(--text-primary)] leading-[1.65]">
              Withdrawing ₹500 now means missing ~₹12 in returns over 30 days.
              Your Liquid Fund allows same-day reinvestment if you change your
              mind.
            </div>
          </div>

          <button
            onClick={nextStep}
            className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] active:scale-95 transition-transform mb-4"
          >
            Continue →
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="slide-fade-in flex-1 flex flex-col">
          <div className="bg-[var(--surface1)] rounded-[18px] border border-[var(--border)] mb-auto">
            {[
              { l: 'Amount', v: '₹500.00' },
              { l: 'Source', v: 'Liquid Fund' },
              { l: 'Destination', v: 'Gaming Wallet' },
              { l: 'Arrives', v: 'Tomorrow by 9 AM (T+1)' },
            ].map((row, i) => (
              <div
                key={i}
                className="flex justify-between items-center p-4 border-b border-[var(--border)] last:border-0"
              >
                <div className="text-[14px] text-[var(--text-muted)]">
                  {row.l}
                </div>
                <div className="text-[14px] font-medium">{row.v}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 mb-4 mt-8">
            <button
              onClick={nextStep}
              className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] active:scale-95 transition-transform"
            >
              Confirm Withdrawal
            </button>
            <button
              onClick={() => setStep(0)}
              className="w-full py-[15px] text-[14px] text-[var(--text-muted)] font-medium active:opacity-70"
            >
              Go back
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="slide-fade-in flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <div className="w-[84px] h-[84px] rounded-full border-2 border-[var(--green)] bg-[#00CFA315] flex items-center justify-center mb-6 slide-fade-in">
            <Check size={38} color="var(--green)" />
          </div>
          <h2 className="text-[26px] font-medium mb-3 text-[var(--text-primary)]">Done!</h2>
          <p className="text-[14px] text-[var(--text-muted)] leading-[1.75] mb-8 px-4">
            ₹500 will appear in your gaming wallet by tomorrow morning.
          </p>

          <div className="bg-[var(--surface1)] border border-[var(--border)] rounded-[16px] w-full p-5 mb-auto text-left">
            <div className="text-[15px] font-medium mb-1">
              ₹2,047.20 still invested
            </div>
            <div className="text-[13px] text-[var(--text-muted)]">
              Earning ~₹0.39 per day passively
            </div>
          </div>

          <button
            onClick={onHome}
            className="w-full bg-[var(--accent)] text-white text-[15px] font-medium py-[15px] rounded-[14px] active:scale-95 transition-transform mb-4 mt-8"
          >
            Back to Home →
          </button>
        </div>
      )}
    </div>
  );
}

function ProfileScreen({ theme, toggleTheme, linkedApps }) {
  return (
    <div className="slide-fade-in p-5 pb-8 flex flex-col gap-6">
      <div className="text-[21px] font-medium mt-4 mb-2">Profile</div>

      <div className="flex flex-col items-center border-b border-[var(--border)] pb-6">
        <div className="w-[70px] h-[70px] rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-[26px] font-medium mb-3">
          A
        </div>
        <div className="text-[18px] font-medium mb-1">Arjun Singh</div>
        <div className="text-[13px] text-[var(--text-muted)] mb-4">
          arjun.singh@gmail.com
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1.5 bg-[#00CFA315] text-[var(--green)] border border-[#00CFA330] rounded-full text-[12px] font-medium">
            KYC Verified
          </div>
          <div className="px-3 py-1.5 bg-[var(--surface2)] text-[var(--accent)] border border-[var(--accent)] border-opacity-30 rounded-full text-[12px] font-medium">
            Balanced Grower
          </div>
        </div>
      </div>

      <div className="border-b border-[var(--border)] pb-6">
        <div className="text-[11px] tracking-wider text-[var(--text-muted)] mb-4 uppercase">
          Linked Apps
        </div>
        <div className="flex flex-col gap-3">
          {Object.entries(APP_DATA).map(([id, data]) => {
            const isLinked = linkedApps.includes(id);
            return (
              <div key={id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-white text-[14px] font-bold"
                    style={{ backgroundColor: data.brandColor }}
                  >
                    {data.letter}
                  </div>
                  <div className="text-[14px] font-medium">{data.name}</div>
                </div>
                <div
                  className={`text-[13px] font-medium ${
                    isLinked
                      ? 'text-[var(--green)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {isLinked ? 'Connected ✓' : 'Not linked'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-b border-[var(--border)] pb-6">
        <div className="text-[11px] tracking-wider text-[var(--text-muted)] mb-4 uppercase">
          Investment DNA
        </div>
        <div className="flex flex-col">
          {[
            { l: 'Playing Pattern', v: 'Weekday evenings', c: 'var(--accent)' },
            { l: 'Active Window', v: '8 – 10 PM', c: 'var(--accent)' },
            { l: 'Avg Session Size', v: '₹200', c: 'var(--accent)' },
            { l: 'Total Returns', v: '+₹47.20', c: 'var(--green)' },
            { l: 'Best Streak', v: '7 days', c: 'var(--yellow)' },
            { l: 'Investor Since', v: 'Jan 2024', c: 'var(--text-muted)' },
          ].map((row, i) => (
            <div
              key={i}
              className="flex justify-between items-center py-3 border-b border-[var(--surface2)] last:border-0"
            >
              <div className="text-[13px] text-[var(--text-muted)]">
                {row.l}
              </div>
              <div className="text-[13px] font-medium" style={{ color: row.c }}>
                {row.v}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[var(--surface1)] rounded-[16px] border border-[var(--accent)] border-opacity-20 p-4 border-b pb-4 mb-2">
        <div className="text-[13px] font-medium text-[var(--accent)] mb-2">
          AI Behavioral Insight
        </div>
        <div className="text-[13px] text-[var(--text-primary)] leading-[1.6]">
          Your gaming data shows you make{' '}
          <span className="text-[var(--green)] font-medium">
            23% better financial decisions
          </span>{' '}
          between 8–10 PM on weekdays. You rarely withdraw winnings immediately
          — this patience pattern marks you as a{' '}
          <span className="text-[var(--accent)] font-medium">
            natural long-term investor
          </span>
          .
        </div>
      </div>

      <div className="bg-[var(--surface1)] border border-[var(--border)] rounded-[16px] p-4 flex justify-between items-center mb-8">
        <div>
          <div className="text-[14px] font-medium">App Theme</div>
          <div className="text-[12px] text-[var(--text-muted)] capitalize mt-0.5">
            {theme} mode
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="bg-[var(--surface2)] border border-[var(--border)] px-4 py-2 rounded-full text-[13px] font-medium active:scale-95 transition-transform"
        >
          Toggle
        </button>
      </div>
    </div>
  );
}
