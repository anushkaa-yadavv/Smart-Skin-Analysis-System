import { useEffect, useState } from "react";
import { Camera, Upload } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getSkinAnalyses, uploadSkinAnalysis, imageUrl } from "../api/skinAnalysis";
import Layout from "../components/Layout";

export default function SkinAnalysis() {
  const { token } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await getSkinAnalyses(token);
      setAnalyses(data);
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

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      await uploadSkinAnalysis(token, file);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Skin Analysis</h1>
      <p className="text-gray-500 text-sm mb-6">
        Upload a photo to track over time. AI-based analysis is coming soon —
        for now, your photo is saved and queued.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-xl">
          {error}
        </div>
      )}

      <label className="inline-flex items-center gap-2 bg-amber-800 hover:bg-amber-900 text-white font-medium py-2.5 px-6 rounded-xl transition cursor-pointer mb-8 w-fit">
        <Upload className="w-4 h-4" />
        {uploading ? "Uploading..." : "Upload Photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      {!loading && analyses.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-xl text-center">
          <Camera className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">No photos uploaded yet.</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {analyses.map((a) => (
          <div
            key={a.analysis_id}
            className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
          >
            <img
              src={imageUrl(a.image_path)}
              alt=""
              className="w-full aspect-square object-cover"
            />
            <div className="p-3">
              <div className="text-xs text-gray-400">
                {new Date(a.created_at).toLocaleDateString()}
              </div>
              <div className="text-xs font-medium text-amber-700 mt-1">
                {a.analysis_status === "PENDING"
                  ? "Analysis pending"
                  : a.analysis_status || "Pending"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}