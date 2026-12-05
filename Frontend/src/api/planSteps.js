const BASE_URL = "http://127.0.0.1:8000";

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Something went wrong");
  return data;
}

function authHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getSteps(token, planId) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans/${planId}/steps`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function createStep(token, planId, label) {
  const response = await fetch(`${BASE_URL}/api/users/me/wellness-plans/${planId}/steps`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ label }),
  });
  return handleResponse(response);
}

export async function deleteStep(token, planId, stepId) {
  const response = await fetch(
    `${BASE_URL}/api/users/me/wellness-plans/${planId}/steps/${stepId}`,
    { method: "DELETE", headers: authHeaders(token) }
  );
  return handleResponse(response);
}

export async function getAllStepCompletions(token) {
  const response = await fetch(`${BASE_URL}/api/users/me/step-completions`, {
    method: "GET",
    headers: authHeaders(token),
  });
  return handleResponse(response);
}

export async function setStepCompletion(token, stepId, recordDate, completed) {
  const response = await fetch(
    `${BASE_URL}/api/users/me/steps/${stepId}/completions/${recordDate}`,
    {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ completed }),
    }
  );
  return handleResponse(response);
}