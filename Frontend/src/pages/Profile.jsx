import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getProfile, createProfile, updateProfile } from "../api/profile";
import Layout from "../components/Layout";

const emptyForm = {
  age_group: "",
  skin_type: "",
  primary_goal: "",
  occupation_type: "",
  work_start_time: "",
  work_end_time: "",
};

export default function Profile() {
  const { token, user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const profile = await getProfile(token);
        if (profile) {
          setExists(true);
          setForm({
            age_group: profile.age_group || "",
            skin_type: profile.skin_type || "",
            primary_goal: profile.primary_goal || "",
            occupation_type: profile.occupation_type || "",
            work_start_time: profile.work_start_time || "",
            work_end_time: profile.work_end_time || "",
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setSaving(true);

    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v === "" ? null : v])
    );

    try {
      if (exists) {
        await updateProfile(token, payload);
      } else {
        await createProfile(token, payload);
        setExists(true);
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Profile</h1>
      <p className="text-gray-500 text-sm mb-6">
        {user?.name} · {user?.email}
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-xl">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-2 max-w-xl">
          Profile saved.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Age Group
          </label>
          <input
            name="age_group"
            value={form.age_group}
            onChange={handleChange}
            placeholder="e.g. 18-25"
            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Skin Type
          </label>
          <input
            name="skin_type"
            value={form.skin_type}
            onChange={handleChange}
            placeholder="e.g. oily"
            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Goal
          </label>
          <input
            name="primary_goal"
            value={form.primary_goal}
            onChange={handleChange}
            placeholder="e.g. Reduce acne"
            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Occupation Type
          </label>
          <input
            name="occupation_type"
            value={form.occupation_type}
            onChange={handleChange}
            placeholder="e.g. student"
            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Work Start
            </label>
            <input
              type="time"
              name="work_start_time"
              value={form.work_start_time}
              onChange={handleChange}
              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Work End
            </label>
            <input
              type="time"
              name="work_end_time"
              value={form.work_end_time}
              onChange={handleChange}
              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-amber-800 hover:bg-amber-900 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-xl transition"
          >
            {saving ? "Saving..." : exists ? "Update Profile" : "Create Profile"}
          </button>
        </div>
      </form>
    </Layout>
  );
}