export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export type HttpRequest = {
  method: HttpMethod;
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
};

export type HttpResponse<T = unknown> = {
  status: number;
  data: T;
  headers?: Record<string, string>;
};
