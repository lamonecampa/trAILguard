from pathlib import Path
import argparse
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report
from sklearn.model_selection import GroupShuffleSplit

FEATURES=["accel_mag_g","gyro_mag_dps","activity_inactivity_s","heart_rate_bpm","heart_rate_delta","temperature_c","gps_speed_mps","gps_route_deviation_m"]
LABEL="label"
def main():
    parser=argparse.ArgumentParser(description="Train TRAILGUARD AI from a real, labeled CSV dataset.")
    parser.add_argument("--csv",required=True,help="CSV with feature columns, label, and optional session_id")
    args=parser.parse_args()
    df=pd.read_csv(args.csv)
    required=FEATURES+[LABEL]
    missing=[c for c in required if c not in df.columns]
    if missing: raise SystemExit("Missing columns: "+", ".join(missing))
    df=df.dropna(subset=[LABEL])
    if df[LABEL].nunique()<2: raise SystemExit("At least two distinct labels are required.")
    X=df[FEATURES].replace([np.inf,-np.inf],np.nan)
    y=df[LABEL].astype(str)
    if "session_id" in df.columns:
        groups=df["session_id"].astype(str)
        split=GroupShuffleSplit(n_splits=1,test_size=.25,random_state=42)
        train_idx,test_idx=next(split.split(X,y,groups))
    else:
        raise SystemExit("session_id wajib tersedia agar pemisahan data berbasis sesi dan mengurangi leakage.")
    X_train,X_test=X.iloc[train_idx],X.iloc[test_idx]
    y_train,y_test=y.iloc[train_idx],y.iloc[test_idx]
    if y_train.nunique()<2: raise SystemExit("Training split hanya memiliki satu kelas. Tambahkan sesi berlabel.")
    prep=make_pipeline(SimpleImputer(strategy="median"),StandardScaler())
    Xtr=prep.fit_transform(X_train)
    Xte=prep.transform(X_test)
    iso=IsolationForest(n_estimators=200,contamination="auto",random_state=42)
    iso.fit(Xtr)
    rf=RandomForestClassifier(n_estimators=300,class_weight="balanced",random_state=42,min_samples_leaf=2)
    rf.fit(Xtr,y_train)
    pred=rf.predict(Xte)
    print(classification_report(y_test,pred,zero_division=0))
    out=Path(__file__).resolve().parent/"artifacts"
    out.mkdir(exist_ok=True)
    joblib.dump({"preprocessor":prep,"isolation_forest":iso,"random_forest":rf,"iso_offset":float(np.median(iso.decision_function(Xtr))),"warning_threshold":0.8,"features":FEATURES},out/"trailguard_models.joblib")
    print("Saved model artifact. Review test metrics before operational use; probability is not calibrated.")
if __name__=="__main__": main()
