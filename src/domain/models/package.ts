export type WeightUnit = "LB" | "KG";
export type DimensionUnit = "IN" | "CM";

export type Package = {
  weight: number;
  weightUnit: WeightUnit;

  length: number;
  width: number;
  height: number;
  dimensionUnit: DimensionUnit;
};
