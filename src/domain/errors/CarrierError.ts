export type CarrierErrorCode =
  | "INVALID_REQUEST"
  | "AUTH_FAILED"
  | "RATE_LIMITED"
  | "CARRIER_API_ERROR"
  | "TIMEOUT"
  | "MALFORMED_RESPONSE"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export class CarrierError extends Error {
  constructor(
    public readonly code: CarrierErrorCode,
    message: string,
    public readonly details?: unknown,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = "CarrierError";
  }
}
