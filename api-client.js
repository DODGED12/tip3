export class ApiError extends Error {
  constructor(message, { kind, status = null, code = null, details = null, url = "" } = {}) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
    this.url = url;
  }
}

function abortError(cause) {
  if (cause?.name === "AbortError") {
    return new ApiError("Запрос отменён.", { kind: "abort" });
  }
  return null;
}

export function createApiClient({ baseUrl }) {
  async function requestJson(path, { method = "GET", query, body, signal } = {}) {
    const urlObj = new URL(baseUrl.replace(/\/$/, "") + path);
    if (query && typeof query === "object") {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== "") {
          urlObj.searchParams.set(k, String(v));
        }
      }
    }
    const url = urlObj.toString();

    let response;
    try {
      response = await fetch(url, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (cause) {
      const aborted = abortError(cause);
      if (aborted) throw aborted;
      throw new ApiError("Сетевая ошибка при обращении к API.", { kind: "network", url });
    }

    const contentType = response.headers.get("content-type") || "";
    const json = contentType.includes("application/json");

    if (!response.ok) {
      let data;
      if (json) {
        try {
          data = (await response.json())?.error;
        } catch (cause) {
          const error = abortError(cause);
          if (error) throw error;
        }
      }
      throw new ApiError(
        typeof data?.message === "string" ? data.message : `Ошибка HTTP ${response.status}`,
        {
          kind: "http",
          status: response.status,
          code: data?.code ?? null,
          details: data?.details ?? null,
          url,
        },
      );
    }

    return json ? response.json() : null;
  }

  return { requestJson };
}
