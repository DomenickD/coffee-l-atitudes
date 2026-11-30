import { ParsedSquareOriginFields } from "./types";

export const TAMPA_ROASTERY_COORDS = {
  lat: 28.17,
  lng: -82.39,
  label: "Coffee Latitudes Roastery — Tampa, FL",
};

const FIELD_LABELS = [
  "Region",
  "Farmer",
  "Farmers",
  "Producer",
  "Producers",
  "Variety",
  "Varietal",
  "Altitude",
  "Elevation",
  "Processing",
  "Process",
  "Fermentation Time",
  "Fermentation",
  "Tasting Notes",
  "Cupping Notes",
  "Certifications",
];

/**
 * Parses structured Square 1.0 product descriptions (e.g., "Region: Jinotega · Farmer: ... Altitude: 4,300 ft")
 * into normalized origin draft fields. Handles inline run-on paragraphs, middot/pipe separators, and newlines.
 */
export function parseSquareDescription(text: string): ParsedSquareOriginFields {
  if (!text || typeof text !== "string") return {};

  const labelPattern = FIELD_LABELS.map((l) =>
    l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  ).join("|");
  const regex = new RegExp(
    `(${labelPattern})\\s*:\\s*([\\s\\S]*?)(?=(?:[·•|\\n]|\\s+)(?:${labelPattern})\\s*:|$)`,
    "gi"
  );

  const extracted: Record<string, string> = {};
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawKey = match[1].toLowerCase().trim();
    const rawVal = match[2]
      .replace(/^[\s·•|,-]+|[\s·•|.;]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (rawVal) {
      extracted[rawKey] = rawVal;
    }
  }

  const result: ParsedSquareOriginFields = {};

  if (extracted["region"]) {
    result.region = extracted["region"];
  }

  const producer =
    extracted["farmer"] ||
    extracted["farmers"] ||
    extracted["producer"] ||
    extracted["producers"];
  if (producer) {
    result.producer = producer;
  }

  const rawVariety = extracted["variety"] || extracted["varietal"];
  if (rawVariety) {
    result.variety = rawVariety
      .split(/,|&|\band\b/i)
      .map((v) => v.trim())
      .filter(Boolean);
  }

  const rawAltitude = extracted["altitude"] || extracted["elevation"];
  if (rawAltitude) {
    const numMatch = rawAltitude.replace(/,/g, "").match(/(\d{3,5})/);
    if (numMatch) {
      const value = Number.parseInt(numMatch[1], 10);
      const isMeters =
        /\b(m|meters|metres|masl)\b/i.test(rawAltitude) &&
        !/\b(ft|feet)\b/i.test(rawAltitude);
      result.altitudeFt = isMeters ? Math.round(value * 3.28084) : value;
    }
  }

  const rawProcess = extracted["process"] || extracted["processing"];
  if (rawProcess) {
    result.process = rawProcess;
  }

  const rawFermentation =
    extracted["fermentation time"] || extracted["fermentation"];
  if (rawFermentation) {
    result.fermentation = rawFermentation;
  }

  const rawNotes = extracted["tasting notes"] || extracted["cupping notes"];
  if (rawNotes) {
    result.tastingNotes = rawNotes
      .split(/,|&|\band\b/i)
      .map((n) => n.trim())
      .filter(Boolean);
  }

  if (extracted["certifications"]) {
    result.certifications = extracted["certifications"]
      .split(/,|\/|·/)
      .map((c) => c.trim())
      .filter(Boolean);
  }

  return result;
}

/**
 * Computes great-circle distance in statute miles between two lat/lng coordinates (Haversine formula).
 */
export function calculateDistanceMiles(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMiles = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusMiles * c);
}

export function distanceToTampaMiles(lat: number, lng: number): number {
  return calculateDistanceMiles(
    lat,
    lng,
    TAMPA_ROASTERY_COORDS.lat,
    TAMPA_ROASTERY_COORDS.lng
  );
}

/**
 * Converts (lat, lng) to SVG equirectangular projection coordinates (width 1000 × height 500).
 */
export function projectLatLng(
  lat: number,
  lng: number,
  width = 1000,
  height = 500
): { x: number; y: number } {
  const x = ((lng + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
}

/**
 * Generates an SVG path string for a smooth spherical great-circle arc from origin to Tampa.
 * Splits cleanly if crossing the antimeridian (±180°).
 */
export function buildGreatCirclePath(
  fromLat: number,
  fromLng: number,
  toLat = TAMPA_ROASTERY_COORDS.lat,
  toLng = TAMPA_ROASTERY_COORDS.lng,
  steps = 48
): string {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const phi1 = toRad(fromLat);
  const lam1 = toRad(fromLng);
  const phi2 = toRad(toLat);
  const lam2 = toRad(toLng);

  const x1 = Math.cos(phi1) * Math.cos(lam1);
  const y1 = Math.cos(phi1) * Math.sin(lam1);
  const z1 = Math.sin(phi1);

  const x2 = Math.cos(phi2) * Math.cos(lam2);
  const y2 = Math.cos(phi2) * Math.sin(lam2);
  const z2 = Math.sin(phi2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);

  const segments: string[] = [];
  let prevX: number | null = null;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x: number;
    let y: number;
    let z: number;

    if (omega < 1e-6) {
      x = x1;
      y = y1;
      z = z1;
    } else {
      const sinO = Math.sin(omega);
      const a = Math.sin((1 - t) * omega) / sinO;
      const b = Math.sin(t * omega) / sinO;
      x = a * x1 + b * x2;
      y = a * y1 + b * y2;
      z = a * z1 + b * z2;
    }

    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lng = toDeg(Math.atan2(y, x));
    const pt = projectLatLng(lat, lng);

    if (prevX !== null && Math.abs(pt.x - prevX) > 400) {
      segments.push(`M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    } else if (i === 0) {
      segments.push(`M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    } else {
      segments.push(`L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    prevX = pt.x;
  }

  return segments.join(" ");
}
