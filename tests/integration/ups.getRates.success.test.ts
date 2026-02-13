import { describe, it, expect } from "vitest";
import { FakeHttpClient } from "./FakeHttpClient";

import { UpsAuthClient } from "../../src/carriers/ups/UpsAuthClient";
import { UpsCarrier } from "../../src/carriers/ups/UpsCarrier";

describe("UPS getRates - success", () => {
  it("should return normalized RateQuote[]", async () => {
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
        status: 200,
        data: {
          RateResponse: {
            RatedShipment: [
              {
                Service: { Code: "03" },
                TotalCharges: {
                  MonetaryValue: "25.50",
                  CurrencyCode: "USD",
                },
              },
            ],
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

    const rates = await ups.getRates({
      origin: {
        line1: "Jl. Sudirman",
        city: "Jakarta",
        postalCode: "10220",
        countryCode: "ID",
      },
      destination: {
        line1: "Some Street",
        city: "New York",
        state: "NY",
        postalCode: "10001",
        countryCode: "US",
      },
      packages: [
        {
          weight: 2,
          weightUnit: "KG",
          length: 10,
          width: 10,
          height: 10,
          dimensionUnit: "CM",
        },
      ],
    });

    expect(rates).toEqual([
      {
        carrier: "UPS",
        serviceCode: "03",
        totalCharge: {
          amount: 25.5,
          currency: "USD",
        },
      },
    ]);
  });
});
