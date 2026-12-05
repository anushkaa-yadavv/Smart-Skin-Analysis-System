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

export async function getWellnessPlans(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function createWellnessPlan(token, data) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateWellnessPlanStatus(token, planId, status) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans/${planId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
}

export async function deleteWellnessPlan(token, planId) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans/${planId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function getAdherenceRecords(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/routine-adherence`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function createAdherence(token, data) {
  const response = await fetch(`${BASE_URL}/api/users/me/routine-adherence`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateAdherence(token, adherenceId, data) {
  const response = await fetch(
    `${BASE_URL}/api/users/me/routine-adherence/${adherenceId}`,
    {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }
  );
  return handleResponse(response);
}