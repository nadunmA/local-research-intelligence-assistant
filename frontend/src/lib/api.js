const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

async function handleResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail =
      payload?.detail ||
      (typeof payload?.message === "string" ? payload.message : null) ||
      `Request failed with status ${response.status}`;
    throw new Error(detail);
  }

  return payload;
}

function wrapNetworkError(error) {
  if (error instanceof TypeError) {
    return new Error(
      "Backend is offline. Start it with: uvicorn src.api.main:app --reload --port 8000"
    );
  }
  return error;
}

export async function fetchHealth() {
  try {
    const response = await fetch(`${BASE_URL}/api/health`);
    return await handleResponse(response);
  } catch (error) {
    throw wrapNetworkError(error);
  }
}

export async function fetchPapers() {
  try {
    const response = await fetch(`${BASE_URL}/api/papers`);
    return await handleResponse(response);
  } catch (error) {
    throw wrapNetworkError(error);
  }
}

export async function askQuestion(question, topK = 8) {
  try {
    const response = await fetch(`${BASE_URL}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, top_k: topK }),
    });
    return await handleResponse(response);
  } catch (error) {
    throw wrapNetworkError(error);
  }
}
