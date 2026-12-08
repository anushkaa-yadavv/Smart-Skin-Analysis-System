const BASE_URL = "http://127.0.0.1:8001";

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong");
  }
  return data;
}

export async function getSkinAnalyses(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/skin-analyses`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function uploadSkinAnalysis(token, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE_URL}/api/users/me/skin-analyses`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleResponse(response);
}

export function imageUrl(imagePath) {
  return `${BASE_URL}/${imagePath}`;
}
