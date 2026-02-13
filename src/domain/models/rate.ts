import type { Address } from "./address";
import type { Package } from "./package";

export type RateRequest = {
  origin: Address;
  destination: Address;
  packages: Package[];

  // optional: user can request a specific service
  serviceLevel?: string | undefined;
};

export type Money = {
  amount: number;
  currency: string;
};

export type RateQuote = {
  carrier: string; // "UPS", "FEDEX", etc
  serviceCode: string;
  serviceName?: string | undefined;

  totalCharge: Money;

  estimatedDelivery?: string | undefined;
};
