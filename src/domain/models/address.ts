export type Address = {
  name?: string;
  company?: string;
  phone?: string;

  line1: string;
  line2?: string;

  city: string;
  state?: string;
  postalCode: string;
  countryCode: string; // ISO2 (US, ID, SG, etc)
};
