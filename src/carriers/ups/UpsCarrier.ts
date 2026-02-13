import type { Carrier } from "../base/Carrier";
import type { RateRequest, RateQuote } from "../../domain/models";
import type { HttpClient } from "../../http";

import { CarrierError } from "../../domain/errors/CarrierError";
import { RateRequestSchema } from "../../domain/schemas";

import { UpsAuthClient } from "./UpsAuthClient";
import { UpsRateMapper } from "./UpsRateMapper";
import { UpsRateParser } from "./UpsRateParser";

import type { UpsRateResponse } from "./ups.types";
import { UpsErrorResponseSchema } from "./ups.schemas";

import { HttpError } from "../../http";

type UpsCarrierConfig = {
  baseUrl: string;
};

export class UpsCarrier implements Carrier {
  constructor(
    private readonly http: HttpClient,
    private readonly auth: UpsAuthClient,
    private readonly config: UpsCarrierConfig,
  ) {}

  async getRates(request: RateRequest): Promise<RateQuote[]> {
    // 1) Validate input domain request
    const parsed = RateRequestSchema.safeParse(request);
    if (!parsed.success) {
      throw new CarrierError(
        "INVALID_REQUEST",
        "RateRequest validation failed",
        { issues: parsed.error.issues },
      );
    }

    // 2) Get cached token / refresh if expired
    const token = await this.auth.getAccessToken();

    // 3) Convert internal request into UPS payload
    const payload = UpsRateMapper.toUpsRateRequest(parsed.data);

    // 4) Call UPS Rating endpoint
    let res;
    try {
      res = await this.http.request<UpsRateResponse>({
        method: "POST",
        url: `${this.config.baseUrl}/api/rating/v1/Shop`,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: payload,
        timeoutMs: 15000,
      });
    } catch (err: any) {
      // 5) Handle HTTP layer errors cleanly
      if (err instanceof HttpError) {
        // Unauthorized = token invalid/expired
        if (err.status === 401) {
          throw new CarrierError(
            "AUTH_FAILED",
            "UPS authentication failed",
            err.data,
            false,
          );
        }

        // Rate limit
        if (err.status === 429) {
          throw new CarrierError(
            "RATE_LIMITED",
            "UPS rate limit exceeded",
            err.data,
            true,
          );
        }

        // UPS structured error payload
        const upsErr = UpsErrorResponseSchema.safeParse(err.data);
        if (upsErr.success) {
          const retryable = (err.status ?? 0) >= 500;

          throw new CarrierError(
            "CARRIER_API_ERROR",
            "UPS API returned an error",
            upsErr.data,
            retryable,
          );
        }

        // Generic HTTP error
        throw new CarrierError(
          "CARRIER_API_ERROR",
          `UPS API request failed with status ${err.status}`,
          err.data,
          err.status !== undefined && err.status >= 500,
        );
      }

      // Not HttpError => probably timeout/network failure
      throw new CarrierError(
        "NETWORK_ERROR",
        "Network error while calling UPS",
        { cause: err },
        true,
      );
    }

    // 6) Parse UPS response into normalized RateQuote[]
    try {
      return UpsRateParser.toRateQuotes(res.data);
    } catch (err: any) {
      if (err instanceof CarrierError) throw err;

      throw new CarrierError(
        "MALFORMED_RESPONSE",
        "Failed to parse UPS rate response",
        { cause: err, raw: res.data },
      );
    }
  }
}
