#!/usr/bin/env python3
"""
Model Evaluation, Confusion Matrix Analysis & ONNX Export Script.
Evaluates Precision, Recall, mAP@0.5, and mAP@0.5:0.95, and converts
trained PyTorch weights to an optimized ONNX runtime model.
"""

import os
import argparse
from pathlib import Path
from ultralytics import YOLO

def evaluate_and_export(model_path: str, data_yaml: str):
    output_dir = Path(__file__).resolve().parent.parent / "models"
    output_dir.mkdir(parents=True, exist_ok=True)

    print("=========================================================")
    print("  Evaluating Model Performance on Validation Set        ")
    print(f"  Model: {model_path}")
    print(f"  Dataset: {data_yaml}")
    print("=========================================================")

    model = YOLO(model_path)

    # 1. Validation Metrics
    metrics = model.val(data=data_yaml, split="val")

    print("\n--- Model Evaluation Results ---")
    print(f"  Precision:   {metrics.box.mp:.4f}")
    print(f"  Recall:      {metrics.box.mr:.4f}")
    print(f"  mAP @ 0.50:  {metrics.box.map50:.4f}")
    print(f"  mAP @ 0.5-0.95: {metrics.box.map:.4f}")

    # 2. Export to ONNX for High-Efficiency Edge Inference
    print("\n[*] Exporting trained weights to ONNX format (opset 12, dynamic=False)...")
    onnx_path = model.export(
        format="onnx",
        imgsz=640,
        dynamic=False,
        simplify=True
    )
    print(f"[+] ONNX Export successful: {onnx_path}")

    # Copy to target models/best.onnx
    target_onnx = output_dir / "best.onnx"
    if os.path.exists(onnx_path):
        import shutil
        shutil.copy(onnx_path, target_onnx)
        print(f"[+] Placed deployable model at: {target_onnx}")

    print("\n=========================================================")
    print("  Evaluation & ONNX Export Complete")
    print("=========================================================")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate & Export YOLOv8 to ONNX")
    parser.add_argument("--model", default="edge-ai/models/best.pt", help="Path to best.pt")
    parser.add_argument("--data", default="edge-ai/training/dataset/data.yaml", help="Path to data.yaml")
    args = parser.parse_args()

    if not os.path.exists(args.model):
        print(f"[!] Model {args.model} not found. Using pretrained yolov8n.pt as baseline for export test.")
        args.model = "yolov8n.pt"

    evaluate_and_export(args.model, args.data)

