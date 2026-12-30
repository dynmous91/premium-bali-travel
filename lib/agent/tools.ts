import { address, businessName, phone, whatsapp } from "../business";
import { fleet, getDisplayPrice } from "../fleet";
import { pageCopy } from "../page-copy";
import { siteUrl } from "../site";

// Tool text is in English; agents translate for their user.
const copy = pageCopy.en;
const vehicleTypes = [...new Set(fleet.map(([, type]) => type))];
const noInput = { type: "object", properties: {}, additionalProperties: false };
const text = (description: string) => ({ type: "string", maxLength: 200, description });

/** Read-only tools shared by the MCP server (/mcp) and in-browser WebMCP. */
export const agentTools = [
  {
    name: "list_vehicles",
    title: "List vehicles",
    description:
      "List vehicles available with a driver in Bali, with seats, use and starting price for up to 12 hours. Does not check availability on a date.",
    inputSchema: {
      type: "object",
      properties: {
        vehicle_type: { type: "string", enum: vehicleTypes, description: "Only this vehicle type" },
        min_seats: {
          type: "integer",
          minimum: 1,
          description: "Minimum number of seats. Vehicles whose seat count must be confirmed are left out.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_services",
    title: "List services",
    description: "List transport services, such as airport transfers, day tours and multi-day transportation.",
    inputSchema: noInput,
  },
  {
    name: "get_business_info",
    title: "Get business details, policies and FAQs",
    description: "Get contact details, address, hours, what is included, extra charges, deposit and cancellation policy, and FAQs.",
    inputSchema: noInput,
  },
  {
    name: "get_booking_link",
    title: "Get a booking link",
    description:
      "Create a WhatsApp link with a prefilled enquiry. This does not send a message or make a booking: the customer opens the link and sends it.",
    inputSchema: {
      type: "object",
      properties: {
        vehicle: text("Vehicle name from list_vehicles"),
        travel_dates: text("Travel dates and pickup time in Bali"),
        guests: text("Number of guests"),
        luggage: text("Number and size of suitcases"),
        pickup_area: text("Hotel, address or area"),
        destination: text("Destination or itinerary"),
      },
      additionalProperties: false,
    },
  },
];

class ToolInputError extends Error {}

function optionalText(args: Record<string, unknown>, key: string) {
  const value = args[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.length > 200) {
    throw new ToolInputError(`${key} must be text of up to 200 characters`);
  }
  return value.trim() || undefined;
}

function getResult(name: string, args: Record<string, unknown>): Record<string, unknown> {
  switch (name) {
    case "list_vehicles": {
      const type = optionalText(args, "vehicle_type");
      const minSeats = args.min_seats;
      if (type && !vehicleTypes.some((item) => item === type)) {
        throw new ToolInputError(`vehicle_type must be one of ${vehicleTypes.join(", ")}`);
      }
      if (minSeats !== undefined && (!Number.isInteger(minSeats) || (minSeats as number) < 1)) {
        throw new ToolInputError("min_seats must be a whole number of 1 or more");
      }
      return {
        currency: "USD",
        price_note: "Starting price for up to 12 hours with driver. Confirm the final price on WhatsApp.",
        vehicles: fleet
          .map(([, vehicleType, seats, price], index) => ({
            name: copy.fleetSection.items.names[index],
            type: vehicleType,
            seats: seats === "confirm" ? null : Number(seats),
            use: copy.fleetSection.items.uses[index],
            price_from: getDisplayPrice(price, "en")?.amount ?? "On request",
          }))
          .filter((vehicle) => !type || vehicle.type === type)
          .filter((vehicle) => minSeats === undefined || (vehicle.seats ?? 0) >= (minSeats as number)),
      };
    }
    case "list_services":
      return {
        services: copy.servicesSection.items.map(({ title, desc, points }) => ({
          name: title,
          description: desc,
          details: points,
        })),
      };
    case "get_business_info":
      return {
        name: businessName,
        description: copy.seoDescription,
        whatsapp: phone,
        hours: copy.footer.hours,
        address: `${address.street}, ${address.locality}, ${address.regency}, ${address.region}, Indonesia`,
        included: copy.details.included,
        not_included: copy.details.costs,
        extra_charges: copy.details.charges.map((charge) => charge.filter(Boolean).join(", ")),
        policies: copy.policy.items.map(([title, body]) => ({ title, body })),
        faqs: copy.faq.items.map(([question, answer]) => ({ question, answer })),
        terms_url: `${siteUrl}/en/terms`,
      };
    case "get_booking_link": {
      const details = [
        ["Vehicle", "vehicle"],
        ["Travel dates", "travel_dates"],
        ["Guests", "guests"],
        ["Luggage", "luggage"],
        ["Pickup area", "pickup_area"],
        ["Destination", "destination"],
      ].flatMap(([label, key]) => {
        const value = optionalText(args, key);
        return value ? [`${label}: ${value}`] : [];
      });
      return {
        whatsapp_url: whatsapp(
          [`Hi ${businessName}, I would like to book a car with driver.`, ...details].join("\n"),
        ),
      };
    }
    default:
      throw new ToolInputError(`Unknown tool: ${name}`);
  }
}

/** Runs a tool and returns an MCP tool result. Bad arguments are reported in the result. */
export function runAgentTool(name: string, args: unknown) {
  try {
    const input = typeof args === "object" && args !== null ? (args as Record<string, unknown>) : {};
    const result = getResult(name, input);
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
      structuredContent: result,
    };
  } catch (error) {
    if (!(error instanceof ToolInputError)) throw error;
    return { content: [{ type: "text", text: error.message }], isError: true };
  }
}
