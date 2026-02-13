import type { HttpRequest, HttpResponse } from "./http.types";

export interface HttpClient {
  request<T = unknown>(req: HttpRequest): Promise<HttpResponse<T>>;
}
