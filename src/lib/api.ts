// Central API client.
//
// The backend base URL is read from the VITE_BASE_URL environment variable so
// no host is ever hardcoded into the bundle. Copy `.env.example` to `.env` and
// point it at your API before running the app (see the README).
const BASE_URL = import.meta.env.VITE_BASE_URL ?? "";

// Some deployments sit behind an ngrok tunnel, which serves an interstitial
// warning page unless this header is present. Harmless against any other host.
const NGROK_SKIP_HEADER = "ngrok-skip-browser-warning";

interface FetchOptions extends RequestInit {
  headers?: HeadersInit;
}

/**
 * Fetch wrapper that prefixes the configured base URL and sets the JSON
 * defaults every endpoint expects.
 */
export const apiFetch = async (endpoint: string, options: FetchOptions = {}) => {
  const url = `${BASE_URL}${endpoint}`;

  const headers = new Headers(options.headers);
  headers.set(NGROK_SKIP_HEADER, "true");
  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

/**
 * Upload multipart/form-data (e.g. reference images). Unlike `apiFetch` this
 * never sets a Content-Type, so the browser can add the correct multipart
 * boundary itself.
 */
export const apiUpload = async (endpoint: string, formData: FormData) => {
  return fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { [NGROK_SKIP_HEADER]: "true" },
    body: formData,
  });
};

/**
 * Convenience helper: call `apiFetch`, throw on a non-2xx response, and return
 * the parsed JSON body. Keeps error handling consistent across pages.
 */
export const apiJson = async <T = unknown>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> => {
  const response = await apiFetch(endpoint, options);
  if (!response.ok) {
    throw new Error(`Request to ${endpoint} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
};

export { BASE_URL };
