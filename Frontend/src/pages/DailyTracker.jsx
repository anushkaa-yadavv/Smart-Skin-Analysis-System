import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  Droplet,
  Moon,
  Camera,
  Flame,
  Settings2,
  Plus,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getWellnessPlans, createWellnessPlan } from "../api/wellness";
import {
  getLifestyleRecords,
  createLifestyleRecord,
  updateLifestyleRecord,
} from "../api/client";
import { getSkinAnalyses, uploadSkinAnalysis, imageUrl } from "../api/skinAnalysis";
import {
  getSteps,
  createStep,
  deleteStep,
  getAllStepCompletions,
  setStepCompletion,
} from "../api/planSteps";
import Layout from "../components/Layout";

const WATER_GOAL_ML = 2000;
const SLEEP_GOAL_HOURS = 8;
const SKIN_TAGS = ["Clear", "Oily", "Irritated", "Breakout"];

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function last30Days() {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function heatColor(ratio) {
  if (ratio === 0) return "bg-gray-100";
  if (ratio <= 0.25) return "bg-amber-100";
  if (ratio <= 0.5) return "bg-amber-300";
  if (ratio <= 0.75) return "bg-amber-500";
  return "bg-amber-700";
}

export default function DailyTracker() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [plan, setPlan] = useState(null);
  const [planForm, setPlanForm] = useState({ title: "" });
  const [creatingPlan, setCreatingPlan] = useState(false);

  const [steps, setSteps] = useState([]);
  const [newStepLabel, setNewStepLabel] = useState("");
  const [addingStep, setAddingStep] = useState(false);
  const [stepCompletions, setStepCompletions] = useState([]); // all, for this user

  const [lifestyleRecords, setLifestyleRecords] = useState([]);
  const [savingLifestyle, setSavingLifestyle] = useState(false);
  const [sleepInput, setSleepInput] = useState("");

  const [todayPhoto, setTodayPhoto] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function loadEverything() {
    setLoading(true);
    setError("");
    try {
      const plans = await getWellnessPlans(token);
      const activePlan = plans.find((p) => p.status === "ACTIVE") || plans[0] || null;
      setPlan(activePlan);

      if (activePlan) {
        const planSteps = await getSteps(token, activePlan.plan_id);
        setSteps(planSteps);
      } else {
        setSteps([]);
      }

      const allCompletions = await getAllStepCompletions(token);
      setStepCompletions(allCompletions);

      const lsRecords = await getLifestyleRecords(token);
      setLifestyleRecords(lsRecords);
      const todayLs = lsRecords.find((r) => r.record_date === todayString());
      setSleepInput(todayLs?.sleep_hours != null ? String(todayLs.sleep_hours) : "");

      const analyses = await getSkinAnalyses(token);
      const todayAnalysis = analyses.find(
        (a) => new Date(a.created_at).toISOString().slice(0, 10) === todayString()
      );
      setTodayPhoto(todayAnalysis || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEverything();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCreatePlan(e) {
    e.preventDefault();
    setCreatingPlan(true);
    setError("");
    try {
      const newPlan = await createWellnessPlan(token, {
        title: planForm.title,
        start_date: todayString(),
      });
      setPlan(newPlan);
      setSteps([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingPlan(false);
    }
  }

  // ---- Custom steps ----
  async function handleAddStep(e) {
    e.preventDefault();
    if (!newStepLabel.trim()) return;
    setAddingStep(true);
    setError("");
    try {
      const step = await createStep(token, plan.plan_id, newStepLabel.trim());
      setSteps((prev) => [...prev, step]);
      setNewStepLabel("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingStep(false);
    }
  }

  async function handleDeleteStep(stepId) {
    setError("");
    try {
      await deleteStep(token, plan.plan_id, stepId);
      setSteps((prev) => prev.filter((s) => s.step_id !== stepId));
    } catch (err) {
      setError(err.message);
    }
  }

  function isStepCompleted(stepId, date) {
    const row = stepCompletions.find((c) => c.step_id === stepId && c.record_date === date);
    return row?.completed || false;
  }

  async function toggleStep(stepId) {
    setError("");
    const current = isStepCompleted(stepId, todayString());
    try {
      const updated = await setStepCompletion(token, stepId, todayString(), !current);
      setStepCompletions((prev) => {
        const withoutThis = prev.filter(
          (c) => !(c.step_id === stepId && c.record_date === todayString())
        );
        return [...withoutThis, updated];
      });
    } catch (err) {
      setError(err.message);
    }
  }

  // ---- Lifestyle metrics ----
  function getTodayLifestyle() {
    return lifestyleRecords.find((r) => r.record_date === todayString()) || null;
  }

  async function ensureTodayLifestyle() {
    const existing = getTodayLifestyle();
    if (existing) return existing;
    const created = await createLifestyleRecord(token, { record_date: todayString() });
    setLifestyleRecords((prev) => [...prev, created]);
    return created;
  }

  function replaceTodayLifestyle(updated) {
    setLifestyleRecords((prev) => {
      const without = prev.filter((r) => r.record_date !== todayString());
      return [...without, updated];
    });
  }

  async function addWater(amountMl) {
    setSavingLifestyle(true);
    setError("");
    try {
      const record = await ensureTodayLifestyle();
      const newAmount = (record.water_intake_ml || 0) + amountMl;
      const updated = await updateLifestyleRecord(token, record.lifestyle_id, {
        water_intake_ml: newAmount,
      });
      replaceTodayLifestyle(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingLifestyle(false);
    }
  }

  async function saveSleep() {
    const hours = parseFloat(sleepInput);
    if (isNaN(hours) || hours < 0 || hours > 24) {
      setError("Enter a valid number of sleep hours (0-24).");
      return;
    }
    setSavingLifestyle(true);
    setError("");
    try {
      const record = await ensureTodayLifestyle();
      const updated = await updateLifestyleRecord(token, record.lifestyle_id, {
        sleep_hours: hours,
      });
      replaceTodayLifestyle(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingLifestyle(false);
    }
  }

  async function setSkinTag(tag) {
    setSavingLifestyle(true);
    setError("");
    try {
      const record = await ensureTodayLifestyle();
      const newTag = record.notes === tag ? null : tag;
      const updated = await updateLifestyleRecord(token, record.lifestyle_id, {
        notes: newTag,
      });
      replaceTodayLifestyle(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingLifestyle(false);
    }
  }

  // ---- Photo quick-log ----
  async function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError("");
    try {
      const analysis = await uploadSkinAnalysis(token, file);
      setTodayPhoto(analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  if (loading) {
    return (
      <Layout>
        <p className="text-sm text-gray-400">Loading...</p>
      </Layout>
    );
  }

  if (!plan) {
    return (
      <Layout>
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Daily Tracker</h1>
        <p className="text-gray-500 text-sm mb-6">
          You need a wellness plan before you can track daily adherence.
        </p>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-md">
            {error}
          </div>
        )}

        <form
          onSubmit={handleCreatePlan}
          className="bg-white border border-gray-200 rounded-2xl p-6 max-w-md"
        >
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Plan title
          </label>
          <input
            value={planForm.title}
            onChange={(e) => setPlanForm({ title: e.target.value })}
            required
            placeholder="e.g. My Skincare Routine, Study Schedule, Gym Routine"
            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            type="submit"
            disabled={creatingPlan}
            className="bg-amber-800 hover:bg-amber-900 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-xl transition"
          >
            {creatingPlan ? "Creating..." : "Create Plan"}
          </button>
        </form>
      </Layout>
    );
  }

  const todayLifestyle = getTodayLifestyle();
  const waterMl = todayLifestyle?.water_intake_ml || 0;
  const waterPct = Math.min(100, (waterMl / WATER_GOAL_ML) * 100);
  const sleepHours = todayLifestyle?.sleep_hours;
  const sleepPct = sleepHours != null ? Math.min(100, (sleepHours / SLEEP_GOAL_HOURS) * 100) : 0;

  const completedStepsToday = steps.filter((s) => isStepCompleted(s.step_id, todayString())).length;

  // Composite day ratio for heatmap: steps + 3 lifestyle signals (water, sleep, tag)
  const days = last30Days();
  const dayRatios = days.map((date) => {
    const lsForDay = lifestyleRecords.find((r) => r.record_date === date);
    const signals = [
      lsForDay?.water_intake_ml > 0,
      lsForDay?.sleep_hours != null,
      !!lsForDay?.notes,
    ];
    const stepSignals = steps.map((s) => isStepCompleted(s.step_id, date));
    const allSignals = [...signals, ...stepSignals];
    if (allSignals.length === 0) return 0;
    const completed = allSignals.filter(Boolean).length;
    return completed / allSignals.length;
  });

  let streak = 0;
  for (let i = dayRatios.length - 1; i >= 0; i--) {
    if (dayRatios[i] > 0) streak++;
    else break;
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-900">Daily Tracker</h1>
        <Link
          to="/wellness-plan"
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-800"
        >
          <Settings2 className="w-3.5 h-3.5" />
          Manage Plans
        </Link>
      </div>
      <p className="text-gray-500 text-sm mb-6">
        {plan.title} · {todayString()}
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Droplet className="w-4 h-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-700">Hydration</h3>
              </div>
              <div className="text-2xl font-semibold text-gray-900 mb-1">
                {(waterMl / 1000).toFixed(2)} L
                <span className="text-sm font-normal text-gray-400"> / {(WATER_GOAL_ML / 1000).toFixed(1)} L</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-blue-400 transition-all" style={{ width: `${waterPct}%` }} />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => addWater(250)}
                  disabled={savingLifestyle}
                  className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 disabled:opacity-50"
                >
                  +250ml
                </button>
                <button
                  onClick={() => addWater(500)}
                  disabled={savingLifestyle}
                  className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 disabled:opacity-50"
                >
                  +500ml
                </button>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Moon className="w-4 h-4 text-green-600" />
                <h3 className="text-sm font-semibold text-gray-700">Sleep</h3>
              </div>
              <div className="text-2xl font-semibold text-gray-900 mb-1">
                {sleepHours != null ? `${sleepHours} hrs` : "—"}
                <span className="text-sm font-normal text-gray-400"> / {SLEEP_GOAL_HOURS} hrs</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-green-500 transition-all" style={{ width: `${sleepPct}%` }} />
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={sleepInput}
                  onChange={(e) => setSleepInput(e.target.value)}
                  placeholder="hrs"
                  className="w-20 border border-gray-200 bg-gray-50 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <button
                  onClick={saveSleep}
                  disabled={savingLifestyle}
                  className="text-xs font-medium bg-green-50 text-green-700 px-3 py-1.5 rounded-full hover:bg-green-100 disabled:opacity-50"
                >
                  Log
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">How's your skin today?</h3>
            <div className="flex flex-wrap gap-2">
              {SKIN_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSkinTag(tag)}
                  disabled={savingLifestyle}
                  className={`text-xs font-medium px-4 py-2 rounded-full transition disabled:opacity-50 ${
                    todayLifestyle?.notes === tag
                      ? "bg-amber-800 text-white"
                      : "bg-gray-50 border border-gray-200 text-gray-600 hover:bg-orange-50"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-gray-700">{plan.title} — Steps</h3>
              <span className="text-xs text-gray-400">
                {completedStepsToday} / {steps.length} completed
              </span>
            </div>

            {steps.length === 0 && (
              <p className="text-sm text-gray-400 mb-4">
                No steps yet — add anything you want to track below (e.g. "Running", "Study time", "Vitamin C Serum").
              </p>
            )}

            <div className="flex flex-col gap-3 mb-4">
              {steps.map((step) => {
                const checked = isStepCompleted(step.step_id, todayString());
                return (
                  <div key={step.step_id} className="flex items-center justify-between group">
                    <button
                      onClick={() => toggleStep(step.step_id)}
                      className="flex items-center gap-3 text-left flex-1"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-300" />
                      )}
                      <span className={`text-sm ${checked ? "text-gray-800" : "text-gray-500"}`}>
                        {step.label}
                      </span>
                    </button>
                    <button
                      onClick={() => handleDeleteStep(step.step_id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleAddStep} className="flex gap-2">
              <input
                value={newStepLabel}
                onChange={(e) => setNewStepLabel(e.target.value)}
                placeholder="Add a step, e.g. Running, Study time, Gentle Cleanser"
                className="flex-1 border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <button
                type="submit"
                disabled={addingStep}
                className="flex items-center gap-1 text-xs font-medium bg-amber-800 hover:bg-amber-900 disabled:opacity-50 text-white px-4 py-2 rounded-xl transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {steps.length > 0 && (
              <div className="mt-5 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-700 transition-all"
                  style={{ width: `${(completedStepsToday / steps.length) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-semibold text-gray-700">
                {streak} day{streak === 1 ? "" : "s"} streak
              </h3>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {dayRatios.map((ratio, i) => (
                <div
                  key={i}
                  title={days[i]}
                  className={`w-full aspect-square rounded transition-colors ${heatColor(ratio)}`}
                />
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Last 30 days</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Today's Photo</h3>
            {todayPhoto ? (
              <img
                src={imageUrl(todayPhoto.image_path)}
                alt=""
                className="w-full aspect-square object-cover rounded-xl mb-3"
              />
            ) : (
              <div className="w-full aspect-square bg-gray-50 rounded-xl flex flex-col items-center justify-center gap-2 mb-3">
                <Camera className="w-8 h-8 text-gray-300" />
                <span className="text-xs text-gray-400">No photo yet</span>
              </div>
            )}
            <label className="flex items-center justify-center gap-2 text-xs font-medium bg-amber-800 hover:bg-amber-900 text-white py-2.5 rounded-xl cursor-pointer transition">
              <Camera className="w-3.5 h-3.5" />
              {uploadingPhoto
                ? "Uploading..."
                : todayPhoto
                ? "Replace Photo"
                : "Capture Today's Snap"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </Layout>
  );
}