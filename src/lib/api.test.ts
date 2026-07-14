import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { apiFetch, apiUpload, apiJson } from "./api";

// A minimal Response-like stub good enough for the code under test.
function makeResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as unknown as Response;
}

const NGROK = "ngrok-skip-browser-warning";

describe("api client", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(makeResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("apiFetch", () => {
    it("calls fetch with the endpoint appended to the base url", async () => {
      await apiFetch("/topics");
      expect(fetchMock).toHaveBeenCalledTimes(1);
      // BASE_URL is empty in the test env, so the url is just the endpoint.
      expect(fetchMock.mock.calls[0][0]).toBe("/topics");
    });

    it("always sets the ngrok skip and Accept headers", async () => {
      await apiFetch("/topics");
      const headers = fetchMock.mock.calls[0][1].headers as Headers;
      expect(headers.get(NGROK)).toBe("true");
      expect(headers.get("Accept")).toBe("application/json");
    });

    it("adds a JSON Content-Type when a body is present", async () => {
      await apiFetch("/posts", { method: "POST", body: JSON.stringify({ a: 1 }) });
      const headers = fetchMock.mock.calls[0][1].headers as Headers;
      expect(headers.get("Content-Type")).toBe("application/json");
    });

    it("does not override an explicit Content-Type", async () => {
      await apiFetch("/posts", {
        method: "POST",
        body: "raw",
        headers: { "Content-Type": "text/plain" },
      });
      const headers = fetchMock.mock.calls[0][1].headers as Headers;
      expect(headers.get("Content-Type")).toBe("text/plain");
    });

    it("omits Content-Type when there is no body", async () => {
      await apiFetch("/topics");
      const headers = fetchMock.mock.calls[0][1].headers as Headers;
      expect(headers.has("Content-Type")).toBe(false);
    });

    it("forwards arbitrary request options through to fetch", async () => {
      await apiFetch("/topics", { method: "DELETE" });
      expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
    });
  });

  describe("apiUpload", () => {
    it("posts form data without a Content-Type header", async () => {
      const fd = new FormData();
      fd.append("file", "x");
      await apiUpload("/upload", fd);
      const [, opts] = fetchMock.mock.calls[0];
      expect(opts.method).toBe("POST");
      expect(opts.body).toBe(fd);
      expect(opts.headers[NGROK]).toBe("true");
      expect(opts.headers["Content-Type"]).toBeUndefined();
    });
  });

  describe("apiJson", () => {
    it("returns the parsed body on a 2xx response", async () => {
      fetchMock.mockResolvedValueOnce(makeResponse({ hello: "world" }));
      const data = await apiJson<{ hello: string }>("/topics");
      expect(data).toEqual({ hello: "world" });
    });

    it("throws with the endpoint and status on a non-2xx response", async () => {
      fetchMock.mockResolvedValueOnce(makeResponse(null, false, 503));
      await expect(apiJson("/topics")).rejects.toThrow(
        "Request to /topics failed with status 503",
      );
    });
  });
});
