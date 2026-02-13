import type { HttpClient } from "./HttpClient";
import type { HttpRequest, HttpResponse } from "./http.types";
import { HttpError } from "./HttpError";

export class FetchHttpClient implements HttpClient {
  async request<T>(req: HttpRequest): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      req.timeoutMs ?? 15000,
    );

    try {
      const init: RequestInit = {
        method: req.method,
        signal: controller.signal,
      };

      if (req.headers) {
        init.headers = req.headers;
      }

      if (req.body !== undefined) {
        init.body = JSON.stringify(req.body);
      }

      const res = await fetch(req.url, init);

      const text = await res.text();

      let data: unknown;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }

      if (!res.ok) {
        throw new HttpError(
          `HTTP request failed: ${res.status}`,
          res.status,
          data,
        );
      }

      return {
        status: res.status,
        data: data as T,
        headers: {},
      };
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new HttpError("HTTP request timed out");
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }
}
