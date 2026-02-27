import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Terminal, 
  Trophy, 
  Zap, 
  Cpu, 
  Code2, 
  ChevronRight, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  User,
  Settings,
  Volume2,
  VolumeX
} from "lucide-react";

// --- Types ---
interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
}

interface UserData {
  id: number;
  username: string;
  xp: number;
  level: number;
  streak: number;
  achievements: Achievement[];
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  language: string;
  base_xp: number;
  starter_code: string;
  batch: string;
  type: 'coding' | 'quiz';
  options?: string; // JSON string
}

interface LeaderboardEntry {
  username: string;
  xp: number;
  level: number;
}

// --- Components ---

export default function App() {
  const [user, setUser] = useState<UserData | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [view, setView] = useState<"dashboard" | "leaderboard" | "editor" | "skilltree" | "badges">("dashboard");
  const [selectedLang, setSelectedLang] = useState("javascript");
  const [selectedBatch, setSelectedBatch] = useState("Beginner");
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState("");
  const [submissionResult, setSubmissionResult] = useState<{ success: boolean; message?: string; xpEarned?: number; newAchievements?: Achievement[] } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showAchievement, setShowAchievement] = useState<Achievement | null>(null);

  // Fetch user data
  const login = async () => {
    if (!usernameInput.trim()) return;
    const res = await fetch(`/api/user/${usernameInput}`);
    const data = await res.json();
    setUser(data);
    localStorage.setItem("codeneon_user", usernameInput);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("codeneon_user");
    if (savedUser) {
      setUsernameInput(savedUser);
      fetch(`/api/user/${savedUser}`).then(res => res.json()).then(setUser);
    }
  }, []);

  // Fetch challenges
  useEffect(() => {
    if (user) {
      fetch(`/api/challenges?language=${selectedLang}&batch=${selectedBatch}`)
        .then(res => res.json())
        .then(setChallenges);
    }
  }, [user, selectedLang, selectedBatch]);

  // Fetch leaderboard
  useEffect(() => {
    if (view === "leaderboard") {
      fetch("/api/leaderboard")
        .then(res => res.json())
        .then(setLeaderboard);
    }
  }, [view]);

  const playSuccessSound = () => {
    if (!soundEnabled) return;
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
  };

  const handleSubmit = async () => {
    if (!activeChallenge || !user) return;
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: user.username,
        challengeId: activeChallenge.id,
        code
      })
    });
    const result = await res.json();
    setSubmissionResult(result);
    if (result.success) {
      playSuccessSound();
      if (result.newAchievements && result.newAchievements.length > 0) {
        setShowAchievement(result.newAchievements[0]);
        setTimeout(() => setShowAchievement(null), 5000);
      }
      // Refresh user data
      const userRes = await fetch(`/api/user/${user.username}`);
      const userData = await userRes.json();
      setUser(userData);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md p-8 cyber-border bg-black/50 backdrop-blur-xl"
        >
          <div className="flex flex-col items-center mb-8">
            <Terminal className="w-16 h-16 text-[#00f3ff] mb-4" />
            <h1 className="text-4xl font-bold tracking-tighter neon-text uppercase">CodeNeon</h1>
            <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Neural Interface v1.0.4</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-gray-400 mb-1">Enter Alias</label>
              <input 
                type="text" 
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full bg-black border border-gray-800 p-3 text-[#00f3ff] focus:border-[#00f3ff] outline-none transition-all"
                placeholder="USER_ID_001"
              />
            </div>
            <button 
              onClick={login}
              className="w-full py-3 bg-[#00f3ff] text-black font-bold uppercase tracking-tighter hover:bg-[#00f3ff]/80 transition-all glitch-hover"
            >
              Initialize Session
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#050505]">
      {/* Sidebar */}
      <nav className="w-20 md:w-64 border-r border-gray-800 flex flex-col items-center md:items-stretch p-4 space-y-8">
        <div className="flex items-center space-x-3 px-2">
          <Terminal className="w-8 h-8 text-[#00f3ff]" />
          <span className="hidden md:block text-xl font-bold tracking-tighter neon-text">CODENEON</span>
        </div>

        <div className="flex-1 space-y-2">
          <NavItem icon={<Cpu />} label="Dashboard" active={view === "dashboard"} onClick={() => setView("dashboard")} />
          <NavItem icon={<Trophy />} label="Leaderboard" active={view === "leaderboard"} onClick={() => setView("leaderboard")} />
          <NavItem icon={<Zap />} label="Skill Tree" active={view === "skilltree"} onClick={() => setView("skilltree")} />
          <NavItem icon={<CheckCircle2 />} label="Badges" active={view === "badges"} onClick={() => setView("badges")} />
        </div>

        <div className="pt-4 border-t border-gray-800 space-y-4">
          <div className="px-2 hidden md:block">
            <div className="flex justify-between text-[10px] uppercase text-gray-500 mb-1">
              <span>Level {user.level}</span>
              <span>{user.xp} XP</span>
            </div>
            <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(user.xp % 100)}%` }}
                className="h-full bg-[#00f3ff]"
              />
            </div>
          </div>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-full flex items-center justify-center md:justify-start space-x-3 p-3 text-gray-400 hover:text-[#00f3ff] transition-colors"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span className="hidden md:block text-sm">Audio: {soundEnabled ? "ON" : "OFF"}</span>
          </button>
          <button 
            onClick={() => { setUser(null); localStorage.removeItem("codeneon_user"); }}
            className="w-full flex items-center justify-center md:justify-start space-x-3 p-3 text-red-500/50 hover:text-red-500 transition-colors"
          >
            <Settings size={20} />
            <span className="hidden md:block text-sm">Disconnect</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
        <AnimatePresence>
          {showAchievement && (
            <motion.div 
              initial={{ opacity: 0, y: -50, x: "-50%" }}
              animate={{ opacity: 1, y: 20, x: "-50%" }}
              exit={{ opacity: 0, y: -50, x: "-50%" }}
              className="fixed top-0 left-1/2 z-50 p-6 cyber-border-magenta bg-black/90 backdrop-blur-xl flex items-center space-x-6 min-w-[320px]"
            >
              <div className="p-3 bg-[#ff00ff]/20 rounded-full">
                {showAchievement.icon === "Zap" ? <Zap className="text-[#ff00ff]" size={32} /> : 
                 showAchievement.icon === "Cpu" ? <Cpu className="text-[#ff00ff]" size={32} /> : 
                 showAchievement.icon === "Trophy" ? <Trophy className="text-[#ff00ff]" size={32} /> : 
                 <Terminal className="text-[#ff00ff]" size={32} />}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#ff00ff] font-bold">Neural Badge Unlocked</p>
                <h3 className="text-xl font-bold tracking-tighter uppercase text-white">{showAchievement.name}</h3>
                <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">{showAchievement.description}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {view === "dashboard" && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tighter uppercase mb-1">Mission Control</h2>
                  <p className="text-gray-500 text-sm">Welcome back, <span className="text-[#00f3ff]">{user.username}</span>. Select your neural path.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["javascript", "python", "cpp", "java", "sql", "ruby"].map(lang => (
                    <button 
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-4 py-2 text-xs uppercase font-bold tracking-widest border transition-all ${selectedLang === lang ? "border-[#00f3ff] text-[#00f3ff] bg-[#00f3ff]/10" : "border-gray-800 text-gray-500 hover:border-gray-600"}`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {["Beginner", "Intermediate", "Advanced", "Pro"].map((batch, idx) => (
                  <button 
                    key={batch}
                    onClick={() => setSelectedBatch(batch)}
                    className={`p-6 border text-left transition-all relative overflow-hidden group ${selectedBatch === batch ? "cyber-border bg-[#00f3ff]/5" : "border-gray-800 hover:border-gray-600"}`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2 rounded ${selectedBatch === batch ? "bg-[#00f3ff] text-black" : "bg-gray-800 text-gray-400"}`}>
                        {idx === 0 ? <Code2 size={20} /> : idx === 1 ? <BarChart3 size={20} /> : idx === 2 ? <Zap size={20} /> : <Trophy size={20} />}
                      </div>
                      {idx > 0 && user.level < (idx * 3) && <Lock size={16} className="text-gray-600" />}
                    </div>
                    <h3 className={`font-bold uppercase tracking-tighter ${selectedBatch === batch ? "text-[#00f3ff]" : "text-gray-400"}`}>{batch}</h3>
                    <p className="text-[10px] text-gray-600 uppercase mt-1">Batch {idx + 1}</p>
                    {selectedBatch === batch && <motion.div layoutId="activeBatch" className="absolute bottom-0 left-0 w-full h-1 bg-[#00f3ff]" />}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="text-sm uppercase tracking-widest text-gray-500">Available Challenges</h3>
                <div className="grid grid-cols-1 gap-3">
                  {challenges.map(challenge => (
                    <motion.div 
                      key={challenge.id}
                      whileHover={{ x: 5 }}
                      onClick={() => { setActiveChallenge(challenge); setCode(challenge.starter_code); setView("editor"); }}
                      className="p-4 border border-gray-800 bg-black/40 flex items-center justify-between cursor-pointer hover:border-[#00f3ff]/50 transition-all group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-2 h-2 rounded-full ${challenge.difficulty === "Easy" ? "bg-emerald-500" : challenge.difficulty === "Medium" ? "bg-amber-500" : "bg-red-500"}`} />
                        <div>
                          <h4 className="font-bold uppercase tracking-tighter group-hover:text-[#00f3ff] transition-colors">{challenge.title}</h4>
                          <p className="text-[10px] text-gray-500 uppercase">{challenge.difficulty} • {challenge.base_xp} XP</p>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-gray-600 group-hover:text-[#00f3ff]" />
                    </motion.div>
                  ))}
                  {challenges.length === 0 && (
                    <div className="p-12 border border-dashed border-gray-800 text-center text-gray-600 uppercase text-xs tracking-widest">
                      No challenges found in this sector.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {view === "editor" && activeChallenge && (
            <motion.div 
              key="editor"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="h-full flex flex-col space-y-4"
            >
              <div className="flex items-center justify-between">
                <button onClick={() => setView("dashboard")} className="text-xs uppercase tracking-widest text-gray-500 hover:text-[#00f3ff] flex items-center space-x-2">
                  <ChevronRight size={16} className="rotate-180" />
                  <span>Back to Grid</span>
                </button>
                <div className="flex items-center space-x-4">
                  <span className="text-xs uppercase tracking-widest text-gray-500">Language: <span className="text-[#00f3ff]">{activeChallenge.language}</span></span>
                  <span className="text-xs uppercase tracking-widest text-gray-500">Target: <span className="text-[#00f3ff]">{activeChallenge.base_xp} XP</span></span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                <div className="space-y-4">
                  <div className="p-6 cyber-border bg-black/50 h-full">
                    <h2 className="text-2xl font-bold tracking-tighter uppercase mb-4 text-[#00f3ff]">{activeChallenge.title}</h2>
                    <p className="text-gray-300 leading-relaxed mb-6">{activeChallenge.description}</p>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-900/50 border border-gray-800 rounded">
                        <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Requirements</h4>
                        <ul className="text-xs space-y-2 text-gray-400">
                          <li className="flex items-center space-x-2">
                            <CheckCircle2 size={12} className="text-[#00f3ff]" />
                            <span>Must return correct output</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <CheckCircle2 size={12} className="text-[#00f3ff]" />
                            <span>Optimized logic preferred</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-4">
                  {activeChallenge.type === 'coding' ? (
                    <div className="flex-1 relative">
                      <textarea 
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="w-full h-full bg-[#0a0a0a] border border-gray-800 p-4 font-mono text-sm text-[#00f3ff] focus:border-[#00f3ff] outline-none resize-none"
                        spellCheck={false}
                      />
                      <div className="absolute top-0 right-0 p-2 opacity-20 pointer-events-none">
                        <Code2 size={48} className="text-[#00f3ff]" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 space-y-4">
                      <div className="grid grid-cols-1 gap-3">
                        {JSON.parse(activeChallenge.options || "[]").map((option: string) => (
                          <button
                            key={option}
                            onClick={() => setCode(option)}
                            className={`p-4 border text-left transition-all ${code === option ? "cyber-border bg-[#00f3ff]/10 text-[#00f3ff]" : "border-gray-800 text-gray-400 hover:border-gray-600"}`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-4 h-4 rounded-full border ${code === option ? "border-[#00f3ff] bg-[#00f3ff]" : "border-gray-600"}`} />
                              <span className="font-bold uppercase tracking-tighter">{option}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex space-x-4">
                    <button 
                      onClick={handleSubmit}
                      className="flex-1 py-4 bg-[#00f3ff] text-black font-bold uppercase tracking-tighter hover:bg-[#00f3ff]/80 transition-all glitch-hover flex items-center justify-center space-x-2"
                    >
                      <Zap size={18} />
                      <span>{activeChallenge.type === 'coding' ? 'Execute Code' : 'Submit Answer'}</span>
                    </button>
                  </div>

                  {submissionResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 border ${submissionResult.success ? "border-emerald-500 bg-emerald-500/10" : "border-red-500 bg-red-500/10"} flex items-center space-x-3`}
                    >
                      {submissionResult.success ? <CheckCircle2 className="text-emerald-500" /> : <AlertCircle className="text-red-500" />}
                      <div>
                        <p className={`text-sm font-bold uppercase ${submissionResult.success ? "text-emerald-500" : "text-red-500"}`}>
                          {submissionResult.success ? "Validation Successful" : "Validation Failed"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {submissionResult.success ? `Earned ${submissionResult.xpEarned} XP. Level up progress updated.` : submissionResult.message}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {view === "leaderboard" && (
            <motion.div 
              key="leaderboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header>
                <h2 className="text-3xl font-bold tracking-tighter uppercase mb-1">Global Rankings</h2>
                <p className="text-gray-500 text-sm">The top neural architects in the sector.</p>
              </header>

              <div className="cyber-border bg-black/50 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      <th className="p-4 text-[10px] uppercase tracking-widest text-gray-500">Rank</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest text-gray-500">Architect</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest text-gray-500">Level</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest text-gray-500">Total XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((entry, idx) => (
                      <tr key={entry.username} className={`border-b border-gray-900 hover:bg-white/5 transition-colors ${entry.username === user.username ? "bg-[#00f3ff]/5" : ""}`}>
                        <td className="p-4 font-mono text-[#00f3ff]">{(idx + 1).toString().padStart(2, "0")}</td>
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gray-800 rounded flex items-center justify-center">
                              <User size={16} className="text-gray-400" />
                            </div>
                            <span className="font-bold uppercase tracking-tighter">{entry.username}</span>
                          </div>
                        </td>
                        <td className="p-4 font-mono">{entry.level}</td>
                        <td className="p-4 font-mono text-[#00f3ff]">{entry.xp.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {view === "skilltree" && (
            <motion.div 
              key="skilltree"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="p-8 cyber-border-magenta bg-black/50 max-w-md">
                <Zap className="w-16 h-16 text-[#ff00ff] mx-auto mb-4" />
                <h2 className="text-2xl font-bold tracking-tighter uppercase mb-2 neon-text-magenta">Neural Skill Tree</h2>
                <p className="text-gray-500 text-sm mb-6 uppercase tracking-widest">Access Restricted</p>
                <div className="p-4 bg-gray-900/50 border border-gray-800 rounded text-xs text-gray-400 mb-6">
                  Skill trees unlock at Level 10. Continue solving challenges to synchronize your neural pathways.
                </div>
                <button 
                  onClick={() => setView("dashboard")}
                  className="px-8 py-3 bg-[#ff00ff] text-white font-bold uppercase tracking-tighter hover:bg-[#ff00ff]/80 transition-all"
                >
                  Return to Grid
                </button>
              </div>
            </motion.div>
          )}
          {view === "badges" && (
            <motion.div 
              key="badges"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header>
                <h2 className="text-3xl font-bold tracking-tighter uppercase mb-1">Neural Badges</h2>
                <p className="text-gray-500 text-sm">Achievements earned through your neural journey.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {user.achievements.map(achievement => (
                  <motion.div 
                    key={achievement.id}
                    whileHover={{ scale: 1.02 }}
                    className="p-6 cyber-border bg-black/50 flex flex-col items-center text-center space-y-4"
                  >
                    <div className="p-4 bg-[#00f3ff]/10 rounded-full">
                      {achievement.icon === "Zap" ? <Zap className="text-[#00f3ff]" size={32} /> : 
                       achievement.icon === "Cpu" ? <Cpu className="text-[#00f3ff]" size={32} /> : 
                       achievement.icon === "Trophy" ? <Trophy className="text-[#00f3ff]" size={32} /> : 
                       <Terminal className="text-[#00f3ff]" size={32} />}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold tracking-tighter uppercase text-[#00f3ff]">{achievement.name}</h3>
                      <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">{achievement.description}</p>
                    </div>
                  </motion.div>
                ))}
                {user.achievements.length === 0 && (
                  <div className="col-span-full p-12 border border-dashed border-gray-800 text-center text-gray-600 uppercase text-xs tracking-widest">
                    No badges earned yet. Complete challenges to unlock achievements.
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-center md:justify-start space-x-3 p-3 transition-all relative group ${active ? "text-[#00f3ff]" : "text-gray-500 hover:text-gray-300"}`}
    >
      <div className={`${active ? "neon-text" : ""}`}>{icon}</div>
      <span className="hidden md:block text-sm font-bold uppercase tracking-tighter">{label}</span>
      {active && <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-full bg-[#00f3ff] hidden md:block" />}
    </button>
  );
}

