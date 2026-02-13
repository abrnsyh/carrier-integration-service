# Carrier Integration Service (UPS Rating API Wrapper)

A TypeScript carrier integration service that wraps the **UPS Rating API** to provide normalized shipping rate quotes.

This project is designed as a maintainable backend integration module, following real-world patterns used for multi-carrier systems (UPS, FedEx, USPS, DHL). It includes strong domain modeling, runtime validation, structured error handling, OAuth2 authentication with token caching, and integration tests using stubbed HTTP responses (no real UPS calls required).

---

## Goals

- Provide a clean internal API (`RateRequest` -> `RateQuote[]`)
- Hide UPS request/response formats from the caller
- Implement OAuth2 client-credentials flow with caching & refresh
- Support extensibility (adding more carriers/operations without rewrites)
- Provide meaningful structured errors
- Provide integration tests without requiring real UPS credentials

---

## Features

### Rate Shopping
- Accepts origin, destination, packages, and optional service level
- Returns normalized `RateQuote[]`

### UPS OAuth2 Authentication
- Client credentials token flow
- Token caching/reuse
- Automatic refresh before expiry

### Extensible Architecture
- Carrier code is isolated under `src/carriers/<carrier>`
- Shared carrier abstractions under `src/carriers/base`

### Strong Types + Runtime Validation
- Domain objects typed with TypeScript
- Input/output validated with **zod**

### Structured Error Handling
All errors are normalized into a `CarrierError` with stable codes such as:
- `INVALID_REQUEST`
- `AUTH_FAILED`
- `RATE_LIMITED`
- `CARRIER_API_ERROR`
- `MALFORMED_RESPONSE`
- `NETWORK_ERROR`
- `UNKNOWN_ERROR`

### Integration Tests (Stubbed HTTP)
Integration tests run end-to-end using a stubbed HTTP layer (`FakeHttpClient`) with realistic UPS payloads.

---

## Tech Stack

- TypeScript
- zod (runtime validation)
- Vitest (testing)
- dotenv (environment config)
- fetch (Node.js 18+)

---

## Project Structure

```
src/
  carriers/
    base/
      Carrier.ts
      CarrierRegistry.ts
      CarrierService.ts
    ups/
      UpsCarrier.ts
      UpsAuthClient.ts
      UpsRateMapper.ts
      UpsRateParser.ts
      ups.schemas.ts
      ups.types.ts

  config/
    env.ts

  domain/
    errors/
      CarrierError.ts
    models/
      address.ts
      package.ts
      rate.ts
    schemas/
      address.schema.ts
      package.schema.ts
      rate.schema.ts

  http/
    FetchHttpClient.ts
    HttpClient.ts
    HttpError.ts
    http.types.ts

  index.ts

tests/
  integration/
    FakeHttpClient.ts
    ups.getRates.success.test.ts
    ups.requestPayload.test.ts
    ups.authCache.test.ts
    ups.authRefresh.test.ts
    ups.rateLimit.test.ts
```

---

## Setup

### Requirements
- Node.js 18+
- npm

Install dependencies:

```bash
npm install
```

---

## Environment Variables

All configuration is provided through environment variables.

Create a `.env` file in the project root.

Example:

```env
UPS_CLIENT_ID=dummy
UPS_CLIENT_SECRET=dummy
UPS_BASE_URL=https://wwwcie.ups.com
UPS_OAUTH_URL=https://wwwcie.ups.com/security/v1/oauth/token
```

A `.env.example` file is included.

---

## Running the Project

Run the dev entrypoint:

```bash
npm run dev
```

> Note: Real UPS credentials are not required for this take-home.  
> The module is designed to work with stubbed responses and integration tests.

---

## Running Tests

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Tests validate:
- UPS request payload building
- UPS response parsing and normalization
- OAuth token lifecycle (acquire, reuse, refresh)
- Error mapping for HTTP failures (401, 429, 500, malformed responses)

---

## Usage Example

Example of how the integration service is wired:

```ts
import { FetchHttpClient } from "./http";
import { UpsAuthClient } from "./carriers/ups/UpsAuthClient";
import { UpsCarrier } from "./carriers/ups/UpsCarrier";
import { CarrierRegistry } from "./carriers/base/CarrierRegistry";
import { CarrierService } from "./carriers/base/CarrierService";
import { env } from "./config/env";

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

async function run() {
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

  console.log(rates);
}

run();
```

---

## Design Notes

### Domain vs Carrier Boundary
Domain models (`RateRequest`, `RateQuote`, `Address`, `Package`) are carrier-agnostic.  
Carrier implementations (UPS request/response shapes) are isolated inside the UPS module.

This ensures:
- the caller never depends on UPS formatting
- additional carriers can be added without rewriting shared logic

### HTTP Layer Abstraction
The `HttpClient` interface allows:
- `FetchHttpClient` in production usage
- `FakeHttpClient` in tests

This makes tests deterministic and avoids real API calls.

### Validation Strategy
Runtime validation is applied using **zod**:
- validate domain inputs before external calls
- validate UPS responses before parsing

### Error Strategy
Errors are converted into a consistent `CarrierError` format so that upstream systems can:
- reliably interpret failures
- decide retry behavior
- surface meaningful messages to clients

---

## Extending the System

### Adding Another Carrier (FedEx/USPS/DHL)
To add a new carrier:
1. Create a new module folder under `src/carriers/<carrier>`
2. Implement the `Carrier` interface
3. Register it in `CarrierRegistry`

Example:

```ts
registry.register("FEDEX", new FedexCarrier(...));
```

### Adding New UPS Operations (Label/Tracking/etc.)
To add more UPS operations:
- implement new mapper/parser classes
- create a new operation method in the UPS module

---

## Improvements (If More Time)

- Add more complete UPS response typing coverage
- Add retry/backoff strategy for transient failures (429, 5xx)
- Add structured logging and request tracing
- Add support for richer service filtering and delivery estimates
- Add support for additional UPS endpoints (labels, tracking, address validation)

---

## Notes

- This project is intentionally built as a backend integration module (service layer).
- No REST API server is included, as the focus is carrier integration logic and testability.
- No real UPS API credentials are required to run tests.
