import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getProgressRecords } from "../api/progress";
import Layout from "../components/Layout";

export default function Progress() {
  const { token } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await getProgressRecords(token);
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Progress</h1>
      <p className="text-gray-500 text-sm mb-6">
        See how your skin and habits have changed over time.
      </p>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && records.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-xl text-center">
          <TrendingUp className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">
            No progress records yet. These are generated automatically once
            you've completed a few skin analyses — that feature is still
            being built.
          </p>
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="flex flex-col gap-3 max-w-xl">
          {records.map((r) => (
            <div
              key={r.progress_id}
              className="bg-white border border-gray-200 rounded-2xl p-5"
            >
              <div className="text-sm font-medium text-gray-800 mb-1">
                {r.record_date}
              </div>
              {r.routine_adherence != null && (
                <div className="text-xs text-gray-500">
                  Routine adherence: {r.routine_adherence}%
                </div>
              )}
              {r.comparison_notes && (
                <p className="text-sm text-gray-600 mt-2">{r.comparison_notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}