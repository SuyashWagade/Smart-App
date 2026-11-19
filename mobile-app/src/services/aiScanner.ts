import { BinCategory } from '../types';

export interface WasteDetectionResult {
  itemName: string;
  category: BinCategory;
  confidence: number;
  cpcbRule: string;
  recommendedTreatment: string;
  requiresReview: boolean;
  chuteAngleDegrees: number;
  safetyHazard: 'HIGH' | 'MEDIUM' | 'LOW';
  handlingNotes: string;
  suggestedAction: string;
}

export const CPCB_CATEGORIES_CATALOG: WasteDetectionResult[] = [
  {
    itemName: 'Used Needle & Syringe with Fixed Needle',
    category: 'WHITE',
    confidence: 0.96,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I (Part-1), Category 3 (Sharps)',
    recommendedTreatment: 'Autoclaving or Dry Heat Sterilization followed by shredding / encapsulation',
    requiresReview: false,
    chuteAngleDegrees: 180,
    safetyHazard: 'HIGH',
    handlingNotes: 'Puncture proof translucent container. Strictly no recapping by hand.',
    suggestedAction: 'Route to White Translucent Bin. Auto-lock lid upon entry.',
  },
  {
    itemName: 'Blood-Soiled Gauze, Cotton & Surgical Dressing',
    category: 'YELLOW',
    confidence: 0.94,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I (Part-1), Category 1 (Human Anatomical/Infectious)',
    recommendedTreatment: 'Incineration in double-chamber incinerator (>1050°C) or Plasma Pyrolysis',
    requiresReview: false,
    chuteAngleDegrees: 0,
    safetyHazard: 'HIGH',
    handlingNotes: 'Yellow chlorinated plastic-free bag with biohazard symbol.',
    suggestedAction: 'Route to Yellow Bin. Initiate immediate servo release.',
  },
  {
    itemName: 'Used Examination Gloves & Catheter Tubing',
    category: 'RED',
    confidence: 0.91,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I (Part-1), Category 2 (Contaminated Recyclable Plastics)',
    recommendedTreatment: 'Autoclaving / Micro-waving followed by shredding and registered plastic recycler',
    requiresReview: false,
    chuteAngleDegrees: 90,
    safetyHazard: 'MEDIUM',
    handlingNotes: 'Red non-chlorinated plastic bag. No sharps or anatomical items allowed.',
    suggestedAction: 'Route to Red Bin. Servo gate opens 90 degrees.',
  },
  {
    itemName: 'Discarded Glass Medicine Vials & Ampoules',
    category: 'BLUE',
    confidence: 0.89,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I (Part-1), Category 4 (Glassware & Metal Implants)',
    recommendedTreatment: 'Disinfection (soaking in 1% sodium hypochlorite) or autoclaving then recycling',
    requiresReview: false,
    chuteAngleDegrees: 270,
    safetyHazard: 'MEDIUM',
    handlingNotes: 'Puncture-proof and leak-proof blue colored cardboard box or container.',
    suggestedAction: 'Route to Blue Bin. Gentle chute deceleration to prevent shattering.',
  },
  {
    itemName: 'Cytotoxic / Chemotherapy Drug Vial Residuals',
    category: 'YELLOW',
    confidence: 0.82,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I, Cytotoxic Drugs',
    recommendedTreatment: 'High temperature incineration at >1200°C in dedicated hazardous facility',
    requiresReview: true,
    chuteAngleDegrees: 0,
    safetyHazard: 'HIGH',
    handlingNotes: 'Flagged with CYTO symbol. Supervisor sign-off required.',
    suggestedAction: 'Requires Supervisor Review & Confirmation before chute release.',
  },
  {
    itemName: 'Surgical Scalpel & Disposable Lancet Blade',
    category: 'WHITE',
    confidence: 0.97,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I, Category 3 (Sharps Waste)',
    recommendedTreatment: 'Puncture-proof sharp pit encapsulation or melting',
    requiresReview: false,
    chuteAngleDegrees: 180,
    safetyHazard: 'HIGH',
    handlingNotes: 'Metallic sharp blade. Magnetic retention enabled on robot hopper.',
    suggestedAction: 'Route to White Bin. Magnetic guide chute activated.',
  },
  {
    itemName: 'IV Bottle & Dialysis Fluid Bag (Emptied)',
    category: 'RED',
    confidence: 0.87,
    cpcbRule: 'CPCB BMW Rules 2016 — Schedule I, Category 2 (Plastics)',
    recommendedTreatment: 'Shredding after chemical disinfection / autoclave',
    requiresReview: false,
    chuteAngleDegrees: 90,
    safetyHazard: 'LOW',
    handlingNotes: 'Ensure tubing is separated and bottle fully drained.',
    suggestedAction: 'Route to Red Bin. Plastic recycler bin designation.',
  },
  {
    itemName: 'Unidentified Medical Packaging / Mixed Waste',
    category: 'YELLOW',
    confidence: 0.54,
    cpcbRule: 'Rule 4 & 5 — Segregation Precautionary Protocol (Lowest Confidence fallback)',
    recommendedTreatment: 'Hold for manual verification or treat as high-risk infectious waste',
    requiresReview: true,
    chuteAngleDegrees: 0,
    safetyHazard: 'HIGH',
    handlingNotes: 'Confidence score (54%) below 75% threshold. Do not auto-segregate.',
    suggestedAction: 'MANUAL OVERRIDE REQUIRED: Choose correct bin manually.',
  },
];

export const classifyCapturedImage = async (
  _imageUri?: string,
  preferredCategory?: BinCategory
): Promise<WasteDetectionResult> => {
  // Simulate ONNX / YOLO inference delay (350ms)
  await new Promise((resolve) => setTimeout(resolve, 350));

  if (preferredCategory) {
    const match = CPCB_CATEGORIES_CATALOG.find((item) => item.category === preferredCategory);
    if (match) return match;
  }

  // Random realistic item from catalog
  const randomIndex = Math.floor(Math.random() * CPCB_CATEGORIES_CATALOG.length);
  return CPCB_CATEGORIES_CATALOG[randomIndex];
};

