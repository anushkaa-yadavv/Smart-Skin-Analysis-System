const BASE_URL = "http://127.0.0.1:8000";

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong");
  }
  return data;
}

function authHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getRemedies(token, { concern, matchMySkinType } = {}) {
  const params = new URLSearchParams();
  if (concern) params.set("concern", concern);
  if (matchMySkinType) params.set("match_my_skin_type", "true");

  const response = await fetch(`${BASE_URL}/api/home-remedies?${params}`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function getConcerns(token) {
  const response = await fetch(`${BASE_URL}/api/home-remedies/concerns`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function saveRemedy(token, remedyId) {
  const response = await fetch(`${BASE_URL}/api/home-remedies/${remedyId}/save`, {
    method: "POST",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function unsaveRemedy(token, remedyId) {
  const response = await fetch(`${BASE_URL}/api/home-remedies/${remedyId}/save`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}