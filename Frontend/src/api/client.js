const BASE_URL = "http://127.0.0.1:8001";

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json();

  if (!response.ok) {
    const message = data.detail || "Something went wrong";
    throw new Error(message);
  }

  return data;
}

function authHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function registerUser({ name, email, password }) {
  const response = await fetch(`${BASE_URL}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  return handleResponse(response);
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse(response);
}

export async function getLifestyleRecords(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/lifestyle-records`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return handleResponse(response);
}

export async function createLifestyleRecord(token, data) {
  const response = await fetch(`${BASE_URL}/api/users/me/lifestyle-records`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function updateLifestyleRecord(token, lifestyleId, data) {
  const response = await fetch(
    `${BASE_URL}/api/users/me/lifestyle-records/${lifestyleId}`,
    {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(response);
}
