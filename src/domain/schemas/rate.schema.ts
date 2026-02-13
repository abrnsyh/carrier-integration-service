import { z } from "zod";
import { AddressSchema } from "./address.schema";
import { PackageSchema } from "./package.schema";

export const RateRequestSchema = z.object({
  origin: AddressSchema,
  destination: AddressSchema,
  packages: z.array(PackageSchema).min(1),
  serviceLevel: z.string().min(1).optional(),
});

export type RateRequestInput = z.infer<typeof RateRequestSchema>;

export const MoneySchema = z.object({
  amount: z.number().nonnegative(),
  currency: z.string().min(3).max(3),
});

export const RateQuoteSchema = z.object({
  carrier: z.string().min(1),
  serviceCode: z.string().min(1),
  serviceName: z.string().min(1).optional(),
  totalCharge: MoneySchema,
  estimatedDelivery: z.string().min(1).optional(),
});

export type RateQuoteOutput = z.infer<typeof RateQuoteSchema>;
