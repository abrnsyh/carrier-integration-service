import type { HttpClient } from "../../src/http/HttpClient";
import type { HttpRequest, HttpResponse } from "../../src/http/http.types";
import { HttpError } from "../../src/http/HttpError";

type Handler = (req: HttpRequest) => Promise<HttpResponse<any>>;

export class FakeHttpClient implements HttpClient {
  public requests: HttpRequest[] = [];

  private handlers: {
    match: (req: HttpRequest) => boolean;
    handler: Handler;
  }[] = [];

  on(match: (req: HttpRequest) => boolean, handler: Handler) {
    this.handlers.push({ match, handler });
  }

  async request<T>(req: HttpRequest): Promise<HttpResponse<T>> {
    this.requests.push(req);

    const found = this.handlers.find((h) => h.match(req));
    if (!found) {
      throw new Error(`No handler for ${req.method} ${req.url}`);
    }

    const res = await found.handler(req);

    // Simulate real behavior: throw HttpError for non-2xx
    if (res.status >= 400) {
      throw new HttpError(
        `HTTP request failed with status ${res.status}`,
        res.status,
        res.data,
      );
    }

    return res;
  }
}
