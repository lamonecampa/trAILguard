/* TRAILGUARD AI client. Configure apiBaseUrl only after deploying the Python AI service. */
(() => {
  const cfg = window.TG_AI_CONFIG || { apiBaseUrl: "" };
  const $ = id => document.getElementById(id);
  const set = (id, value) => { const el=$(id); if(el) el.textContent=value; };
  const badge = (id, text, tone="amber") => { const el=$(id); if(!el)return;el.textContent=text;el.className="pill "+tone; };
  let lastAssessment=null, pending=false;
  function showUnavailable(message="Simulation API siap. Pilih skenario pada menu 5-Act Demo untuk menjalankan simulasi.") {
    badge("aiEngineState", "SIMULATION READY", "amber");
    set("aiModelStatus", "SIMULATED · NOT TRAINED");
    set("aiDecisionText", message);
    set("aiOperatorAction", "Konfigurasikan AI API dan muat model yang sudah dilatih sebelum menggunakan hasil AI.");
    const list=$("aiEvidenceList"); if(list) list.innerHTML="<li>Belum ada bukti inferensi.</li>";
  }
  function render(result) {
    if(!result || typeof result!=="object") return;
    lastAssessment=result;
    // Keep safety assessment, transport freshness, and device health independent.
    const safetyState=({NORMAL:"NORMAL",WARNING:"WARNING",EMERGENCY:"EMERGENCY",DATA_FAULT:"UNKNOWN",UNKNOWN:"UNKNOWN"})[result.status]||"UNKNOWN";
    const communicationState=result.classification==="NETWORK_UNAVAILABLE"||result.communication_status==="OFFLINE"?"OFFLINE":Number(result.packet_age_seconds)>60?"DELAYED":result.communication_status==="DELAYED"?"DELAYED":result.packet_age_seconds!=null||result.communication_status==="LIVE"?"LIVE":"UNKNOWN";
    const quality=result.data_quality?.overall;
    const healthState=result.status==="DATA_FAULT"||quality==="ERROR"?"ERROR":quality==="DEGRADED"||quality==="MISSING"?"DEGRADED":quality==="VALID"?"HEALTHY":"UNKNOWN";
    if(result.device_id&&window.TG_AI_ROSTER_OVERRIDES){window.TG_AI_ROSTER_OVERRIDES[result.device_id]={safety:safetyState,communication:communicationState,health:healthState,detail:result.classification||result.status};window.TG_RENDER_AI_ROSTER?.();}

    const overviewPill=$("overviewAiPill"); if(overviewPill){overviewPill.textContent=result.engine_state||"INFERENCE RECEIVED";overviewPill.className="pill "+(result.status==="EMERGENCY"?"red":result.status==="WARNING"?"amber":"green");}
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
    // Populate the AI Intelligence assessment and evidence timeline from this exact result.
    const tone=result.status==="EMERGENCY"?"red":result.status==="WARNING"?"amber":result.status==="NORMAL"?"green":"amber";
    const label=result.status==="EMERGENCY"?"HIGH":result.status==="WARNING"?"ELEVATED":result.status==="NORMAL"?"NORMAL":result.status==="DATA_FAULT"?"DATA FAULT":"UNKNOWN";
    set("aiRiskLevel",label);
    set("aiRiskDescription",(result.classification||"Assessment")+" · "+(result.simulation?"SIMULATED OUTPUT":result.engine_state||"INFERENCE"));
    set("aiRiskIcon",result.status==="EMERGENCY"?"!":result.status==="WARNING"?"!":"·");
    const riskBar=$("aiRiskBar"); if(riskBar){riskBar.style.width=result.anomaly_score==null?"0%":Math.max(0,Math.min(100,Number(result.anomaly_score)*100))+"%";riskBar.style.background=result.status==="EMERGENCY"?"#ef6475":result.status==="WARNING"?"#e9b85e":"#58c9a5";}
    set("aiRiskNote",result.anomaly_score==null?"Skor anomali tidak tersedia untuk skenario ini.": "Skor anomali ilustratif: "+Number(result.anomaly_score).toFixed(3)+" · bukan probabilitas kecelakaan.");
    badge("aiEventStatus",result.engine_state||"RESULT RECEIVED",tone);
    set("aiTimelineDevice",result.device_id||"--");
    const liveEvidence=$("aiLiveEvidence"); if(liveEvidence){liveEvidence.replaceChildren();(result.evidence||[]).forEach(item=>{const row=document.createElement("div");row.className="evidence";const name=document.createElement("span");name.textContent=item.sensor||"Sensor";const value=document.createElement("b");value.textContent=item.finding||item.status||"Evidence";value.className=item.valid===false?"ambertxt":"greentxt";row.append(name,value);liveEvidence.append(row);});if(!liveEvidence.children.length)liveEvidence.textContent="Tidak ada evidence pada hasil ini.";}
    set("aiLiveRecommendation",result.recommendation||"Verifikasi oleh operator diperlukan.");
    set("aiDecisionTransparency",result.explanation||"Hasil harus diverifikasi operator. Data simulasi bukan diagnosis atau konfirmasi kecelakaan.");
    const timeline=$("aiLiveTimeline"); if(timeline){timeline.replaceChildren();const entries=(result.evidence||[]).map((item,index)=>({title:item.sensor||"Sensor",detail:item.finding||item.status||"Evidence",valid:item.valid!==false}));entries.push({title:"Assessment generated",detail:(result.classification||result.status||"UNKNOWN")+" · "+(result.simulation?"Simulation API":"AI inference"),valid:true});entries.forEach((entry,index)=>{const node=document.createElement("div");const dot=document.createElement("i");dot.className=entry.valid?(index===entries.length-1?"blue":"green"):"amber";const title=document.createElement("b");title.textContent=entry.title;const detail=document.createElement("small");detail.textContent=entry.detail;node.append(dot,title,detail);timeline.append(node);});}

    set("overviewAiDevice", "DEVICE "+(result.device_id||"--"));
    set("overviewAiStatus", result.status||"UNKNOWN");
    set("overviewAiSummary", result.explanation||"AI inference received.");
    set("overviewAiModel", result.model_status||"MODEL STATUS UNKNOWN");
    set("overviewAiRecommendation", result.recommendation||"Operator verification required.");
    const overviewEvidence=$("overviewAiEvidence"); if(overviewEvidence){overviewEvidence.replaceChildren();(result.evidence||[]).slice(0,5).forEach(item=>{const row=document.createElement("div");row.className="ai-evidence-row";const label=document.createElement("span");label.textContent=item.sensor||"Sensor";const value=document.createElement("b");value.textContent=item.finding||item.status||"Evidence";row.append(label,value);overviewEvidence.append(row);});}
    const overviewQuality=$("overviewAiQuality"); if(overviewQuality){overviewQuality.replaceChildren();Object.entries(result.data_quality||{}).forEach(([key,value])=>{const row=document.createElement("div");row.className="ai-quality-row";const label=document.createElement("span");label.textContent=key;const val=document.createElement("b");val.className="status "+(value==="VALID"?"ok":value==="MISSING"?"alertstatus":"delay");val.textContent=String(value);row.append(label,val);overviewQuality.append(row);});}
    set("hikerAiDevice",result.device_id||"--");
    set("hikerAiBaseline",result.model_status||"NOT AVAILABLE");
    set("hikerAiScore",result.anomaly_score==null?"--":Number(result.anomaly_score).toFixed(3));
    set("hikerAiClass",result.classification||"--");
    set("hikerAiQuality",result.data_quality?.overall||"UNKNOWN");
    set("hikerAiAge",result.packet_age_seconds==null?"--":result.packet_age_seconds+" s");
    set("hikerAiExplanation",result.explanation||"No explanation supplied.");
    window.dispatchEvent(new CustomEvent("trailguard:ai-assessment",{detail:result}));
    if(window.TG_BRIDGE?.send) window.TG_BRIDGE.send({type:"ai.assessment",device_id:result.device_id,assessment:result,timestamp:new Date().toISOString()});
  }
  async function infer(telemetry) {
    if(pending) return;
    if(!cfg.apiBaseUrl && window.TG_SIM_API){try{const result=await window.TG_SIM_API.infer({...telemetry,scenario:telemetry.scenario||"normal"});render(result);return;}catch(error){set("aiDecisionText","Simulation error: "+error.message);return;}}
    if(!cfg.apiBaseUrl) return;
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