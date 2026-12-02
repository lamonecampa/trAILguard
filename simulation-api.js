/* TRAILGUARD Simulation API for static hosting (GitHub Pages).
 * This is an in-browser deterministic simulator, not a remote HTTP backend or trained model.
 * Contract intentionally matches the real FastAPI /infer response shape.
 */
(() => {
  const scenarios = {
    normal: {
      status:"NORMAL", classification:"NORMAL_ACTIVITY", anomaly_score:0.08,
      evidence:[{sensor:"IMU",finding:"Pola akselerasi stabil selama jendela pengamatan",valid:true},{sensor:"Activity",finding:"Aktivitas berjalan terdeteksi",valid:true},{sensor:"Heart rate",finding:"Detak jantung tersedia dan relatif stabil",valid:true},{sensor:"GPS",finding:"Fix lokasi tersedia",valid:true}],
      data_quality:{imu:"VALID",heart_rate:"VALID",temperature:"VALID",gps:"VALID",overall:"VALID"},
      explanation:"Data simulasi menunjukkan pola aktivitas yang konsisten dengan baseline contoh. Tidak ada indikasi yang memerlukan eskalasi.",
      recommendation:"Lanjutkan pemantauan rutin."
    },
    impact: {
      status:"WARNING", classification:"SUDDEN_IMPACT", anomaly_score:0.91,
      evidence:[{sensor:"IMU",finding:"Puncak akselerasi mendadak terdeteksi pada jendela simulasi",valid:true},{sensor:"Gyroscope",finding:"Perubahan rotasi mendadak",valid:true},{sensor:"Activity",finding:"Aktivitas menurun setelah indikasi benturan",valid:true}],
      data_quality:{imu:"VALID",heart_rate:"VALID",temperature:"VALID",gps:"VALID",overall:"VALID"},
      explanation:"Skenario simulasi menghasilkan indikasi benturan dari perubahan IMU dan rotasi. Ini bukan bukti cedera atau kecelakaan.",
      recommendation:"Minta konfirmasi pendaki dan verifikasi bukti oleh operator."
    },
    inactivity: {
      status:"WARNING", classification:"PROLONGED_INACTIVITY", anomaly_score:0.84,
      evidence:[{sensor:"Activity",finding:"Tidak ada gerakan signifikan selama 180 detik simulasi",valid:true},{sensor:"IMU",finding:"Variasi akselerasi rendah",valid:true},{sensor:"GPS",finding:"Perpindahan lokasi sangat kecil",valid:true}],
      data_quality:{imu:"VALID",heart_rate:"VALID",temperature:"VALID",gps:"VALID",overall:"VALID"},
      explanation:"Sistem simulasi mendeteksi periode aktivitas rendah. Kondisi ini juga dapat terjadi saat pendaki beristirahat.",
      recommendation:"Kirim Safety Check dan minta konfirmasi pendaki."
    },
    physiological: {
      status:"WARNING", classification:"PHYSIOLOGICAL_ANOMALY", anomaly_score:0.78,
      evidence:[{sensor:"Heart rate",finding:"Perubahan relatif terhadap baseline simulasi",valid:true},{sensor:"Temperature",finding:"Tren suhu berubah pada data contoh",valid:true}],
      data_quality:{imu:"VALID",heart_rate:"VALID",temperature:"VALID",gps:"VALID",overall:"VALID"},
      explanation:"Anomali fisiologis simulasi terdeteksi relatif terhadap baseline contoh. Ini bukan diagnosis medis.",
      recommendation:"Minta konfirmasi kondisi dan lakukan pemeriksaan operator."
    },
    sensor_fault: {
      status:"DATA_FAULT", classification:"SENSOR_FAULT", anomaly_score:null,
      evidence:[{sensor:"Heart rate",finding:"Data tidak tersedia",valid:false},{sensor:"IMU",finding:"Paket sensor tidak lengkap",valid:false}],
      data_quality:{imu:"MISSING",heart_rate:"MISSING",temperature:"VALID",gps:"VALID",overall:"DEGRADED"},
      explanation:"Data sensor tidak cukup andal untuk menyimpulkan kondisi pendaki. Tidak ada keputusan keselamatan yang dibuat dari sensor yang gagal.",
      recommendation:"Periksa perangkat dan pulihkan akuisisi data."
    },
    network_offline: {
      status:"UNKNOWN", classification:"NETWORK_UNAVAILABLE", anomaly_score:null,
      evidence:[{sensor:"Network",finding:"Gateway tidak menerima paket baru",valid:false},{sensor:"GPS",finding:"Hanya lokasi terakhir yang tersedia",valid:false}],
      data_quality:{imu:"UNKNOWN",heart_rate:"UNKNOWN",temperature:"UNKNOWN",gps:"STALE",overall:"UNKNOWN"},
      explanation:"Jaringan simulasi offline. Hilangnya koneksi tidak membuktikan pendaki mengalami kecelakaan.",
      recommendation:"Tampilkan lokasi terakhir, waktu paket terakhir, dan periksa jalur relay."
    },
    manual_sos: {
      status:"EMERGENCY", classification:"MANUAL_SOS", anomaly_score:null,
      evidence:[{sensor:"SOS button",finding:"Tombol SOS ditekan oleh pengguna",valid:true}],
      data_quality:{imu:"NOT_REQUIRED",heart_rate:"NOT_REQUIRED",temperature:"NOT_REQUIRED",gps:"LAST_KNOWN",overall:"MANUAL_TRIGGER"},
      explanation:"SOS manual diterima. Jalur eskalasi berjalan tanpa menunggu analisis model.",
      recommendation:"Operator segera mengonfirmasi penerimaan SOS dan menjalankan SOP."
    }
  };
  let last=null;
  async function infer(payload={}) {
    const key=payload.scenario || "normal";
    const scenario=scenarios[key];
    if(!scenario) throw new Error("Unknown simulation scenario: "+key);
    last={...JSON.parse(JSON.stringify(scenario)),device_id:payload.device_id||"TG-024",event_id:"SIM-"+key.toUpperCase()+"-"+Date.now(),timestamp:new Date().toISOString(),packet_age_seconds:key==="network_offline"?185:2,model_status:"SIMULATED · NOT A TRAINED MODEL",engine_state:"SIMULATION API",simulation:true,scenario:key};
    window.dispatchEvent(new CustomEvent("trailguard:simulation-result",{detail:last}));
    return last;
  }
  function list(){return Object.keys(scenarios).map(key=>({id:key,label:key.replaceAll("_"," ").toUpperCase()}));}
  window.TG_SIM_API={infer,list,last:()=>last,mode:"SIMULATION"};
  document.addEventListener("DOMContentLoaded",()=>{
    const run=document.getElementById("tgRunSim"),select=document.getElementById("tgSimScenario"),status=document.getElementById("tgSimApiStatus");
    run?.addEventListener("click",async()=>{
      run.disabled=true;run.textContent="Processing...";
      try {
        const result=await infer({scenario:select?.value||"normal",device_id:"TG-024"});
        window.TG_AI_UI?.render(result);
        window.TG_BRIDGE?.send?.({type:"ai.assessment",device_id:result.device_id,assessment:result,timestamp:result.timestamp});
        if(status)status.textContent="SIMULATION COMPLETE · "+result.status+" · "+result.classification;
      } catch(error) {if(status)status.textContent="SIMULATION ERROR · "+error.message;}
      finally {run.disabled=false;run.textContent="▶ Run AI Simulation";}
    });
  });
})();