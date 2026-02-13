import type { RateQuote } from "../../domain/models";
import { CarrierError } from "../../domain/errors/CarrierError";
import { UpsRateResponseSchema } from "./ups.schemas";

export class UpsRateParser {
  static toRateQuotes(raw: unknown): RateQuote[] {
    const parsed = UpsRateResponseSchema.safeParse(raw);

    if (!parsed.success) {
      throw new CarrierError(
        "MALFORMED_RESPONSE",
        "UPS rate response format invalid",
        { issues: parsed.error.issues, raw },
      );
    }

    return parsed.data.RateResponse.RatedShipment.map((shipment) => ({
      carrier: "UPS",
      serviceCode: shipment.Service.Code,
      totalCharge: {
        amount: Number(shipment.TotalCharges.MonetaryValue),
        currency: shipment.TotalCharges.CurrencyCode,
      },
    }));
  }
}
