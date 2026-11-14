import json
import logging
from typing import List, Dict, Any, Tuple
from config import config

logger = logging.getLogger("ClinicalRuleEngine")

# Map of standard classes detected by YOLOv8 to the 4 regulatory categories
ITEM_TO_CATEGORY = {
    # WHITE = Sharps
    "needle": "WHITE",
    "hypodermic_needle": "WHITE",
    "scalpel_blade": "WHITE",
    "lancet": "WHITE",
    "broken_glass": "WHITE",
    "iv_cannula": "WHITE",
    "suture_needle": "WHITE",

    # YELLOW = Infectious
    "syringe_no_needle": "YELLOW",
    "bloody_cotton": "YELLOW",
    "contaminated_gauze": "YELLOW",
    "surgical_glove": "YELLOW",
    "iv_tube": "YELLOW",
    "blood_bag": "YELLOW",
    "soiled_dressing": "YELLOW",

    # RED = Pathological
    "anatomical_tissue": "RED",
    "organ_specimen": "RED",
    "placenta": "RED",
    "biopsy_tissue": "RED",

    # BLUE = Pharmaceutical
    "glass_vial": "BLUE",
    "ampoule": "BLUE",
    "medicine_bottle": "BLUE",
    "expired_tablet_strip": "BLUE",
    "cytotoxic_vial": "BLUE",
    "ointment_tube": "BLUE"
}

CATEGORY_ANGLES = {
    "YELLOW": 0,
    "RED": 90,
    "WHITE": 180,
    "BLUE": 270,
    "MANUAL_REVIEW": -1
}

class ClinicalRuleEngine:
    """
    Biomedical Waste Clinical Validation & Prioritization Layer.
    Sits on top of the raw AI object detector to guarantee biosafety compliance:
    - Enforces the absolute priority of Sharps (Needles/Blades)
    - Enforces confidence guardrails: if confidence < 0.60, forces MANUAL_REVIEW
    - Translates validated clinical categories into physical chute servo angles
    """

    def __init__(self, confidence_threshold: float = None):
        self.min_confidence = confidence_threshold or config.CONFIDENCE_THRESHOLD

    def evaluate(self, detections: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Evaluates a list of detected items from the frame.
        Each detection: {"label": str, "confidence": float, "box": [x, y, w, h]}
        """
        rule_overrides = []

        # 1. Guardrail: No items detected in chute
        if not detections:
            return {
                "category": "MANUAL_REVIEW",
                "confidence": 0.0,
                "gate_angle_deg": -1,
                "requires_manual_review": True,
                "rule_overrides": ["Guardrail #0: No identifiable waste object detected in chute."],
                "primary_item": None
            }

        # Find the detection with the highest confidence
        top_detection = max(detections, key=lambda d: d["confidence"])
        top_label = top_detection["label"].lower()
        top_conf = top_detection["confidence"]

        # 2. Rule #1: Low-Confidence Protection Gate (< 0.60)
        # Requirement: "low-confidence (<0.6) handling = send to a 'manual review' state, never guess."
        if top_conf < self.min_confidence:
            rule_overrides.append(
                f"Safety Guardrail: Max confidence {top_conf:.2f} is below minimum threshold {self.min_confidence:.2f}. "
                f"Held in neutral lock position (-1 deg) for human operator review."
            )
            return {
                "category": "MANUAL_REVIEW",
                "confidence": round(top_conf, 3),
                "gate_angle_deg": -1,
                "requires_manual_review": True,
                "rule_overrides": rule_overrides,
                "primary_item": top_label
            }

        # 3. Rule #2: Sharps Absolute Priority Override
        # Requirement: "e.g. needle/blade detected anywhere in frame -> WHITE priority"
        sharps_labels = {"needle", "hypodermic_needle", "scalpel_blade", "lancet", "broken_glass", "iv_cannula"}
        sharps_detected = [
            d for d in detections
            if d["label"].lower() in sharps_labels and d["confidence"] >= self.min_confidence
        ]

        if sharps_detected:
            sharp_item = max(sharps_detected, key=lambda d: d["confidence"])
            if top_label not in sharps_labels:
                rule_overrides.append(
                    f"Clinical Priority Rule: Sharp item '{sharp_item['label']}' ({sharp_item['confidence']:.2f}) "
                    f"detected in mixed frame. Overrode '{top_label}' to mandate WHITE (Sharps) segregation."
                )
            return {
                "category": "WHITE",
                "confidence": round(sharp_item["confidence"], 3),
                "gate_angle_deg": CATEGORY_ANGLES["WHITE"],
                "requires_manual_review": False,
                "rule_overrides": rule_overrides,
                "primary_item": sharp_item["label"]
            }

        # 4. Standard Regulatory Category Lookup
        mapped_category = ITEM_TO_CATEGORY.get(top_label, "YELLOW")
        gate_angle = CATEGORY_ANGLES.get(mapped_category, 0)

        return {
            "category": mapped_category,
            "confidence": round(top_conf, 3),
            "gate_angle_deg": gate_angle,
            "requires_manual_review": False,
            "rule_overrides": rule_overrides,
            "primary_item": top_label
        }

