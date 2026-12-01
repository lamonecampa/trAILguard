# TRAILGUARD Basecamp Live Integration

## Frontend configuration

Before loading `app.js`, define:

```html
<script>
window.TG_CONFIG = {
  wsUrl: "wss://YOUR-BASECAMP-HOST/ws",
  selectedDevice: "TG-024",
  rtc: {
    iceServers: [
      { urls: "stun:YOUR-STUN-SERVER:3478" },
      {
        urls: "turn:YOUR-TURN-SERVER:3478",
        username: "SHORT_LIVED_USERNAME",
        credential: "SHORT_LIVED_CREDENTIAL"
      }
    ]
  }
};
</script>
<script src="app.js"></script>
```

Use HTTPS + WSS in production. Browser microphone access requires a secure context. Do not commit TURN credentials or private keys to this repository. Issue short-lived credentials from the backend.

## WebSocket event contract

All messages are JSON. Every event should carry a timestamp and unique event/message ID. Gateway must authenticate each client and authorize its device/role.

### Wearable telemetry

```json
{
  "type": "telemetry",
  "device_id": "TG-024",
  "timestamp_device": "2026-12-01T08:30:00Z",
  "timestamp_received": "2026-12-01T08:30:04Z",
  "battery_pct": 82,
  "gps": { "lat": -7.925, "lng": 112.455, "accuracy_m": 5 },
  "vitals": { "heart_rate_bpm": 88, "body_temperature_c": 36.5 },
  "motion": { "state": "walking", "impact_detected": false }
}
```

Coordinates above are illustrative only. Do not use them as field locations.

### Chat, SOS and call signalling

- `chat.message`: two-way text message. Server persists it and broadcasts to the addressed conversation.
- `sos.trigger`: wearable emergency event. Server stores it durably and forwards it to basecamp.
- `sos.ack`: basecamp acknowledgement; not equivalent to rescue dispatch.
- `call.request`, `call.accept`, `call.reject`: voice-call invitation lifecycle.
- `call.offer`, `call.answer`, `call.ice`, `call.end`: WebRTC signalling messages relayed between the two peers.
- The actual voice stream is WebRTC peer-to-peer or TURN-relayed audio, not raw LoRa.

## Important transport constraint

LoRa is suitable for compact telemetry, SOS, acknowledgements, and short text messages. It is not a voice-call bearer. For two-way voice, the wearable needs an IP-capable path (cellular/Wi-Fi) or a nearby phone/gateway that bridges audio to the Internet. In a complete cellular-blank-spot scenario with only LoRa connectivity, the UI can request a call and queue a callback, but live voice cannot be established until an IP audio path exists.

## Operational requirements

1. Gateway validates schema, device identity, sequence number, timestamp, and replay protection.
2. Store-and-forward queue is durable; acknowledge only after durable acceptance.
3. Deduplicate by event_id/message_id.
4. Display device timestamp and gateway-received timestamp separately.
5. Mark map position as last-known when telemetry ages beyond configured thresholds.
6. Never display sample coordinates or simulated vitals as live field data.
7. WebRTC requires HTTPS/WSS, microphone permission, STUN and usually TURN for NAT traversal.
8. SOS acknowledgement, human verification, team dispatch, and incident closure are separate audited states.
