import { describe, it, expect } from "vitest";
import { FakeHttpClient } from "./FakeHttpClient";
import { UpsAuthClient } from "../../src/carriers/ups/UpsAuthClient";

describe("UPS auth token caching", () => {
  it("should reuse token when still valid", async () => {
    const http = new FakeHttpClient();

    http.on(
      (req) => req.url.includes("/oauth/token"),
      async () => ({
        status: 200,
        data: {
          access_token: "cached-token",
          token_type: "bearer",
          expires_in: 3600,
        },
      }),
    );

    const auth = new UpsAuthClient(http, {
      oauthUrl: "https://fake.ups.com/oauth/token",
      clientId: "id",
      clientSecret: "secret",
    });

    const t1 = await auth.getAccessToken();
    const t2 = await auth.getAccessToken();

    expect(t1).toBe("cached-token");
    expect(t2).toBe("cached-token");

    expect(http.requests.length).toBe(1);
  });
});
