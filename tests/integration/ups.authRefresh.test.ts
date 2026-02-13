import { describe, it, expect, vi } from "vitest";
import { FakeHttpClient } from "./FakeHttpClient";
import { UpsAuthClient } from "../../src/carriers/ups/UpsAuthClient";

describe("UPS auth token refresh", () => {
  it("should refresh token when expired", async () => {
    const http = new FakeHttpClient();

    let callCount = 0;

    http.on(
      (req) => req.url.includes("/oauth/token"),
      async () => {
        callCount++;

        return {
          status: 200,
          data: {
            access_token: `token-${callCount}`,
            token_type: "bearer",
            expires_in: 1, // 1 second expiry
          },
        };
      },
    );

    const auth = new UpsAuthClient(http, {
      oauthUrl: "https://fake.ups.com/oauth/token",
      clientId: "id",
      clientSecret: "secret",
    });

    const nowSpy = vi.spyOn(Date, "now");

    // first call at time = 0
    nowSpy.mockReturnValue(0);
    const t1 = await auth.getAccessToken();
    expect(t1).toBe("token-1");

    // after 5 seconds (expired)
    nowSpy.mockReturnValue(5000);
    const t2 = await auth.getAccessToken();
    expect(t2).toBe("token-2");

    expect(http.requests.length).toBe(2);

    nowSpy.mockRestore();
  });
});
