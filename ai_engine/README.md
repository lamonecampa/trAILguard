# TRAILGUARD AI Engine (MVP)

FastAPI inference service for Basecamp. This service does **not** include fabricated training data.

## Setup
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

On Windows PowerShell:
```powershell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Train using real labeled data
CSV columns required:
`accel_mag_g,gyro_mag_dps,activity_inactivity_s,heart_rate_bpm,heart_rate_delta,temperature_c,gps_speed_mps,gps_route_deviation_m,label,session_id`

```bash
python train.py --csv path/to/your_labeled_dataset.csv
```

Training refuses to run without session_id to reduce train/test leakage. Ensure labels come from controlled, documented annotation. A model artifact being created does not mean it is validated for rescue decisions.

## API
- `GET /health`: service and model status.
- `POST /infer`: telemetry JSON, returns classification, anomaly score, evidence, data quality and recommendation.
- `POST /train/reload`: reloads an existing model artifact.

## Connect the web clients
Set `window.TG_AI_CONFIG.apiBaseUrl` in each site's `config.js` to the deployed API base URL (e.g. `https://your-ai-host.example`). Configure CORS to the exact deployed site origins before production. Do not use wildcard CORS in production.

## Important limitations
- The current wearable demo emits simulated telemetry and does not provide all raw IMU axes or validated physiological signals.
- Until a real labeled dataset is trained and evaluated, `/infer` returns HTTP 503 and the UI must show AI unavailable, not a guessed status.
- Random Forest probabilities are explicitly uncalibrated. Do not display them as calibrated confidence.
- SOS manual must retain an independent escalation path.
