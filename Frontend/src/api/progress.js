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

export async function getProgressRecords(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/progress-records`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}