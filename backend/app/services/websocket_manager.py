import json
from typing import Dict, Set
from fastapi import WebSocket

class WebSocketConnectionManager:
    def __init__(self):
        # device_id -> set of active WebSockets
        self.active_device_connections: Dict[str, Set[WebSocket]] = {}
        # broadcast connections (fleet view)
        self.fleet_connections: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket, device_id: str):
        await websocket.accept()
        if device_id not in self.active_device_connections:
            self.active_device_connections[device_id] = set()
        self.active_device_connections[device_id].add(websocket)

    def disconnect(self, websocket: WebSocket, device_id: str):
        if device_id in self.active_device_connections:
            self.active_device_connections[device_id].discard(websocket)
            if not self.active_device_connections[device_id]:
                del self.active_device_connections[device_id]

    async def connect_fleet(self, websocket: WebSocket):
        await websocket.accept()
        self.fleet_connections.add(websocket)

    def disconnect_fleet(self, websocket: WebSocket):
        self.fleet_connections.discard(websocket)

    async def broadcast_to_device(self, device_id: str, message: dict):
        if device_id in self.active_device_connections:
            dead_sockets = set()
            payload = json.dumps(message)
            for ws in self.active_device_connections[device_id]:
                try:
                    await ws.send_text(payload)
                except Exception:
                    dead_sockets.add(ws)
            for dead in dead_sockets:
                self.active_device_connections[device_id].discard(dead)

        # Also broadcast to fleet overview
        if self.fleet_connections:
            dead_fleet = set()
            payload = json.dumps(message)
            for ws in self.fleet_connections:
                try:
                    await ws.send_text(payload)
                except Exception:
                    dead_fleet.add(ws)
            for dead in dead_fleet:
                self.fleet_connections.discard(dead)

ws_manager = WebSocketConnectionManager()

