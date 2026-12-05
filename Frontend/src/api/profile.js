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

export async function getProfile(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/profile`, {
    method: "GET",
    headers: authHeaders(token),
  });
  if (response.status === 404) return null;
  return handleResponse(response);
}

export async function createProfile(token, data) {
  const response = await fetch(`${BASE_URL}/api/users/me/profile`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateProfile(token, data) {
  const response = await fetch(`${BASE_URL}/api/users/me/profile`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}