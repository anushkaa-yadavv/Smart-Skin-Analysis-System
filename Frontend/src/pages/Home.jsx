import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Droplet,
  Moon,
  Activity as ActivityIcon,
  Bell,
  MessageCircle,
  Camera,
  Sparkles,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getLifestyleRecords } from "../api/client";
import Layout from "../components/Layout";
import capybaraHero from "../assets/capybarahome.png";

const GOALS = {
  water_ml: 2000,
  sleep_hours: 8,
  activity_min: 30,
};

const SAMPLE_ROUTINE = [
  { id: "cleanse-am", label: "Gentle cleanser", when: "Morning" },
  { id: "spf", label: "Moisturizer + sunscreen", when: "Morning" },
  { id: "water", label: "Reach your water goal", when: "Daytime" },
  { id: "cleanse-pm", label: "Cleanse + moisturize", when: "Evening" },
];

function todayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayDisplay() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProgressRing({ value, goal, color, track, children }) {
  const size = 72;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = value == null ? 0 : Math.min(value / goal, 1);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

function StatCard({ label, valueText, goalText, value, goal, color, track, icon }) {
  const logged = value != null;
  return (
    <Link
      to="/daily-tracker"
      className="group flex items-center justify-between bg-[#FFFDF9] border border-[#D9C8B4] rounded-2xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#8B5E3C] transition"
    >
      <div className="flex items-center gap-4">
        <ProgressRing value={value} goal={goal} color={color} track={track}>
          {icon}
        </ProgressRing>
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#2B2523] uppercase tracking-wider">
            {label}
          </div>
          <div className="text-xl font-extrabold text-[#1A1817]">
            {logged ? valueText : "0"}
          </div>
          <div className="text-xs font-medium text-[#5A5049]">{goalText}</div>
        </div>
      </div>
      {!logged && (
        <span className="text-xs font-bold text-[#6B4429] flex items-center gap-1 group-hover:underline">
          Log now
          <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-1" />
        </span>
      )}
    </Link>
  );
}

function HeroCard({ to, icon, title, subtitle, primary = false }) {
  const base =
    "group relative rounded-xl p-4 border transition duration-200 hover:-translate-y-0.5 flex flex-col justify-between";
  const style = primary
    ? "bg-[#6B4429] border-[#4A2D17] shadow-md hover:bg-[#5A3920]"
    : "bg-[#FFFDF9] border-[#E2D2C0] shadow-sm hover:border-[#8B5E3C] hover:shadow-md";

  return (
    <Link to={to} className={`${base} ${style}`}>
      {primary && (
        <span className="absolute -top-2.5 right-3 bg-[#F6D9A8] text-[#4A2D17] text-[10px] font-extrabold uppercase tracking-wider rounded-full px-2 py-0.5 shadow-sm">
          Start here
        </span>
      )}
      <div>
        <div className="flex items-start justify-between mb-3">
          {icon}
          <ArrowRight
            className={`w-4 h-4 transition ${
              primary
                ? "text-white/80 group-hover:text-white group-hover:translate-x-1"
                : "text-[#6B4429] group-hover:translate-x-1"
            }`}
          />
        </div>
        <div
          className={`font-bold text-sm ${
            primary ? "text-white" : "text-[#1A1817]"
          }`}
        >
          {title}
        </div>
        <div
          className={`text-xs mt-0.5 font-medium ${
            primary ? "text-[#E6D4C3]" : "text-[#5A5049]"
          }`}
        >
          {subtitle}
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const { user, token } = useAuth();
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [done, setDone] = useState({});

  useEffect(() => {
    async function loadRecords() {
      try {
        const records = await getLifestyleRecords(token);
        const match = records.find((r) => r.record_date === todayString());
        setTodayRecord(match || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadRecords();
  }, [token]);

  const water = todayRecord?.water_intake_ml ?? null;
  const sleep =
    todayRecord?.sleep_hours != null ? Number(todayRecord.sleep_hours) : null;
  const activity = todayRecord?.activity_duration_min ?? null;

  const doneCount = SAMPLE_ROUTINE.filter((t) => done[t.id]).length;
  const routinePct = Math.round((doneCount / SAMPLE_ROUTINE.length) * 100);

  return (
    <Layout>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1A1817]">
            Good morning, {user?.name || "Anushka"} 🌻
          </h1>
          <p className="text-[#4A423C] text-sm font-semibold mt-1">
            Let's take care of your skin and wellness, one step at a time.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full hover:bg-[#EAE0D3] transition">
            <Bell className="w-5 h-5 text-[#2B2523]" />
          </button>
          <div className="w-9 h-9 rounded-full bg-[#6B4429] text-white flex items-center justify-center text-sm font-bold shadow-sm">
            {user?.name?.[0]?.toUpperCase() || "?"}
          </div>
        </div>
      </div>

      {/* Optimized Hero Banner */}
      <div className="relative bg-gradient-to-r from-[#F5DAC1] via-[#EBCBB0] to-[#E2BD9E] border border-[#D0B193] rounded-3xl p-6 md:p-7 mb-8 overflow-hidden shadow-sm">
        <div className="max-w-3xl pr-0 lg:pr-36">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#1A1817] mb-1">
            How can I help you today?
          </h2>
          <p className="text-[#3A332E] text-sm font-semibold mb-5">
            Tell me what's on your mind. We'll build your plan around you.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <HeroCard
              to="/knowledge-support"
              icon={<MessageCircle className="w-5 h-5 text-[#8B4513]" />}
              title="I have a skin concern"
              subtitle="Tell me what's bothering you"
            />
            <HeroCard
              primary
              to="/skin-analysis"
              icon={<Camera className="w-5 h-5 text-white" />}
              title="Analyze my skin"
              subtitle="Upload an image when you're ready"
            />
            <HeroCard
              to="/knowledge-support"
              icon={<Sparkles className="w-5 h-5 text-[#6B4429]" />}
              title="Ask a question"
              subtitle="Get general skin & wellness guidance"
            />
          </div>
        </div>

        {/* Mascot + Speech Bubble */}
        <div className="hidden lg:flex flex-col items-center absolute bottom-0 right-6 w-48 pointer-events-none">
          <div className="mb-2 bg-white border border-[#D9BC9C] rounded-2xl shadow-md px-3 py-1.5 text-xs font-bold text-[#1A1817] text-center pointer-events-auto relative">
            Hi! I'm here whenever you need me.
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-r border-b border-[#D9BC9C] rotate-45" />
          </div>

          <img
            src={capybaraHero}
            alt="Skinfix Capybara Mascot"
            className="w-40 h-auto block object-bottom drop-shadow-sm"
          />
        </div>
      </div>

      {/* Today's Snapshot */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-[#1A1817]">Today's Snapshot</h2>
        <span className="text-xs font-bold text-[#4A2D17] bg-[#EAD8C3] border border-[#D9C5B0] rounded-full px-3 py-1">
          {todayDisplay()}
        </span>
      </div>

      {loading && (
        <p className="text-sm font-semibold text-[#5A5049] mb-6">
          Loading snapshot...
        </p>
      )}
      {error && (
        <p className="text-sm font-semibold text-red-700 mb-6">{error}</p>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Hydration"
            value={water}
            goal={GOALS.water_ml}
            valueText={water != null ? `${(water / 1000).toFixed(1)} L` : ""}
            goalText={`of ${(GOALS.water_ml / 1000).toFixed(1)} L goal`}
            color="#2F6F73"
            track="#D2E3E2"
            icon={<Droplet className="w-5 h-5 text-[#2F6F73]" />}
          />
          <StatCard
            label="Sleep"
            value={sleep}
            goal={GOALS.sleep_hours}
            valueText={sleep != null ? `${sleep} hrs` : ""}
            goalText={`of ${GOALS.sleep_hours} hrs goal`}
            color="#3E6B44"
            track="#D4E4D6"
            icon={<Moon className="w-5 h-5 text-[#3E6B44]" />}
          />
          <StatCard
            label="Activity"
            value={activity}
            goal={GOALS.activity_min}
            valueText={activity != null ? `${activity} min` : ""}
            goalText={`of ${GOALS.activity_min} min goal`}
            color="#A84B1E"
            track="#F2DCD0"
            icon={<ActivityIcon className="w-5 h-5 text-[#A84B1E]" />}
          />
        </div>
      )}

      {/* Routine + Insight + Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Routine */}
        <div className="bg-[#FFFDF9] border border-[#D9C8B4] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#6B4429]" />
              <h3 className="text-base font-bold text-[#1A1817]">
                Today's Routine
              </h3>
            </div>
            <span className="text-xs font-bold text-[#1A1817] bg-[#EAE0D3] rounded-full px-2.5 py-0.5">
              {doneCount}/{SAMPLE_ROUTINE.length}
            </span>
          </div>
          <p className="text-xs font-medium text-[#5A5049] mb-4">
            Sample routine. Your personalized plan will replace this.
          </p>

          <div className="h-2 w-full bg-[#EAE0D3] rounded-full mb-4 overflow-hidden">
            <div
              className="h-full bg-[#6B4429] rounded-full transition-all duration-500"
              style={{ width: `${routinePct}%` }}
            />
          </div>

          <ul className="flex flex-col gap-1.5">
            {SAMPLE_ROUTINE.map((task) => (
              <li key={task.id}>
                <label className="flex items-center gap-3 rounded-lg px-2.5 py-2 cursor-pointer hover:bg-[#F3E8D8] transition">
                  <input
                    type="checkbox"
                    checked={!!done[task.id]}
                    onChange={() =>
                      setDone((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                    }
                    className="w-4 h-4 accent-[#6B4429] cursor-pointer rounded"
                  />
                  <span
                    className={`text-sm font-semibold ${
                      done[task.id]
                        ? "line-through text-[#8A7E75]"
                        : "text-[#1A1817]"
                    }`}
                  >
                    {task.label}
                  </span>
                  <span className="ml-auto text-[11px] font-bold text-[#6B5B50]">
                    {task.when}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        {/* Insight */}
        <div className="bg-[#D9E6CF] border border-[#B1C9A1] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#1B331E] mb-2">
              Your Skinfix Insight
            </h3>
            <p className="text-sm font-medium text-[#2C4730] leading-relaxed">
              Coming soon — personalized AI insights based on your plan,
              schedule, and preferences.
            </p>
          </div>
        </div>

        {/* Quick Access */}
        <div className="bg-[#FFFDF9] border border-[#D9C8B4] rounded-2xl p-5 shadow-sm">
          <h3 className="text-base font-bold text-[#1A1817] mb-3">
            Quick Access
          </h3>
          <div className="flex flex-col gap-1">
            {[
              ["/skin-analysis", "Skin Analysis", "Review your previous analyses"],
              ["/wellness-plan", "Wellness Plan", "View your personalized routine"],
              ["/progress", "Progress", "See what has changed over time"],
            ].map(([to, name, desc]) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center justify-between rounded-lg p-2 text-sm text-[#2B2523] hover:bg-[#F3E8D8] transition"
              >
                <div>
                  <span className="font-bold text-[#1A1817]">{name}</span>
                  <p className="text-xs text-[#5A5049]">{desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-[#6B4429] opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}