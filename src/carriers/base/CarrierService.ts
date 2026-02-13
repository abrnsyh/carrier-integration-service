import type { RateRequest, RateQuote } from "../../domain/models";
import { CarrierError } from "../../domain/errors/CarrierError";
import { CarrierRegistry } from "./CarrierRegistry";

export class CarrierService {
  constructor(private readonly registry: CarrierRegistry) {}

  async getRates(
    carrierName: string,
    request: RateRequest,
  ): Promise<RateQuote[]> {
    const carrier = this.registry.get(carrierName);

    try {
      return await carrier.getRates(request);
    } catch (err: any) {
      if (err instanceof CarrierError) throw err;

      throw new CarrierError(
        "UNKNOWN_ERROR",
        "Unexpected carrier integration error",
        { cause: err },
      );
    }
  }
}
