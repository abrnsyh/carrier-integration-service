import { describe, it, expect } from "vitest";
import { FakeHttpClient } from "./FakeHttpClient";

import { UpsAuthClient } from "../../src/carriers/ups/UpsAuthClient";
import { UpsCarrier } from "../../src/carriers/ups/UpsCarrier";

describe("UPS request payload mapping", () => {
  it("should build correct UPS RateRequest payload", async () => {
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
            RatedShipment: [],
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

    await ups.getRates({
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
    });

    // Request[0] = oauth token
    // Request[1] = rate request
    const rateReq = http.requests[1];

    expect(rateReq.url).toContain("/api/rating/v1/Shop");
    expect(rateReq.method).toBe("POST");

    expect(rateReq.body).toMatchObject({
      RateRequest: {
        Shipment: {
          Shipper: {
            Address: {
              City: "Jakarta",
              PostalCode: "10220",
              CountryCode: "ID",
            },
          },
          ShipTo: {
            Address: {
              City: "Singapore",
              PostalCode: "123456",
              CountryCode: "SG",
            },
          },
        },
      },
    });
  });
});
