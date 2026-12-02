/* TRAILGUARD AI client. Configure apiBaseUrl only after deploying the Python AI service. */
(() => {
  const cfg = window.TG_AI_CONFIG || { apiBaseUrl: "" };
  const $ = id => document.getElementById(id);
  const set = (id, value) => { const el=$(id); if(el) el.textContent=value; };
  const badge = (id, text, tone="amber") => { const el=$(id); if(!el)return;el.textContent=text;el.className="pill "+tone; };
  let lastAssessment=null, pending=false;
  function showUnavailable(message="AI API belum dikonfigurasi. Tidak ada inferensi model.") {
    badge("aiEngineState", "API NOT CONNECTED", "amber");
    set("aiModelStatus", "NOT TRAINED / UNKNOWN");
    set("aiDecisionText", message);
    set("aiOperatorAction", "Konfigurasikan AI API dan muat model yang sudah dilatih sebelum menggunakan hasil AI.");
    const list=$("aiEvidenceList"); if(list) list.innerHTML="<li>Belum ada bukti inferensi.</li>";
  }
  function render(result) {
    if(!result || typeof result!=="object") return;
    lastAssessment=result;
    badge("aiEngineState", result.engine_state || "INFERENCE RECEIVED", result.status==="EMERGENCY"?"red":result.status==="WARNING"?"amber":"green");
    set("aiDevice", result.device_id || "--");
    set("aiModelStatus", result.model_status || "UNKNOWN");
    set("aiAnomalyScore", result.anomaly_score == null ? "--" : Number(result.anomaly_score).toFixed(3));
    set("aiClassification", result.classification || "--");
    set("aiDataQuality", result.data_quality?.overall || "UNKNOWN");
    set("aiPacketAge", result.packet_age_seconds == null ? "--" : result.packet_age_seconds+" s");
    const list=$("aiEvidenceList");
    if(list){list.replaceChildren();(result.evidence||[]).forEach(item=>{const li=document.createElement("li");li.textContent=(item.sensor||"Sensor")+": "+(item.finding||item.status||"Evidence");list.append(li);});if(!list.children.length){const li=document.createElement("li");li.textContent="Tidak ada evidence yang dikirim model.";list.append(li);}}
    set("aiDecisionText", result.explanation || "Model mengirim hasil tanpa penjelasan.");
    set("aiOperatorAction", result.recommendation || "Tinjau bukti dan verifikasi kondisi pendaki.");
    window.dispatchEvent(new CustomEvent("trailguard:ai-assessment",{detail:result}));
    if(window.TG_BRIDGE?.send) window.TG_BRIDGE.send({type:"ai.assessment",device_id:result.device_id,assessment:result,timestamp:new Date().toISOString()});
  }
  async function infer(telemetry) {
    if(pending || !cfg.apiBaseUrl) return;
    pending=true;
    try {
      const response=await fetch(cfg.apiBaseUrl.replace(/\/$/,"")+"/infer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(telemetry)});
      const body=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(body.detail || body.message || ("HTTP "+response.status));
      render(body);
    } catch(error) {
      badge("aiEngineState","AI API ERROR","red");
      set("aiDecisionText","Inferensi tidak tersedia: "+error.message);
      set("aiOperatorAction","Jangan gunakan status ini sebagai keputusan keselamatan. Periksa layanan AI.");
    } finally { pending=false; }
  }
  window.addEventListener("trailguard:bridge-inbound", event => {
    const message=event.detail||{};
    if(message.type==="telemetry") infer(message);
    if(message.type==="sos.trigger") render({device_id:message.device_id,status:"EMERGENCY",classification:"MANUAL_SOS",model_status:"BYPASSED · MANUAL SAFETY OVERRIDE",engine_state:"SAFETY RULE",anomaly_score:null,data_quality:{overall:"NOT ASSESSED"},evidence:[{sensor:"SOS button",finding:"Manual SOS activated"}],explanation:"SOS manual diterima. Jalur eskalasi tidak menunggu prediksi model.",recommendation:"Operator segera memverifikasi penerimaan SOS dan menjalankan SOP."});
    if(message.type==="safety.confirmation") {
      set("aiOperatorAction","Respons pendaki: "+(message.response==="safe"?"MENYATAKAN AMAN":"MEMBUTUHKAN BANTUAN"));
      if(message.response==="help") badge("aiEngineState","HIKER REQUESTED HELP","red");
    }
  });
  window.addEventListener("DOMContentLoaded",()=>{if(!cfg.apiBaseUrl)showUnavailable();});
  window.TG_AI_UI={render,refresh:()=>lastAssessment};
  if(!cfg.apiBaseUrl) showUnavailable();
})();