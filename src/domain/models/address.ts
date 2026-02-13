export type Address = {
  name?: string | undefined;
  company?: string | undefined;
  phone?: string | undefined;

  line1: string;
  line2?: string | undefined;

  city: string;
  state?: string | undefined;
  postalCode: string;
  countryCode: string;
};
