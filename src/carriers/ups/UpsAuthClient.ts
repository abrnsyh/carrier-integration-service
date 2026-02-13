import type { HttpClient } from "../../http";
import { CarrierError } from "../../domain/errors/CarrierError";
import { UpsTokenResponseSchema } from "./ups.schemas";

type UpsAuthConfig = {
  oauthUrl: string;
  clientId: string;
  clientSecret: string;
};

export class UpsAuthClient {
  private token: string | null = null;
  private tokenExpiresAt: number | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly config: UpsAuthConfig,
  ) {}

  async getAccessToken(): Promise<string> {
    // If token exists and not expired, reuse it
    if (this.token && this.tokenExpiresAt && Date.now() < this.tokenExpiresAt) {
      return this.token;
    }

    return this.fetchNewToken();
  }

  private async fetchNewToken(): Promise<string> {
    const basicAuth = Buffer.from(
      `${this.config.clientId}:${this.config.clientSecret}`,
    ).toString("base64");

    let res;
    try {
      res = await this.http.request({
        method: "POST",
        url: this.config.oauthUrl,
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
        timeoutMs: 10000,
      });
    } catch (err: any) {
      throw new CarrierError(
        "AUTH_FAILED",
        "Failed to reach UPS OAuth endpoint",
        { cause: err },
        true,
      );
    }

    const parsed = UpsTokenResponseSchema.safeParse(res.data);
    if (!parsed.success) {
      throw new CarrierError(
        "MALFORMED_RESPONSE",
        "UPS OAuth token response is invalid",
        { issues: parsed.error.issues, raw: res.data },
      );
    }

    const tokenData = parsed.data;

    this.token = tokenData.access_token;

    // expiry buffer: refresh 30s before expiration
    const expiresInMs = tokenData.expires_in * 1000;
    this.tokenExpiresAt = Date.now() + expiresInMs - 30_000;

    return this.token;
  }
}
