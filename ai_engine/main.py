from __future__ import annotations
from datetime import datetime, timezone
from pathlib import Path
import os
from typing import Any
import math
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parent
ARTIFACT = ROOT / "artifacts" / "trailguard_models.joblib"
FEATURES = ["accel_mag_g", "gyro_mag_dps", "activity_inactivity_s", "heart_rate_bpm",
            "heart_rate_delta", "temperature_c", "gps_speed_mps", "gps_route_deviation_m"]
app = FastAPI(title="TRAILGUARD AI Engine", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in os.getenv("TG_CORS_ORIGINS","http://localhost:8000,http://127.0.0.1:8000,https://lamonecampa.github.io").split(",") if x.strip()], allow_methods=["GET","POST"], allow_headers=["Content-Type"])
_models = None
def load_models():
    global _models
    if _models is None and ARTIFACT.exists():
        _models = joblib.load(ARTIFACT)
    return _models

def number(value: Any, default: float = 0.0) -> float:
    try:
        n=float(value)
        return n if math.isfinite(n) else default
    except (TypeError, ValueError):
        return default

def extract(payload: dict) -> tuple[dict, list, dict]:
    motion=payload.get("motion") or {}; vitals=payload.get("vitals") or {}
    location=payload.get("location") or payload.get("gps") or {}
    features={}
    axes=[motion.get("accel_x_g"),motion.get("accel_y_g"),motion.get("accel_z_g")]
    if all(v is not None for v in axes):
        features["accel_mag_g"]=float(np.linalg.norm([number(v) for v in axes]))
    else:
        features["accel_mag_g"]=number(motion.get("accel_magnitude_g"),0.0)
    gyro=[motion.get("gyro_x_dps"),motion.get("gyro_y_dps"),motion.get("gyro_z_dps")]
    features["gyro_mag_dps"]=float(np.linalg.norm([number(v) for v in gyro])) if all(v is not None for v in gyro) else number(motion.get("gyro_magnitude_dps"),0.0)
    features["activity_inactivity_s"]=number(motion.get("inactivity_seconds"),0.0)
    features["heart_rate_bpm"]=number(vitals.get("heart_rate_bpm"),0.0)
    features["heart_rate_delta"]=number(vitals.get("heart_rate_delta_bpm"),0.0)
    features["temperature_c"]=number(vitals.get("body_temperature_c"),0.0)
    features["gps_speed_mps"]=number(location.get("speed_mps"),0.0)
    features["gps_route_deviation_m"]=number(location.get("route_deviation_m"),0.0)
    quality={
      "imu":"VALID" if motion.get("accel_magnitude_g") is not None or all(v is not None for v in axes) else "MISSING",
      "heart_rate":"VALID" if vitals.get("heart_rate_bpm") is not None else "MISSING",
      "temperature":"VALID" if vitals.get("body_temperature_c") is not None else "MISSING",
      "gps":"VALID" if location.get("lat",location.get("latitude")) is not None and location.get("lon",location.get("longitude")) is not None else "MISSING"
    }
    valid_count=sum(v=="VALID" for v in quality.values())
    quality["overall"]="PARTIAL" if valid_count<4 else "VALID"
    evidence=[]
    for sensor,key in [("IMU","accel_mag_g"),("Gyroscope","gyro_mag_dps"),("Activity","activity_inactivity_s"),("Heart rate","heart_rate_bpm"),("Temperature","temperature_c"),("GPS speed","gps_speed_mps")]:
        evidence.append({"sensor":sensor,"finding":f"{key}={features[key]:.3f}" if features[key] else f"{key}=unavailable or zero","valid":True if features[key] else False})
    return features,evidence,quality

@app.get("/health")
def health():
    models=load_models()
    return {"service":"TRAILGUARD AI Engine","service_status":"RUNNING","model_status":"TRAINED" if models else "NOT_TRAINED","model_artifact":ARTIFACT.exists(),"features":FEATURES}

@app.post("/infer")
def infer(payload: dict):
    models=load_models()
    if not models:
        raise HTTPException(status_code=503, detail="Model belum dilatih. Siapkan dataset berlabel dan jalankan train.py.")
    features,evidence,quality=extract(payload)
    raw_vector=np.array([[features[k] for k in FEATURES]],dtype=float)
    vector=models["preprocessor"].transform(raw_vector)
    iso=models["isolation_forest"]
    rf=models["random_forest"]
    raw=float(iso.decision_function(vector)[0])
    anomaly_score=float(np.clip((models["iso_offset"]-raw)/(abs(models["iso_offset"])+1.0),0,1))
    prediction=str(rf.predict(vector)[0])
    probabilities=rf.predict_proba(vector)[0]
    class_probability=float(np.max(probabilities))
    status="NORMAL"
    if prediction in {"SUDDEN_IMPACT","PROLONGED_INACTIVITY","PHYSIOLOGICAL_ANOMALY"} or anomaly_score>=models.get("warning_threshold",0.8):
        status="WARNING"
    if payload.get("manual_sos"):
        status="EMERGENCY"
        prediction="MANUAL_SOS"
    packet_time=payload.get("timestamp_device") or payload.get("timestamp")
    age=None
    if packet_time:
        try:
            dt=datetime.fromisoformat(str(packet_time).replace("Z","+00:00"))
            if dt.tzinfo is None: dt=dt.replace(tzinfo=timezone.utc)
            age=max(0,int((datetime.now(timezone.utc)-dt.astimezone(timezone.utc)).total_seconds()))
        except ValueError: pass
    explanation=f"Random Forest mengklasifikasikan {prediction}; Isolation Forest anomaly score {anomaly_score:.3f}. Data quality {quality['overall']}."
    recommendation="Lanjutkan monitoring." if status=="NORMAL" else "Minta konfirmasi pendaki dan verifikasi bukti oleh operator. Jangan menyimpulkan cedera dari model saja."
    return {"device_id":payload.get("device_id","UNKNOWN"),"event_id":payload.get("packet_id"),"timestamp":datetime.now(timezone.utc).isoformat(),"status":status,"classification":prediction,"anomaly_score":round(anomaly_score,4),"class_probability_uncalibrated":round(class_probability,4),"model_status":"TRAINED · CALIBRATION NOT VERIFIED","engine_state":"MODEL INFERENCE","data_quality":quality,"packet_age_seconds":age,"evidence":evidence,"explanation":explanation,"recommendation":recommendation}

@app.post("/train/reload")
def reload_models():
    global _models
    _models=None
    if not ARTIFACT.exists():
        raise HTTPException(status_code=404,detail="Artifact model belum tersedia.")
    load_models()
    return {"model_status":"TRAINED","message":"Model artifact berhasil dimuat."}
