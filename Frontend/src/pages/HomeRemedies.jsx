import { useEffect, useState } from "react";
import { Heart, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRemedies, getConcerns, saveRemedy, unsaveRemedy } from "../api/remedies";
import Layout from "../components/Layout";

export default function HomeRemedies() {
  const { token } = useAuth();
  const [remedies, setRemedies] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [activeConcern, setActiveConcern] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  async function load(concern) {
    setLoading(true);
    setError("");
    try {
      const data = await getRemedies(token, { concern });
      setRemedies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function init() {
      try {
        const c = await getConcerns(token);
        setConcerns(c);
      } catch (err) {
        setError(err.message);
      }
      await load(null);
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function handleFilter(concern) {
    setActiveConcern(concern);
    load(concern);
  }

  async function toggleSave(remedy) {
    try {
      if (remedy.is_saved) {
        await unsaveRemedy(token, remedy.remedy_id);
      } else {
        await saveRemedy(token, remedy.remedy_id);
      }
      setRemedies((prev) =>
        prev.map((r) =>
          r.remedy_id === remedy.remedy_id ? { ...r, is_saved: !r.is_saved } : r
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Home Remedies</h1>
      <p className="text-gray-500 text-sm mb-5">
        Traditional, well-known remedies — not a substitute for medical advice.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-xl">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => handleFilter(null)}
          className={`text-xs font-medium px-4 py-2 rounded-full transition ${
            activeConcern === null
              ? "bg-amber-800 text-white"
              : "bg-white border border-gray-200 text-gray-600 hover:bg-orange-50"
          }`}
        >
          All
        </button>
        {concerns.map((c) => (
          <button
            key={c}
            onClick={() => handleFilter(c)}
            className={`text-xs font-medium px-4 py-2 rounded-full capitalize transition ${
              activeConcern === c
                ? "bg-amber-800 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-orange-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      <style>{`
        @media (min-width: 640px) { .remedy-grid { column-count: 2; } }
        @media (min-width: 1024px) { .remedy-grid { column-count: 3; } }
      `}</style>
      <div className="remedy-grid" style={{ columnGap: "1rem" }}>
        {remedies.map((r) => (
          <div
            key={r.remedy_id}
            className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-4 break-inside-avoid"
          >
            <div className="w-full aspect-[4/3] bg-orange-50 flex items-center justify-center overflow-hidden">
              <img
                src={`/remedies/${r.image_filename}`}
                alt={r.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "flex";
                }}
              />
              <div className="hidden w-full h-full items-center justify-center text-orange-200 text-4xl">
                🌿
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-medium text-gray-800 text-sm">{r.title}</h3>
                <button onClick={() => toggleSave(r)} className="shrink-0">
                  <Heart
                    className={`w-4 h-4 ${
                      r.is_saved ? "fill-red-500 text-red-500" : "text-gray-300"
                    }`}
                  />
                </button>
              </div>
              <span className="inline-block text-xs capitalize bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full mb-2">
                {r.skin_concern}
              </span>
              <p className="text-xs text-gray-500 mb-3">{r.description}</p>

              {expandedId === r.remedy_id ? (
                <div className="text-xs text-gray-600 space-y-2">
                  <div>
                    <span className="font-medium">Ingredients: </span>
                    {r.ingredients}
                  </div>
                  <div>
                    <span className="font-medium">Steps: </span>
                    {r.steps}
                  </div>
                  {r.caution_note && (
                    <div className="flex items-start gap-1.5 text-amber-700 bg-amber-50 rounded-lg p-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{r.caution_note}</span>
                    </div>
                  )}
                  <button
                    onClick={() => setExpandedId(null)}
                    className="text-orange-600 font-medium"
                  >
                    Show less
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setExpandedId(r.remedy_id)}
                  className="text-xs text-orange-600 font-medium"
                >
                  View details
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}