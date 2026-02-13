import { describe, it, expect } from "vitest";
import { FakeHttpClient } from "./FakeHttpClient";

import { UpsAuthClient } from "../../src/carriers/ups/UpsAuthClient";
import { UpsCarrier } from "../../src/carriers/ups/UpsCarrier";
import { CarrierError } from "../../src/domain/errors/CarrierError";

describe("UPS rate limiting", () => {
  it("should throw RATE_LIMITED on 429", async () => {
    const http = new FakeHttpClient();

    http.on(
      (req) => req.url.includes("/oauth/token"),
      async () => ({
        status: 200,
        data: {
          access_token: "token-123",
          token_type: "bearer",
          expires_in: 3600,
        },
      }),
    );

    http.on(
      (req) => req.url.includes("/api/rating/v1/Shop"),
      async () => ({
        status: 429,
        data: {
          response: {
            errors: [{ code: "429", message: "Too Many Requests" }],
          },
        },
      }),
    );

    const auth = new UpsAuthClient(http, {
      oauthUrl: "https://fake.ups.com/oauth/token",
      clientId: "id",
      clientSecret: "secret",
    });

    const ups = new UpsCarrier(http, auth, {
      baseUrl: "https://fake.ups.com",
    });

    await expect(
      ups.getRates({
        origin: {
          line1: "Origin Street",
          city: "Jakarta",
          postalCode: "10220",
          countryCode: "ID",
        },
        destination: {
          line1: "Dest Street",
          city: "Singapore",
          postalCode: "123456",
          countryCode: "SG",
        },
        packages: [
          {
            weight: 5,
            weightUnit: "KG",
            length: 20,
            width: 10,
            height: 15,
            dimensionUnit: "CM",
          },
        ],
      }),
    ).rejects.toMatchObject({
      code: "RATE_LIMITED",
    } satisfies Partial<CarrierError>);
  });
});
