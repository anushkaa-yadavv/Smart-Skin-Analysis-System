
import { useEffect, useState } from "react";
import { Camera, Upload, Brain, CalendarDays, Info } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getSkinAnalyses,
  uploadSkinAnalysis,
  imageUrl,
} from "../api/skinAnalysis";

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
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load();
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
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Skin Analysis
      </h1>

      <p className="text-gray-500 text-sm mb-6">
        Upload a facial skin photo to receive an AI-generated skin type
        estimate and track your results over time.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 max-w-xl">
          {error}
        </div>
      )}

      <label className="inline-flex items-center gap-2 bg-amber-800 hover:bg-amber-900 text-white font-medium py-2.5 px-6 rounded-xl transition cursor-pointer mb-6 w-fit">
        <Upload className="w-4 h-4" />
        {uploading ? "Analyzing..." : "Upload Photo"}

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>

      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 max-w-3xl">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-900">
          This AI system provides an educational skin-type estimate.
          It is not a medical diagnosis or a substitute for professional
          dermatological advice. Model scores are not calibrated probabilities.
        </p>
      </div>

      {loading && (
        <p className="text-sm text-gray-400">Loading your analyses...</p>
      )}

      {!loading && analyses.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-xl text-center">
          <Camera className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">
            No photos uploaded yet. Upload your first photo to begin.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {analyses.map((a) => {
          const classScores = a.class_scores || {};
          const modelScore =
            a.model_score_percent ??
            (a.confidence_score != null
              ? Number(a.confidence_score) * 100
              : null);

          return (
            <div
              key={a.analysis_id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm"
            >
              <img
                src={imageUrl(a.image_path)}
                alt="Uploaded skin analysis"
                className="w-full aspect-square object-cover"
              />

              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays className="w-4 h-4" />
                    {new Date(a.created_at).toLocaleDateString()}
                  </div>

                  <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                    {a.analysis_status || "Completed"}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-5 h-5 text-amber-800" />
                  <h2 className="font-semibold text-gray-900">
                    AI Skin Analysis
                  </h2>
                </div>

                {a.prediction ? (
                  <>
                    <p className="text-xs text-gray-500 mb-1">
                      Predicted Skin Type
                    </p>

                    <p className="text-xl font-semibold text-amber-800 mb-3">
                      {a.prediction}
                    </p>

                    {modelScore !== null && (
                      <div className="bg-amber-50 rounded-xl p-3 mb-4">
                        <p className="text-xs text-gray-600">
                          AI Model Score
                        </p>
                        <p className="text-lg font-semibold text-amber-900">
                          {Number(modelScore).toFixed(2)}%
                        </p>
                      </div>
                    )}

                    {Object.keys(classScores).length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">
                          Class-wise Model Scores
                        </p>

                        <div className="space-y-3">
                          {["Dry", "Normal", "Oily"].map((type) => {
                            const score = Number(classScores[type] ?? 0);

                            return (
                              <div key={type}>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-gray-600">{type}</span>
                                  <span className="font-medium text-gray-800">
                                    {score.toFixed(2)}%
                                  </span>
                                </div>

                                <div className="w-full bg-gray-100 rounded-full h-2">
                                  <div
                                    className="bg-amber-700 h-2 rounded-full"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.max(0, score)
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-gray-500">
                    No prediction is available for this analysis.
                  </p>
                )}

                <p className="text-xs text-gray-400 mt-4">
                  Image quality status: {a.image_quality_status || "Unverified"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
