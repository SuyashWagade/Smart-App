#!/usr/bin/env python3
"""
Hardware-in-the-Loop Device Simulator for Medical Waste Collection Robot.
Simulates ESP32 sensors (HC-SR04, HX711, NEO-6M GPS), battery discharge,
chute servo indexing, obstacle detection, and bidirectional MQTT telemetry/commands.
"""

import os
import sys
import time
import json
import random
import argparse
from datetime import datetime, timezone
import paho.mqtt.client as mqtt

# Hospital Waypoints (Simulated Lat/Lon Route)
HOSPITAL_WAYPOINTS = [
    {"name": "Charging Dock", "lat": 12.971598, "lon": 77.594566},
    {"name": "ICU Complex B", "lat": 12.971820, "lon": 77.594750},
    {"name": "Emergency Ward", "lat": 12.972050, "lon": 77.595020},
    {"name": "OT Complex 3", "lat": 12.972300, "lon": 77.595300},
    {"name": "Pathology Dept", "lat": 12.971900, "lon": 77.595450},
    {"name": "Central Bio-Holding", "lat": 12.971450, "lon": 77.594800}
]

class RobotSimulator:
    def __init__(self, broker_host="localhost", broker_port=1883, device_id="ROBOT-MED-01", scenario="normal"):
        self.broker_host = broker_host
        self.broker_port = broker_port
        self.device_id = device_id
        self.scenario = scenario
        self.running = True

        # State Variables
        self.state = "NAVIGATING" if scenario != "estop" else "EMERGENCY_STOP"
        self.battery_pct = 95.0 if scenario != "low-battery" else 18.5
        self.speed_mps = 0.35
        self.obstacle_detected = (scenario == "obstacle")
        self.current_waypoint_idx = 0

        # 4 Bins: Level (%) and Weight (kg)
        self.bins = {
            "YELLOW": {"level_pct": 20.0, "weight_kg": 0.8},
            "RED":    {"level_pct": 15.0, "weight_kg": 0.5},
            "WHITE":  {"level_pct": 86.0 if scenario == "bin-full" else 35.0, "weight_kg": 1.4},
            "BLUE":   {"level_pct": 25.0, "weight_kg": 0.9}
        }

        # Topics
        self.topic_telemetry = f"medwaste/v1/{self.device_id}/telemetry"
        self.topic_command = f"medwaste/v1/{self.device_id}/command"
        self.topic_ack = f"medwaste/v1/{self.device_id}/command/ack"
        self.topic_waste_event = f"medwaste/v1/{self.device_id}/waste_event"
        self.topic_alert = f"medwaste/v1/{self.device_id}/alert"
        self.topic_status = f"medwaste/v1/{self.device_id}/status"

        # MQTT Client setup
        try:
            self.client = mqtt.Client(
                client_id=f"SIM_{self.device_id}",
                callback_api_version=mqtt.CallbackAPIVersion.VERSION2
            )
        except Exception:
            self.client = mqtt.Client(client_id=f"SIM_{self.device_id}")

        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message

    def start(self):
        print(f"[*] Starting Robot Simulator for {self.device_id} (Scenario: {self.scenario})")
        print(f"[*] Connecting to MQTT broker at {self.broker_host}:{self.broker_port}...")
        try:
            self.client.connect(self.broker_host, self.broker_port, 60)
            self.client.loop_start()
        except Exception as e:
            print(f"[!] MQTT connection failed: {e}. Please ensure Mosquitto broker is running.")
            sys.exit(1)

        # Publish online status
        self.client.publish(
            self.topic_status,
            json.dumps({"device_id": self.device_id, "status": "ONLINE", "firmware_version": "SIM-1.0"}),
            retain=True
        )

        loop_count = 0
        try:
            while self.running:
                self.update_simulation_step()
                self.publish_telemetry()

                # Simulate waste deposit every ~12 seconds
                if loop_count > 0 and loop_count % 6 == 0 and self.state in ["NAVIGATING", "IDLE"]:
                    self.simulate_waste_deposition()

                loop_count += 1
                time.sleep(2.0)
        except KeyboardInterrupt:
            print("\n[*] Stopping simulator...")
            self.client.publish(self.topic_status, json.dumps({"device_id": self.device_id, "status": "OFFLINE"}))
            self.client.loop_stop()
            self.client.disconnect()

    def on_connect(self, client, userdata, flags, rc, properties=None):
        print(f"[+] Connected to broker with code {rc}")
        client.subscribe(self.topic_command)
        print(f"[+] Subscribed to command topic: {self.topic_command}")

    def on_message(self, client, userdata, msg):
        try:
            payload = json.loads(msg.payload.decode())
            action = payload.get("action")
            cmd_id = payload.get("command_id", "unknown")
            print(f"[CMD INCOMING] Action: {action} (ID: {cmd_id})")

            # Handle Actions
            if action == "START":
                self.state = "NAVIGATING"
                self.speed_mps = 0.35
            elif action == "STOP":
                self.state = "IDLE"
                self.speed_mps = 0.0
            elif action == "RETURN_TO_BASE":
                self.state = "RETURNING"
                self.current_waypoint_idx = 0
            elif action == "EMERGENCY_STOP":
                self.state = "EMERGENCY_STOP"
                self.speed_mps = 0.0
            elif action == "MANUAL_SEGREGATE":
                cat = payload.get("payload", {}).get("category", "YELLOW")
                print(f"[CHUTE ACTUATOR] Executing Manual Segregate Gate Rotation -> {cat}")
                self.execute_segregation(cat, delta_wt=0.25, is_manual=True)

            # Send Acknowledgment
            ack = {
                "command_id": cmd_id,
                "device_id": self.device_id,
                "action": action,
                "status": "EXECUTED",
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            self.client.publish(self.topic_ack, json.dumps(ack), qos=1)

        except Exception as e:
            print(f"[!] Error parsing command: {e}")

    def update_simulation_step(self):
        # Battery depletion
        if self.battery_pct > 5.0:
            self.battery_pct -= 0.04

        # Navigation waypoint progression
        if self.state in ["NAVIGATING", "RETURNING"]:
            if random.random() < 0.25:
                if self.state == "RETURNING":
                    self.current_waypoint_idx = max(0, self.current_waypoint_idx - 1)
                    if self.current_waypoint_idx == 0:
                        self.state = "IDLE"
                        self.speed_mps = 0.0
                else:
                    self.current_waypoint_idx = (self.current_waypoint_idx + 1) % len(HOSPITAL_WAYPOINTS)

        # Check safety interlock: Bin level >= 90%
        for cat, b in self.bins.items():
            if b["level_pct"] >= 90.0 and self.state != "EMERGENCY_STOP":
                self.state = "FULL"
                self.speed_mps = 0.0
                alert = {
                    "alert_id": f"ALT-{int(time.time())}",
                    "device_id": self.device_id,
                    "alert_type": "BIN_FULL",
                    "severity": "CRITICAL",
                    "message": f"Bin {cat} level reached {b['level_pct']:.1f}% >= 90%. Movement inhibited.",
                    "bin_category": cat,
                    "current_value": b["level_pct"],
                    "threshold_value": 90.0,
                    "timestamp": datetime.now(timezone.utc).isoformat()
                }
                self.client.publish(self.topic_alert, json.dumps(alert), qos=1)
                break

    def simulate_waste_deposition(self):
        category = random.choices(["YELLOW", "RED", "WHITE", "BLUE"], weights=[4, 2, 3, 2])[0]
        delta_wt = round(random.uniform(0.08, 0.35), 2)
        self.execute_segregation(category, delta_wt, is_manual=False)

    def execute_segregation(self, category, delta_wt, is_manual=False):
        angles = {"YELLOW": 0, "RED": 90, "WHITE": 180, "BLUE": 270}
        angle = angles.get(category, 0)
        print(f"[SEGREGATION] Servo rotating to {angle} deg ({category}). Depositing {delta_wt}kg...")

        # Update bin state
        self.bins[category]["weight_kg"] = round(self.bins[category]["weight_kg"] + delta_wt, 2)
        self.bins[category]["level_pct"] = min(100.0, round(self.bins[category]["level_pct"] + random.uniform(3.0, 6.0), 1))

        # Publish waste event record
        wp = HOSPITAL_WAYPOINTS[self.current_waypoint_idx]
        event = {
            "event_id": f"EVT-{int(time.time()*1000)}",
            "device_id": self.device_id,
            "category": category,
            "delta_weight_kg": delta_wt,
            "ward": wp["name"],
            "confidence": 0.94 if not is_manual else 1.0,
            "was_manual_override": is_manual,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        self.client.publish(self.topic_waste_event, json.dumps(event), qos=1)

    def publish_telemetry(self):
        wp = HOSPITAL_WAYPOINTS[self.current_waypoint_idx]
        jitter_lat = wp["lat"] + random.uniform(-0.00003, 0.00003)
        jitter_lon = wp["lon"] + random.uniform(-0.00003, 0.00003)

        bin_list = []
        for cat in ["YELLOW", "RED", "WHITE", "BLUE"]:
            lvl = self.bins[cat]["level_pct"]
            status = "FULL" if lvl >= 90.0 else ("WARNING" if lvl >= 75.0 else "OK")
            bin_list.append({
                "category": cat,
                "level_pct": lvl,
                "weight_kg": self.bins[cat]["weight_kg"],
                "status": status
            })

        payload = {
            "device_id": self.device_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "state": self.state,
            "battery_pct": round(self.battery_pct, 1),
            "lat": round(jitter_lat, 6),
            "lon": round(jitter_lon, 6),
            "current_ward": wp["name"],
            "speed_mps": self.speed_mps,
            "obstacle_detected": self.obstacle_detected,
            "bins": bin_list
        }

        self.client.publish(self.topic_telemetry, json.dumps(payload), qos=0)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Telemetry: State={self.state} | Bat={self.battery_pct:.1f}% | Lat={jitter_lat:.6f} | Bins=[Y:{self.bins['YELLOW']['level_pct']}% R:{self.bins['RED']['level_pct']}% W:{self.bins['WHITE']['level_pct']}% B:{self.bins['BLUE']['level_pct']}%]")

def main():
    parser = argparse.ArgumentParser(description="Medical Waste Mobile Robot Simulator")
    parser.add_argument("--host", default=os.getenv("MQTT_BROKER_HOST", "localhost"), help="MQTT broker address")
    parser.add_argument("--port", type=int, default=int(os.getenv("MQTT_BROKER_PORT", 1883)), help="MQTT broker port")
    parser.add_argument("--id", default="ROBOT-MED-01", help="Device ID")
    parser.add_argument("--scenario", default="normal", choices=["normal", "bin-full", "obstacle", "low-battery", "estop"], help="Test scenario")
    args = parser.parse_args()

    sim = RobotSimulator(broker_host=args.host, broker_port=args.port, device_id=args.id, scenario=args.scenario)
    sim.start()

if __name__ == "__main__":
    main()

