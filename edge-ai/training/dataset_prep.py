#!/usr/bin/env python3
"""
Dataset Preparation & Annotation Generator for Medical Waste YOLOv8 Model.
Structures image and label folders in YOLO format and generates data.yaml.
Includes synthetic sample generation for testing the training pipeline out of the box.
"""

import os
import yaml
from pathlib import Path
import cv2
import numpy as np

DATASET_ROOT = Path(__file__).resolve().parent / "dataset"
CLASSES = [
    "syringe_no_needle",     # 0: YELLOW
    "bloody_cotton",         # 1: YELLOW
    "surgical_glove",        # 2: YELLOW
    "anatomical_tissue",     # 3: RED
    "hypodermic_needle",     # 4: WHITE (High Priority Sharp)
    "scalpel_blade",         # 5: WHITE (High Priority Sharp)
    "broken_glass",          # 6: WHITE (High Priority Sharp)
    "glass_vial",            # 7: BLUE
    "ampoule"                # 8: BLUE
]

def setup_directories():
    for split in ["train", "val"]:
        (DATASET_ROOT / "images" / split).mkdir(parents=True, exist_ok=True)
        (DATASET_ROOT / "labels" / split).mkdir(parents=True, exist_ok=True)
    print(f"[+] Created dataset structure at: {DATASET_ROOT}")

def create_yaml_config():
    config_data = {
        "path": str(DATASET_ROOT.resolve()),
        "train": "images/train",
        "val": "images/val",
        "names": {i: name for i, name in enumerate(CLASSES)}
    }
    yaml_path = DATASET_ROOT / "data.yaml"
    with open(yaml_path, "w") as f:
        yaml.dump(config_data, f, sort_keys=False)
    print(f"[+] Generated dataset configuration: {yaml_path}")
    return yaml_path

def generate_sample_synthetic_data(num_samples=20):
    """
    Generates synthetic annotated samples with boxes for all 9 classes
    to allow instant validation of the YOLO training script.
    """
    print(f"[*] Generating {num_samples} synthetic training and validation samples...")
    for split, count in [("train", int(num_samples * 0.8)), ("val", int(num_samples * 0.2))]:
        img_dir = DATASET_ROOT / "images" / split
        lbl_dir = DATASET_ROOT / "labels" / split

        for i in range(count):
            img = np.full((640, 640, 3), 45, dtype=np.uint8)
            # Chute background
            cv2.rectangle(img, (50, 50), (590, 590), (75, 75, 75), -1)

            # Pick 1 or 2 items
            cls_id = (i % len(CLASSES))
            cx, cy = np.random.uniform(0.3, 0.7), np.random.uniform(0.3, 0.7)
            w, h = np.random.uniform(0.15, 0.35), np.random.uniform(0.1, 0.3)

            # Draw shape
            x1, y1 = int((cx - w/2) * 640), int((cy - h/2) * 640)
            x2, y2 = int((cx + w/2) * 640), int((cy + h/2) * 640)
            color = (0, 0, 255) if cls_id == 3 else ((0, 255, 255) if cls_id in [0, 1, 2] else (255, 255, 255))
            cv2.rectangle(img, (x1, y1), (x2, y2), color, -1)

            # Save image
            img_filename = f"sample_{split}_{i:04d}.jpg"
            cv2.imwrite(str(img_dir / img_filename), img)

            # Save YOLO label (normalized: class x_center y_center width height)
            lbl_filename = f"sample_{split}_{i:04d}.txt"
            with open(lbl_dir / lbl_filename, "w") as lf:
                lf.write(f"{cls_id} {cx:.6f} {cy:.6f} {w:.6f} {h:.6f}\n")

    print(f"[+] Synthetic dataset successfully generated in {DATASET_ROOT}")

if __name__ == "__main__":
    setup_directories()
    create_yaml_config()
    generate_sample_synthetic_data(num_samples=25)

