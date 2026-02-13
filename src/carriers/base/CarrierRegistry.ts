import type { Carrier } from "./Carrier";

export class CarrierRegistry {
  private carriers: Map<string, Carrier> = new Map();

  register(name: string, carrier: Carrier) {
    this.carriers.set(name, carrier);
  }

  get(name: string): Carrier {
    const carrier = this.carriers.get(name);
    if (!carrier) {
      throw new Error(`Carrier not registered: ${name}`);
    }
    return carrier;
  }

  list(): string[] {
    return Array.from(this.carriers.keys());
  }
}
