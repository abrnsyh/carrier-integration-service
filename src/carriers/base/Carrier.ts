import type { RateRequest, RateQuote } from "../../domain/models";

export interface Carrier {
  getRates(request: RateRequest): Promise<RateQuote[]>;
}
