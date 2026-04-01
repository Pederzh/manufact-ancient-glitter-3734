import { MCPServer, text, widget, error } from "mcp-use/server";
import { z } from "zod";

const server = new MCPServer({
  name: "aviation-safety",
  title: "Aviation Safety Hub",
  version: "1.0.0",
  description: "Comprehensive aviation safety data for airlines, aircraft, and airports",
  baseUrl: process.env.MCP_URL || "http://localhost:3000",
  favicon: "favicon.ico",
  websiteUrl: "https://mcp-use.com",
  icons: [
    { src: "icon.svg", mimeType: "image/svg+xml", sizes: ["512x512"] },
  ],
});

// ─── Mock Data ───────────────────────────────────────────────

interface Airline {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  alliance: string;
  safetyScore: number;
  serviceScore: number;
  fleetSize: number;
  fatalAccidents: number;
  lastCrashYear: string;
  founded: number;
  hub: string;
  iataCode: string;
  fleetTypes: string[];
  lostLuggageRate: string;
  onTimeRate: number;
}

const airlines: Airline[] = [
  { id: "qantas", name: "Qantas", country: "Australia", countryCode: "AU", alliance: "OneWorld", safetyScore: 99, serviceScore: 88, fleetSize: 133, fatalAccidents: 0, lastCrashYear: "Never", founded: 1920, hub: "Sydney (SYD)", iataCode: "QF", fleetTypes: ["A380", "787", "A330", "737"], lostLuggageRate: "0.2%", onTimeRate: 82 },
  { id: "eva-air", name: "EVA Air", country: "Taiwan", countryCode: "TW", alliance: "Star Alliance", safetyScore: 98, serviceScore: 91, fleetSize: 82, fatalAccidents: 0, lastCrashYear: "Never", founded: 1989, hub: "Taipei (TPE)", iataCode: "BR", fleetTypes: ["777", "787", "A330", "A321neo"], lostLuggageRate: "0.1%", onTimeRate: 85 },
  { id: "qatar", name: "Qatar Airways", country: "Qatar", countryCode: "QA", alliance: "OneWorld", safetyScore: 97, serviceScore: 95, fleetSize: 254, fatalAccidents: 0, lastCrashYear: "Never", founded: 1993, hub: "Doha (DOH)", iataCode: "QR", fleetTypes: ["A380", "A350", "787", "777"], lostLuggageRate: "0.3%", onTimeRate: 80 },
  { id: "hainan", name: "Hainan Airlines", country: "China", countryCode: "CN", alliance: "None", safetyScore: 96, serviceScore: 87, fleetSize: 250, fatalAccidents: 0, lastCrashYear: "Never", founded: 1993, hub: "Haikou (HAK)", iataCode: "HU", fleetTypes: ["787", "A350", "737"], lostLuggageRate: "0.4%", onTimeRate: 78 },
  { id: "aegean", name: "Aegean Airlines", country: "Greece", countryCode: "GR", alliance: "Star Alliance", safetyScore: 96, serviceScore: 84, fleetSize: 55, fatalAccidents: 0, lastCrashYear: "Never", founded: 1999, hub: "Athens (ATH)", iataCode: "A3", fleetTypes: ["A320neo", "A321neo"], lostLuggageRate: "0.3%", onTimeRate: 79 },
  { id: "aer-lingus", name: "Aer Lingus", country: "Ireland", countryCode: "IE", alliance: "None", safetyScore: 95, serviceScore: 80, fleetSize: 57, fatalAccidents: 0, lastCrashYear: "Never", founded: 1936, hub: "Dublin (DUB)", iataCode: "EI", fleetTypes: ["A330", "A321neo", "A320"], lostLuggageRate: "0.3%", onTimeRate: 81 },
  { id: "virgin-atlantic", name: "Virgin Atlantic", country: "United Kingdom", countryCode: "GB", alliance: "SkyTeam", safetyScore: 95, serviceScore: 86, fleetSize: 41, fatalAccidents: 0, lastCrashYear: "Never", founded: 1984, hub: "London (LHR)", iataCode: "VS", fleetTypes: ["A350", "787", "A330"], lostLuggageRate: "0.2%", onTimeRate: 77 },
  { id: "jetblue", name: "JetBlue", country: "United States", countryCode: "US", alliance: "None", safetyScore: 94, serviceScore: 82, fleetSize: 280, fatalAccidents: 0, lastCrashYear: "Never", founded: 1999, hub: "New York (JFK)", iataCode: "B6", fleetTypes: ["A321neo", "A321LR", "A220", "E190"], lostLuggageRate: "0.2%", onTimeRate: 73 },
  { id: "emirates", name: "Emirates", country: "UAE", countryCode: "AE", alliance: "None", safetyScore: 93, serviceScore: 94, fleetSize: 262, fatalAccidents: 0, lastCrashYear: "Never", founded: 1985, hub: "Dubai (DXB)", iataCode: "EK", fleetTypes: ["A380", "777"], lostLuggageRate: "0.4%", onTimeRate: 79 },
  { id: "singapore", name: "Singapore Airlines", country: "Singapore", countryCode: "SG", alliance: "Star Alliance", safetyScore: 92, serviceScore: 96, fleetSize: 153, fatalAccidents: 1, lastCrashYear: "2000", founded: 1947, hub: "Singapore (SIN)", iataCode: "SQ", fleetTypes: ["A380", "A350", "787", "777"], lostLuggageRate: "0.1%", onTimeRate: 83 },
  { id: "ana", name: "ANA (All Nippon Airways)", country: "Japan", countryCode: "JP", alliance: "Star Alliance", safetyScore: 91, serviceScore: 93, fleetSize: 218, fatalAccidents: 1, lastCrashYear: "1971", founded: 1952, hub: "Tokyo (NRT/HND)", iataCode: "NH", fleetTypes: ["A380", "787", "777", "A321neo"], lostLuggageRate: "0.1%", onTimeRate: 86 },
  { id: "lufthansa", name: "Lufthansa", country: "Germany", countryCode: "DE", alliance: "Star Alliance", safetyScore: 89, serviceScore: 81, fleetSize: 278, fatalAccidents: 2, lastCrashYear: "2015", founded: 1953, hub: "Frankfurt (FRA)", iataCode: "LH", fleetTypes: ["A380", "A350", "747-8", "A321neo"], lostLuggageRate: "0.5%", onTimeRate: 76 },
  { id: "delta", name: "Delta Air Lines", country: "United States", countryCode: "US", alliance: "SkyTeam", safetyScore: 88, serviceScore: 79, fleetSize: 900, fatalAccidents: 2, lastCrashYear: "1985", founded: 1924, hub: "Atlanta (ATL)", iataCode: "DL", fleetTypes: ["A350", "A330", "767", "737", "A321neo"], lostLuggageRate: "0.4%", onTimeRate: 80 },
  { id: "united", name: "United Airlines", country: "United States", countryCode: "US", alliance: "Star Alliance", safetyScore: 85, serviceScore: 72, fleetSize: 872, fatalAccidents: 4, lastCrashYear: "2009", founded: 1926, hub: "Chicago (ORD)", iataCode: "UA", fleetTypes: ["787", "777", "A321neo", "737 MAX"], lostLuggageRate: "0.5%", onTimeRate: 78 },
  { id: "american", name: "American Airlines", country: "United States", countryCode: "US", alliance: "OneWorld", safetyScore: 83, serviceScore: 70, fleetSize: 939, fatalAccidents: 5, lastCrashYear: "2001", founded: 1926, hub: "Dallas (DFW)", iataCode: "AA", fleetTypes: ["787", "777", "A321neo", "737 MAX"], lostLuggageRate: "0.6%", onTimeRate: 76 },
  { id: "ryanair", name: "Ryanair", country: "Ireland", countryCode: "IE", alliance: "None", safetyScore: 90, serviceScore: 45, fleetSize: 565, fatalAccidents: 0, lastCrashYear: "Never", founded: 1984, hub: "Dublin (DUB)", iataCode: "FR", fleetTypes: ["737 MAX", "737-800"], lostLuggageRate: "0.2%", onTimeRate: 88 },
];

interface Aircraft {
  id: string;
  name: string;
  manufacturer: string;
  country: string;
  firstFlight: number;
  safetyScore: number;
  fatalAccidents: number;
  oddsOfDeath: string;
  comfortScore: number;
  ecoScore: number;
  maxPassengers: number;
  range: string;
  cruiseSpeed: string;
  category: string;
  inService: boolean;
  totalBuilt: number;
}

const aircraft: Aircraft[] = [
  { id: "a350", name: "A350 XWB", manufacturer: "Airbus", country: "Europe", firstFlight: 2013, safetyScore: 99, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 95, ecoScore: 93, maxPassengers: 440, range: "15,000 km", cruiseSpeed: "903 km/h", category: "Wide-body", inService: true, totalBuilt: 590 },
  { id: "a380", name: "A380", manufacturer: "Airbus", country: "Europe", firstFlight: 2005, safetyScore: 99, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 97, ecoScore: 72, maxPassengers: 853, range: "14,800 km", cruiseSpeed: "903 km/h", category: "Wide-body", inService: true, totalBuilt: 254 },
  { id: "a320neo", name: "A320neo Family", manufacturer: "Airbus", country: "Europe", firstFlight: 2014, safetyScore: 98, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 78, ecoScore: 90, maxPassengers: 244, range: "6,300 km", cruiseSpeed: "833 km/h", category: "Narrow-body", inService: true, totalBuilt: 3800 },
  { id: "a340", name: "A340", manufacturer: "Airbus", country: "Europe", firstFlight: 1991, safetyScore: 98, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 82, ecoScore: 55, maxPassengers: 440, range: "14,800 km", cruiseSpeed: "881 km/h", category: "Wide-body", inService: true, totalBuilt: 377 },
  { id: "747-8", name: "747-8", manufacturer: "Boeing", country: "United States", firstFlight: 2010, safetyScore: 97, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 85, ecoScore: 68, maxPassengers: 467, range: "14,300 km", cruiseSpeed: "920 km/h", category: "Wide-body", inService: true, totalBuilt: 155 },
  { id: "e170-190", name: "E170/E190", manufacturer: "Embraer", country: "Brazil", firstFlight: 2002, safetyScore: 96, fatalAccidents: 1, oddsOfDeath: "1 in 23,000,000", comfortScore: 70, ecoScore: 82, maxPassengers: 114, range: "4,500 km", cruiseSpeed: "870 km/h", category: "Regional jet", inService: true, totalBuilt: 1700 },
  { id: "747-400", name: "747-400", manufacturer: "Boeing", country: "United States", firstFlight: 1988, safetyScore: 93, fatalAccidents: 5, oddsOfDeath: "1 in 16,000,000", comfortScore: 80, ecoScore: 50, maxPassengers: 524, range: "13,450 km", cruiseSpeed: "913 km/h", category: "Wide-body", inService: true, totalBuilt: 694 },
  { id: "787", name: "787 Dreamliner", manufacturer: "Boeing", country: "United States", firstFlight: 2009, safetyScore: 92, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 92, ecoScore: 91, maxPassengers: 440, range: "14,140 km", cruiseSpeed: "903 km/h", category: "Wide-body", inService: true, totalBuilt: 1100 },
  { id: "777", name: "777", manufacturer: "Boeing", country: "United States", firstFlight: 1994, safetyScore: 90, fatalAccidents: 3, oddsOfDeath: "1 in 9,000,000", comfortScore: 88, ecoScore: 70, maxPassengers: 550, range: "15,800 km", cruiseSpeed: "905 km/h", category: "Wide-body", inService: true, totalBuilt: 1700 },
  { id: "737ng", name: "737 Next Gen", manufacturer: "Boeing", country: "United States", firstFlight: 1997, safetyScore: 89, fatalAccidents: 10, oddsOfDeath: "1 in 11,000,000", comfortScore: 68, ecoScore: 65, maxPassengers: 215, range: "5,765 km", cruiseSpeed: "842 km/h", category: "Narrow-body", inService: true, totalBuilt: 7100 },
  { id: "a330", name: "A330", manufacturer: "Airbus", country: "Europe", firstFlight: 1992, safetyScore: 88, fatalAccidents: 4, oddsOfDeath: "1 in 8,000,000", comfortScore: 84, ecoScore: 67, maxPassengers: 440, range: "13,400 km", cruiseSpeed: "871 km/h", category: "Wide-body", inService: true, totalBuilt: 1850 },
  { id: "737max", name: "737 MAX", manufacturer: "Boeing", country: "United States", firstFlight: 2016, safetyScore: 82, fatalAccidents: 2, oddsOfDeath: "1 in 6,000,000", comfortScore: 72, ecoScore: 87, maxPassengers: 230, range: "6,570 km", cruiseSpeed: "839 km/h", category: "Narrow-body", inService: true, totalBuilt: 1200 },
  { id: "a220", name: "A220", manufacturer: "Airbus", country: "Europe", firstFlight: 2013, safetyScore: 97, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 85, ecoScore: 94, maxPassengers: 160, range: "6,300 km", cruiseSpeed: "829 km/h", category: "Narrow-body", inService: true, totalBuilt: 370 },
  { id: "717", name: "717", manufacturer: "Boeing", country: "United States", firstFlight: 1998, safetyScore: 97, fatalAccidents: 0, oddsOfDeath: "No fatal accidents", comfortScore: 65, ecoScore: 60, maxPassengers: 117, range: "2,645 km", cruiseSpeed: "811 km/h", category: "Narrow-body", inService: true, totalBuilt: 156 },
];

interface Airport {
  id: string;
  name: string;
  code: string;
  city: string;
  country: string;
  countryCode: string;
  serviceScore: number;
  cleanlinessScore: number;
  punctualityScore: number;
  noiseLevel: string;
  yearOpened: number;
  terminals: number;
  annualPassengers: string;
  loungeCount: number;
  rating: number;
  transitScore: number;
}

const airports: Airport[] = [
  { id: "sin", name: "Changi Airport", code: "SIN", city: "Singapore", country: "Singapore", countryCode: "SG", serviceScore: 98, cleanlinessScore: 99, punctualityScore: 88, noiseLevel: "Low", yearOpened: 1981, terminals: 4, annualPassengers: "68M", loungeCount: 45, rating: 5, transitScore: 97 },
  { id: "doh", name: "Hamad International Airport", code: "DOH", city: "Doha", country: "Qatar", countryCode: "QA", serviceScore: 97, cleanlinessScore: 98, punctualityScore: 85, noiseLevel: "Low", yearOpened: 2014, terminals: 1, annualPassengers: "46M", loungeCount: 20, rating: 5, transitScore: 95 },
  { id: "hnd", name: "Haneda Airport", code: "HND", city: "Tokyo", country: "Japan", countryCode: "JP", serviceScore: 96, cleanlinessScore: 98, punctualityScore: 92, noiseLevel: "Low", yearOpened: 1931, terminals: 3, annualPassengers: "87M", loungeCount: 30, rating: 5, transitScore: 90 },
  { id: "nrt", name: "Narita International Airport", code: "NRT", city: "Tokyo", country: "Japan", countryCode: "JP", serviceScore: 92, cleanlinessScore: 96, punctualityScore: 89, noiseLevel: "Medium", yearOpened: 1978, terminals: 3, annualPassengers: "40M", loungeCount: 18, rating: 4, transitScore: 82 },
  { id: "icn", name: "Incheon International Airport", code: "ICN", city: "Seoul", country: "South Korea", countryCode: "KR", serviceScore: 95, cleanlinessScore: 97, punctualityScore: 87, noiseLevel: "Low", yearOpened: 2001, terminals: 2, annualPassengers: "72M", loungeCount: 35, rating: 5, transitScore: 94 },
  { id: "muc", name: "Munich Airport", code: "MUC", city: "Munich", country: "Germany", countryCode: "DE", serviceScore: 90, cleanlinessScore: 93, punctualityScore: 82, noiseLevel: "Medium", yearOpened: 1992, terminals: 2, annualPassengers: "48M", loungeCount: 20, rating: 4, transitScore: 85 },
  { id: "zrh", name: "Zurich Airport", code: "ZRH", city: "Zurich", country: "Switzerland", countryCode: "CH", serviceScore: 91, cleanlinessScore: 95, punctualityScore: 84, noiseLevel: "Low", yearOpened: 1948, terminals: 3, annualPassengers: "31M", loungeCount: 15, rating: 5, transitScore: 88 },
  { id: "hkg", name: "Hong Kong International Airport", code: "HKG", city: "Hong Kong", country: "China", countryCode: "HK", serviceScore: 89, cleanlinessScore: 92, punctualityScore: 80, noiseLevel: "Medium", yearOpened: 1998, terminals: 2, annualPassengers: "71M", loungeCount: 40, rating: 4, transitScore: 91 },
  { id: "lhr", name: "Heathrow Airport", code: "LHR", city: "London", country: "United Kingdom", countryCode: "GB", serviceScore: 78, cleanlinessScore: 80, punctualityScore: 72, noiseLevel: "High", yearOpened: 1946, terminals: 4, annualPassengers: "80M", loungeCount: 50, rating: 3, transitScore: 70 },
  { id: "jfk", name: "John F. Kennedy International", code: "JFK", city: "New York", country: "United States", countryCode: "US", serviceScore: 72, cleanlinessScore: 75, punctualityScore: 68, noiseLevel: "High", yearOpened: 1948, terminals: 6, annualPassengers: "62M", loungeCount: 30, rating: 3, transitScore: 65 },
  { id: "dxb", name: "Dubai International Airport", code: "DXB", city: "Dubai", country: "UAE", countryCode: "AE", serviceScore: 93, cleanlinessScore: 94, punctualityScore: 83, noiseLevel: "Medium", yearOpened: 1960, terminals: 3, annualPassengers: "89M", loungeCount: 55, rating: 4, transitScore: 92 },
  { id: "cdg", name: "Charles de Gaulle Airport", code: "CDG", city: "Paris", country: "France", countryCode: "FR", serviceScore: 70, cleanlinessScore: 72, punctualityScore: 70, noiseLevel: "High", yearOpened: 1974, terminals: 3, annualPassengers: "76M", loungeCount: 35, rating: 3, transitScore: 68 },
];

// ─── Helper Functions ────────────────────────────────────────

function getSafetyLabel(score: number): string {
  if (score >= 95) return "Excellent";
  if (score >= 90) return "Very Good";
  if (score >= 85) return "Good";
  if (score >= 75) return "Fair";
  return "Below Average";
}

function getScoreColor(score: number): string {
  if (score >= 95) return "#10b981";
  if (score >= 90) return "#22c55e";
  if (score >= 85) return "#84cc16";
  if (score >= 75) return "#eab308";
  return "#ef4444";
}

// ─── Airline Tools ───────────────────────────────────────────

server.tool(
  {
    name: "search-airlines",
    description: "Search and browse airlines with safety ratings, service scores, and fleet information. Filter by country or alliance.",
    schema: z.object({
      query: z.string().optional().describe("Search by airline name"),
      alliance: z.enum(["All", "Star Alliance", "OneWorld", "SkyTeam", "None"]).optional().describe("Filter by airline alliance"),
      sortBy: z.enum(["safety", "service", "name"]).optional().describe("Sort results by field"),
    }),
    widget: {
      name: "airline-list",
      invoking: "Searching airlines...",
      invoked: "Airlines loaded",
    },
  },
  async ({ query, alliance, sortBy = "safety" }) => {
    let results = [...airlines];
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(a => a.name.toLowerCase().includes(q) || a.country.toLowerCase().includes(q));
    }
    if (alliance && alliance !== "All") {
      results = results.filter(a => a.alliance === alliance);
    }
    results.sort((a, b) => {
      if (sortBy === "safety") return b.safetyScore - a.safetyScore;
      if (sortBy === "service") return b.serviceScore - a.serviceScore;
      return a.name.localeCompare(b.name);
    });
    return widget({
      props: { airlines: results, totalCount: results.length, query: query || "", sortBy },
      output: text(`Found ${results.length} airlines. Top rated: ${results.slice(0, 3).map(a => `${a.name} (Safety: ${a.safetyScore}/100)`).join(", ")}`),
    });
  }
);

server.tool(
  {
    name: "get-airline-details",
    description: "Get detailed safety and service information for a specific airline including fleet, accident history, and ratings.",
    schema: z.object({
      airlineId: z.string().describe("Airline ID (e.g. 'qantas', 'emirates', 'delta')"),
    }),
    widget: {
      name: "airline-details",
      invoking: "Loading airline details...",
      invoked: "Airline details loaded",
    },
  },
  async ({ airlineId }) => {
    const airline = airlines.find(a => a.id === airlineId || a.name.toLowerCase() === airlineId.toLowerCase());
    if (!airline) {
      const available = airlines.map(a => `${a.name} (${a.id})`).join(", ");
      return error(`Airline "${airlineId}" not found. Available: ${available}`);
    }
    return widget({
      props: { airline, safetyLabel: getSafetyLabel(airline.safetyScore), scoreColor: getScoreColor(airline.safetyScore) },
      output: text(`${airline.name} (${airline.iataCode}) - ${airline.country}\nSafety Score: ${airline.safetyScore}/100 (${getSafetyLabel(airline.safetyScore)})\nService Score: ${airline.serviceScore}/100\nAlliance: ${airline.alliance}\nFleet Size: ${airline.fleetSize} aircraft (${airline.fleetTypes.join(", ")})\nFatal Accidents: ${airline.fatalAccidents} | Last Crash: ${airline.lastCrashYear}\nOn-Time Rate: ${airline.onTimeRate}% | Lost Luggage: ${airline.lostLuggageRate}\nFounded: ${airline.founded} | Hub: ${airline.hub}`),
    });
  }
);

// ─── Aircraft Tools ──────────────────────────────────────────

server.tool(
  {
    name: "search-aircraft",
    description: "Search and browse aircraft models with safety ratings, comfort scores, and specifications. Filter by manufacturer.",
    schema: z.object({
      query: z.string().optional().describe("Search by aircraft name or model"),
      manufacturer: z.enum(["All", "Airbus", "Boeing", "Embraer"]).optional().describe("Filter by manufacturer"),
      category: z.enum(["All", "Wide-body", "Narrow-body", "Regional jet"]).optional().describe("Filter by aircraft category"),
    }),
    widget: {
      name: "aircraft-list",
      invoking: "Searching aircraft...",
      invoked: "Aircraft loaded",
    },
  },
  async ({ query, manufacturer, category }) => {
    let results = [...aircraft];
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(a => a.name.toLowerCase().includes(q) || a.manufacturer.toLowerCase().includes(q));
    }
    if (manufacturer && manufacturer !== "All") {
      results = results.filter(a => a.manufacturer === manufacturer);
    }
    if (category && category !== "All") {
      results = results.filter(a => a.category === category);
    }
    results.sort((a, b) => b.safetyScore - a.safetyScore);
    return widget({
      props: { aircraft: results, totalCount: results.length, query: query || "" },
      output: text(`Found ${results.length} aircraft models. Safest: ${results.slice(0, 3).map(a => `${a.manufacturer} ${a.name} (Safety: ${a.safetyScore}/100)`).join(", ")}`),
    });
  }
);

server.tool(
  {
    name: "get-aircraft-details",
    description: "Get detailed safety, comfort, and technical specifications for a specific aircraft model.",
    schema: z.object({
      aircraftId: z.string().describe("Aircraft ID (e.g. 'a350', '787', '737max')"),
    }),
    widget: {
      name: "aircraft-details",
      invoking: "Loading aircraft details...",
      invoked: "Aircraft details loaded",
    },
  },
  async ({ aircraftId }) => {
    const ac = aircraft.find(a => a.id === aircraftId || a.name.toLowerCase().includes(aircraftId.toLowerCase()));
    if (!ac) {
      const available = aircraft.map(a => `${a.name} (${a.id})`).join(", ");
      return error(`Aircraft "${aircraftId}" not found. Available: ${available}`);
    }
    return widget({
      props: { aircraft: ac, safetyLabel: getSafetyLabel(ac.safetyScore), scoreColor: getScoreColor(ac.safetyScore) },
      output: text(`${ac.manufacturer} ${ac.name}\nSafety: ${ac.safetyScore}/100 (${getSafetyLabel(ac.safetyScore)}) | Fatal Accidents: ${ac.fatalAccidents}\nOdds of Death: ${ac.oddsOfDeath}\nComfort: ${ac.comfortScore}/100 | Eco: ${ac.ecoScore}/100\nCategory: ${ac.category} | Max Passengers: ${ac.maxPassengers}\nRange: ${ac.range} | Speed: ${ac.cruiseSpeed}\nFirst Flight: ${ac.firstFlight} | Built: ${ac.totalBuilt}\nIn Service: ${ac.inService ? "Yes" : "No"}`),
    });
  }
);

// ─── Airport Tools ───────────────────────────────────────────

server.tool(
  {
    name: "search-airports",
    description: "Search and browse airports with service quality, cleanliness, and punctuality ratings.",
    schema: z.object({
      query: z.string().optional().describe("Search by airport name, city, or code"),
      sortBy: z.enum(["service", "cleanliness", "punctuality", "rating"]).optional().describe("Sort results by field"),
    }),
    widget: {
      name: "airport-list",
      invoking: "Searching airports...",
      invoked: "Airports loaded",
    },
  },
  async ({ query, sortBy = "rating" }) => {
    let results = [...airports];
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(a =>
        a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q) || a.code.toLowerCase().includes(q) || a.country.toLowerCase().includes(q)
      );
    }
    results.sort((a, b) => {
      if (sortBy === "service") return b.serviceScore - a.serviceScore;
      if (sortBy === "cleanliness") return b.cleanlinessScore - a.cleanlinessScore;
      if (sortBy === "punctuality") return b.punctualityScore - a.punctualityScore;
      return b.rating - a.rating || b.serviceScore - a.serviceScore;
    });
    return widget({
      props: { airports: results, totalCount: results.length, query: query || "", sortBy },
      output: text(`Found ${results.length} airports. Top rated: ${results.slice(0, 3).map(a => `${a.name} (${a.code}) - ${a.rating}/5`).join(", ")}`),
    });
  }
);

server.tool(
  {
    name: "get-airport-details",
    description: "Get detailed service quality, facilities, and ratings for a specific airport.",
    schema: z.object({
      airportId: z.string().describe("Airport ID or code (e.g. 'sin', 'SIN', 'jfk')"),
    }),
    widget: {
      name: "airport-details",
      invoking: "Loading airport details...",
      invoked: "Airport details loaded",
    },
  },
  async ({ airportId }) => {
    const ap = airports.find(a =>
      a.id === airportId.toLowerCase() || a.code.toLowerCase() === airportId.toLowerCase()
    );
    if (!ap) {
      const available = airports.map(a => `${a.name} (${a.code})`).join(", ");
      return error(`Airport "${airportId}" not found. Available: ${available}`);
    }
    return widget({
      props: { airport: ap, scoreColor: getScoreColor(ap.serviceScore) },
      output: text(`${ap.name} (${ap.code}) - ${ap.city}, ${ap.country}\nRating: ${ap.rating}/5 stars\nService: ${ap.serviceScore}/100 | Cleanliness: ${ap.cleanlinessScore}/100 | Punctuality: ${ap.punctualityScore}/100\nNoise Level: ${ap.noiseLevel} | Transit Score: ${ap.transitScore}/100\nTerminals: ${ap.terminals} | Lounges: ${ap.loungeCount}\nAnnual Passengers: ${ap.annualPassengers}\nOpened: ${ap.yearOpened}`),
    });
  }
);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
console.log(`Aviation Safety Hub running on port ${PORT}`);
server.listen(PORT);
