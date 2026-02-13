import type { RateRequest } from "../../domain/models";
import type { UpsRateRequest } from "./ups.types";

export class UpsRateMapper {
  static toUpsRateRequest(req: RateRequest): UpsRateRequest {
    // NOTE: This payload is based on UPS Rating API docs.
    // We keep this mapping isolated so adding new carriers
    // won't affect the domain models.

    const firstPackage = req.packages[0];

    return {
      RateRequest: {
        Request: {
          TransactionReference: {
            CustomerContext: "Rate Request",
          },
        },
        Shipment: {
          Shipper: {
            Address: {
              AddressLine: [req.origin.line1, req.origin.line2].filter(Boolean),
              City: req.origin.city,
              StateProvinceCode: req.origin.state,
              PostalCode: req.origin.postalCode,
              CountryCode: req.origin.countryCode,
            },
          },
          ShipTo: {
            Address: {
              AddressLine: [
                req.destination.line1,
                req.destination.line2,
              ].filter(Boolean),
              City: req.destination.city,
              StateProvinceCode: req.destination.state,
              PostalCode: req.destination.postalCode,
              CountryCode: req.destination.countryCode,
            },
          },

          // NOTE: UPS supports multiple packages, but we'll map all packages here.
          Package: req.packages.map((pkg) => ({
            PackagingType: {
              Code: "02", // customer supplied package
            },
            Dimensions: {
              UnitOfMeasurement: {
                Code: pkg.dimensionUnit,
              },
              Length: String(pkg.length),
              Width: String(pkg.width),
              Height: String(pkg.height),
            },
            PackageWeight: {
              UnitOfMeasurement: {
                Code: pkg.weightUnit,
              },
              Weight: String(pkg.weight),
            },
          })),

          ...(req.serviceLevel
            ? {
                Service: {
                  Code: req.serviceLevel,
                },
              }
            : {}),
        },
      },
    };
  }
}
