import { useEffect, useState } from "react";
import { Calendar, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getWellnessPlans,
  createWellnessPlan,
  updateWellnessPlanStatus,
  deleteWellnessPlan,
} from "../api/wellness";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export default function WellnessPlan() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", start_date: todayString(), end_date: "" });
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await getWellnessPlans(token);
      setPlans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const payload = {
        title: form.title,
        start_date: form.start_date,
        end_date: form.end_date || null,
      };
      await createWellnessPlan(token, payload);
      setForm({ title: "", start_date: todayString(), end_date: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleSetActive(planId) {
  setError("");
  try {
    await updateWellnessPlanStatus(token, planId, "ACTIVE");
    navigate("/daily-tracker");
  } catch (err) {
    setError(err.message);
  }
}

  async function handleDelete(planId) {
    if (!window.confirm("Delete this plan? This also removes its daily tracking history.")) {
      return;
    }
    setError("");
    try {
      await deleteWellnessPlan(token, planId);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <Layout>
        <p className="text-sm text-gray-400">Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-900">Wellness Plan</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm bg-amber-800 hover:bg-amber-900 text-white font-medium px-4 py-2 rounded-xl transition"
        >
          {showForm ? "Cancel" : "New Plan"}
        </button>
      </div>
      <p className="text-gray-500 text-sm mb-6">
        Create a plan around any routine you want to track — skincare or otherwise.
        The active plan is the one used by Daily Tracker.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-xl">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-gray-200 rounded-2xl p-6 max-w-xl mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              placeholder="e.g. Acne Care Routine, Gym Routine, My Morning Routine"
              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              required
              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date (optional)
            </label>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={creating}
              className="bg-amber-800 hover:bg-amber-900 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-xl transition"
            >
              {creating ? "Creating..." : "Create Plan"}
            </button>
          </div>
        </form>
      )}

      {plans.length === 0 && !showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-xl text-sm text-gray-500">
          No wellness plans yet. Click "New Plan" to create one.
        </div>
      )}

      <div className="flex flex-col gap-3 max-w-xl">
        {plans.map((p) => (
          <div
            key={p.plan_id}
            className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between"
          >
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-amber-700 mt-0.5" />
              <div>
                <div className="font-medium text-gray-800 text-sm">{p.title}</div>
                <div className="text-xs text-gray-500">
                  {p.start_date}
                  {p.end_date ? ` → ${p.end_date}` : " · ongoing"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {p.status === "ACTIVE" ? (
                <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-3 py-1 rounded-full">
                  <Check className="w-3 h-3" /> Active
                </span>
              ) : (
                <button
                  onClick={() => handleSetActive(p.plan_id)}
                  className="text-xs text-gray-500 hover:text-amber-800 underline"
                >
                  Set as active
                </button>
              )}
              <button
                onClick={() => handleDelete(p.plan_id)}
                className="text-xs text-red-400 hover:text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}