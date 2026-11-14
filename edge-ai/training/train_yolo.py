#!/usr/bin/env python3
"""
YOLO11n Training Pipeline for Biomedical Waste Classification.
Fine-tunes Ultralytics YOLO11n (Nano - https://github.com/omvoyager8/Medical-Waste-using-YoLo11n)
on clinical waste categories and outputs fine-tuned best.pt and best.onnx checkpoints.
"""

import os
import argparse
from pathlib import Path
from ultralytics import YOLO

def train(data_yaml: str, epochs: int = 50, batch_size: int = 16, model_type: str = "yolo11n.pt"):
    output_dir = Path(__file__).resolve().parent.parent / "models"
    output_dir.mkdir(parents=True, exist_ok=True)

    print("=========================================================")
    print("  Starting Ultralytics YOLO11n Biomedical Model Training ")
    print(f"  Dataset: {data_yaml}")
    print(f"  Base Architecture: {model_type} (Ultralytics YOLO11 Nano)")
    print(f"  Reference: https://github.com/omvoyager8/Medical-Waste-using-YoLo11n")
    print(f"  Epochs: {epochs} | Batch Size: {batch_size}")
    print("=========================================================")

    # Initialize YOLO11 Nano model
    model = YOLO(model_type)

    # Train model with medical waste hyperparameter configuration
    results = model.train(
        data=data_yaml,
        epochs=epochs,
        batch=batch_size,
        imgsz=640,
        patience=15,
        save=True,
        device=0 if os.environ.get("CUDA_VISIBLE_DEVICES") else "cpu",
        workers=4,
        optimizer="AdamW",
        lr0=0.001,
        lrf=0.01,
        mosaic=1.0,        # Combines multiple waste items in single image
        mixup=0.15,        # Blends overlapping waste items
        fliplr=0.5,        # Random horizontal flip
        project=str(output_dir),
        name="medwaste_yolo11n_run"
    )

    print("\n[+] Training Complete!")
    trained_weights = output_dir / "medwaste_yolo11n_run" / "weights" / "best.pt"
    target_best = output_dir / "best.pt"

    if trained_weights.exists():
        import shutil
        shutil.copy(trained_weights, target_best)
        print(f"[+] Saved fine-tuned YOLO11n weights to: {target_best}")

    return results

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train YOLO11n on Biomedical Waste Dataset")
    parser.add_argument("--data", default="edge-ai/training/dataset/data.yaml", help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=30, help="Training epochs")
    parser.add_argument("--batch", type=int, default=8, help="Batch size")
    parser.add_argument("--model", default="yolo11n.pt", help="Base model (yolo11n.pt or yolo11s.pt)")
    args = parser.parse_args()

    # Ensure dataset exists
    if not os.path.exists(args.data):
        print("[!] Dataset data.yaml not found. Running dataset_prep.py first...")
        from dataset_prep import setup_directories, create_yaml_config, generate_sample_synthetic_data
        setup_directories()
        create_yaml_config()
        generate_sample_synthetic_data()

    train(args.data, epochs=args.epochs, batch_size=args.batch, model_type=args.model)

