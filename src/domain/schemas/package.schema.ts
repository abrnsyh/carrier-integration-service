import { z } from "zod";

export const PackageSchema = z.object({
  weight: z.number().positive(),
  weightUnit: z.enum(["LB", "KG"]),

  length: z.number().positive(),
  width: z.number().positive(),
  height: z.number().positive(),
  dimensionUnit: z.enum(["IN", "CM"]),
});

export type PackageInput = z.infer<typeof PackageSchema>;
