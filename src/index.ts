import { env } from "./config/env";
import { FetchHttpClient } from "./http";

import { UpsAuthClient } from "./carriers/ups/UpsAuthClient";
import { UpsCarrier } from "./carriers/ups/UpsCarrier";

import { CarrierRegistry } from "./carriers/base/CarrierRegistry";
import { CarrierService } from "./carriers/base/CarrierService";

async function main() {
  const http = new FetchHttpClient();

  const upsAuth = new UpsAuthClient(http, {
    oauthUrl: env.UPS_OAUTH_URL,
    clientId: env.UPS_CLIENT_ID,
    clientSecret: env.UPS_CLIENT_SECRET,
  });

  const upsCarrier = new UpsCarrier(http, upsAuth, {
    baseUrl: env.UPS_BASE_URL,
  });

  const registry = new CarrierRegistry();
  registry.register("UPS", upsCarrier);

  const carrierService = new CarrierService(registry);

  const rates = await carrierService.getRates("UPS", {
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

  console.log("Rates:", rates);
}

main().catch(console.error);
