import { z } from "zod";

export const UpsTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().min(1),
  expires_in: z.number().positive(),
});

export const UpsRatedShipmentSchema = z.object({
  Service: z.object({
    Code: z.string().min(1),
  }),
  TotalCharges: z.object({
    MonetaryValue: z.string().min(1),
    CurrencyCode: z.string().min(1),
  }),
});

export const UpsRateResponseSchema = z.object({
  RateResponse: z.object({
    RatedShipment: z.array(UpsRatedShipmentSchema),
  }),
});

export const UpsErrorResponseSchema = z.object({
  response: z.object({
    errors: z.array(
      z.object({
        code: z.string().min(1),
        message: z.string().min(1),
      }),
    ),
  }),
});

export type UpsTokenResponse = z.infer<typeof UpsTokenResponseSchema>;
