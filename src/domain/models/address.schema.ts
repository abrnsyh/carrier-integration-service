import { z } from "zod";

export const AddressSchema = z.object({
  name: z.string().min(1).optional(),
  company: z.string().min(1).optional(),
  phone: z.string().min(6).optional(),

  line1: z.string().min(1),
  line2: z.string().min(1).optional(),

  city: z.string().min(1),
  state: z.string().min(1).optional(),
  postalCode: z.string().min(1),
  countryCode: z.string().length(2),
});

export type AddressInput = z.infer<typeof AddressSchema>;
