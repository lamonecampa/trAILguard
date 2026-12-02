const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)};
const clock=()=>new Date().toLocaleTimeString("id-ID",{hour12:false,timeZone:"Asia/Jakarta"})+" WIB";
setInterval(()=>$("#clock").textContent=clock(),1000);$("#clock").textContent=clock();
const hikers=[
["TG-024","Potential emergency","Impact + inactivity","Last known · illustrative","82%","14:36:18","alertstatus"],
["TG-017","Reporting","Walking","Trail sector A","91%","14:35:52","ok"],
["TG-021","Reporting","Walking","Trail sector B","76%","14:35:44","ok"],
["TG-008","Delayed","Unknown","Last known · stale","18%","14:22:04","delay"],
["TG-013","Reporting","Resting","Basecamp route","64%","14:35:20","ok"],
["TG-019","Offline","No recent telemetry","Unavailable","—","13:58:02","delay"],

["TG-031","Reporting","Walking","Trail sector C","88%","14:36:02","ok"],
["TG-032","Reporting","Resting","Trail sector D","76%","14:35:58","ok"],
["TG-033","Delayed","Unknown","Last known · stale","42%","14:29:12","delay"],
["TG-034","Reporting","Climbing","Upper trail","69%","14:36:05","ok"],
["TG-035","Reporting","Walking","Ridge sector","93%","14:36:08","ok"],
["TG-036","Reporting","Walking","Descent sector","81%","14:36:11","ok"]
];
function renderHikers(q=""){ $("#hikerRows").innerHTML=hikers.filter(x=>x[0].toLowerCase().includes(q.toLowerCase())).map(x=>`<tr><td><b>${x[0]}</b></td><td><span class="status ${x[6]}">${x[1]}</span></td><td>${x[2]}</td><td>${x[3]}</td><td>${x[4]}</td><td>${x[5]}</td></tr>`).join("");}renderHikers();
window.TG_HIKERS=hikers;
window.TG_AI_ROSTER_OVERRIDES=window.TG_AI_ROSTER_OVERRIDES||{};
let aiRosterFilter="ALL";
const rosterBase=h=>({
 safety:h[6]==="alertstatus"?"WARNING":h[6]==="delay"?"UNKNOWN":"NORMAL",
 communication:h[6]==="delay"?(h[1]==="Offline"?"OFFLINE":"DELAYED"):"LIVE",
 health:h[1]==="Offline"?"UNKNOWN":parseInt(h[4],10)<=20?"DEGRADED":"HEALTHY"
});
function renderAiHikerRoster(){
 const rows=$("#aiHikerRosterRows");if(!rows)return;
 const records=hikers.map(h=>{
  const base=rosterBase(h),override=window.TG_AI_ROSTER_OVERRIDES[h[0]]||{};
  return {id:h[0],safety:override.safety||base.safety,communication:override.communication||base.communication,health:override.health||base.health,activity:h[2],battery:h[4],updated:h[5]};
 });
 const dimensions=[
  {field:"safety",ids:{NORMAL:"rosterSafetyNormal",WARNING:"rosterSafetyWarning",EMERGENCY:"rosterSafetyEmergency"},values:["NORMAL","WARNING","EMERGENCY"]},
  {field:"communication",ids:{LIVE:"rosterCommLive",DELAYED:"rosterCommDelayed",OFFLINE:"rosterCommOffline"},values:["LIVE","DELAYED","OFFLINE"]},
  {field:"health",ids:{HEALTHY:"rosterDeviceHealthy",DEGRADED:"rosterDeviceDegraded",ERROR:"rosterDeviceError"},values:["HEALTHY","DEGRADED","ERROR"]}
 ];
 dimensions.forEach(d=>d.values.forEach(value=>{const el=document.getElementById(d.ids[value]);if(el)el.textContent=records.filter(r=>r[d.field]===value).length;}));
 const visible=records.filter(r=>aiRosterFilter==="ALL"||r.safety===aiRosterFilter||r.communication===aiRosterFilter||r.health===aiRosterFilter);
 const cls={NORMAL:"ok",HEALTHY:"ok",LIVE:"ok",WARNING:"alertstatus",DEGRADED:"delay",DELAYED:"delay",EMERGENCY:"error",OFFLINE:"error",ERROR:"error",UNKNOWN:"delay"};
 rows.innerHTML=visible.map(r=>'<tr><td><b>'+r.id+'</b></td><td><span class="status '+(cls[r.safety]||"delay")+'">'+r.safety+'</span></td><td><span class="status '+(cls[r.communication]||"delay")+'">'+r.communication+'</span></td><td><span class="status '+(cls[r.health]||"delay")+'">'+r.health+'</span></td><td>'+r.activity+'</td><td>'+r.battery+'</td><td>'+r.updated+'</td></tr>').join("")||'<tr><td colspan="7">Tidak ada pendaki pada kategori ini.</td></tr>';
}
document.querySelectorAll("[data-roster-filter]").forEach(btn=>btn.addEventListener("click",()=>{aiRosterFilter=btn.dataset.rosterFilter;document.querySelectorAll("[data-roster-filter]").forEach(b=>b.classList.toggle("active",b===btn));renderAiHikerRoster();}));
window.TG_RENDER_AI_ROSTER=renderAiHikerRoster;
renderAiHikerRoster();
$("#search").addEventListener("input",e=>renderHikers(e.target.value));
const events=[
["14:36:18","EVT-024-05","LoRa Gateway","Emergency packet received via relay path","RECEIVED"],
["14:36:00","EVT-024-04","AI Engine","Potential emergency classification generated","HIGH PRIORITY"],
["14:35:25","EVT-024-03","Wearable TG-024","Prolonged inactivity candidate detected","DETECTED"],
["14:35:20","EVT-024-02","Wearable TG-024","Acceleration anomaly candidate","DETECTED"],
["14:22:04","NET-R07-01","Relay R-07","Intermittent link; forwarding delayed","BUFFERED"],
["13:58:42","CHK-021-11","Wearable TG-021","Routine check-in received","NORMAL"]
];
function renderEvents(){ $("#eventRows").innerHTML=events.map(e=>`<tr><td>${e[0]}</td><td><b>${e[1]}</b></td><td>${e[2]}</td><td>${e[3]}</td><td><span class="status ${e[4]==="HIGH PRIORITY"?"alertstatus":e[4]==="BUFFERED"?"delay":"ok"}">${e[4]}</span></td></tr>`).join("");}renderEvents();
function go(v){$$(".page").forEach(p=>p.classList.toggle("active",p.id===v));$$(".nav").forEach(n=>n.classList.toggle("active",n.dataset.view===v));$("#viewTitle").textContent=({overview:"Overview",hikers:"Hiker Monitoring",intelligence:"AI Intelligence",network:"LoRa Network",rescue:"Rescue Operations",events:"Event Timeline"})[v]||v;window.scrollTo({top:0,behavior:"smooth"});}
$$(".nav").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#verifyCheck").addEventListener("change",e=>{$("#verify").disabled=!e.target.checked;$("#dispatch").disabled=!(e.target.checked&&$("#team").value)});
$("#team").addEventListener("change",e=>$("#dispatch").disabled=!(e.target.value&&$("#verifyCheck").checked));
$("#verify").addEventListener("click",()=>{$("#rescueStatus").textContent="VERIFIED BY OPERATOR";$("#statusPill").textContent="VERIFIED";toast("Demo incident verified. Assign a response team.");});
$("#dispatch").addEventListener("click",()=>{if(!$("#team").value)return;$("#dispatchMsg").textContent="Demo assignment created for "+$("#team").value+". No real dispatch or external notification was sent.";$("#rescueStatus").textContent="TEAM ASSIGNED";toast("Demo rescue assignment created.");});
$("#falseAlarm").addEventListener("click",()=>{$("#rescueStatus").textContent="FALSE ALARM · DEMO";$("#dispatchMsg").textContent="Incident marked as false alarm in this local demonstration.";toast("Event marked as false alarm (demo).");});
$("#trigger").addEventListener("click",()=>{$("#alert").style.display="flex";$("#alertCount").textContent="01";toast("Simulated emergency event generated for TG-024.");});
$("#reset").addEventListener("click",()=>{$("#alert").style.display="none";$("#alertCount").textContent="00";$("#alertMarker").style.display="none";$("#rescueStatus").textContent="NO ACTIVE INCIDENT";$("#statusPill").textContent="NO ACTIVE ALERT";toast("Demo scenario reset.");});
$("#export").addEventListener("click",()=>{const csv=[["time","event_id","source","description","status"],...events].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="trailguard-demo-events.csv";a.click();URL.revokeObjectURL(a.href);});

/* Leaflet map. All demo coordinates and route geometries below are illustrative, not surveyed. */
let rescueMap,mapLayers={},mapMarkers={};
function tgIcon(kind,label){return L.divIcon({className:"tg-div-icon",html:'<div class="tg-pin '+kind+'">'+label+'</div>',iconSize:[30,30],iconAnchor:[15,15]});}
function tgPopup(title,desc,meta){return '<div class="map-popup"><strong>'+title+'</strong><br>'+desc+'<br><small>'+meta+'</small></div>';}
let selectedHikerId=null;
function selectHikerTarget(id,focusMap=true){
 const label=document.querySelector('[data-hiker-target="'+id+'"]');
 if(!label)return;
 selectedHikerId=id;
 const cfg=window.TG_CONFIG||(window.TG_CONFIG={});
 cfg.selectedDevice=id;
 document.querySelectorAll(".hiker-call-btn").forEach(b=>b.classList.toggle("active",b===label));
 const selected=document.getElementById("selectedCallHiker");
 if(selected)selected.textContent=id+" · "+label.textContent.trim().split("·").slice(1).join("·").replace(/ALERT|DELAYED/g,"").trim();
 const input=document.getElementById("chatInput");
 if(input)input.placeholder="Pesan khusus untuk "+id+"…";
 const context=document.querySelector(".chat-context");
 if(context){const old=context.querySelector(".chat-target");if(old)old.remove();const target=document.createElement("small");target.className="chat-target";target.textContent="Target pesan & panggilan: "+id;context.append(target);}
 if(focusMap&&rescueMap&&mapMarkers[id]){rescueMap.setView(mapMarkers[id].getLatLng(),15,{animate:true});mapMarkers[id].openPopup();}
 const chat=document.querySelector(".live-chat-panel");
 if(chat){chat.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>input?.focus({preventScroll:true}),350);}
 const callStatus=document.getElementById("callStatus");
 if(callStatus)callStatus.textContent="Target panggilan: "+id+" · tekan Panggil pendaki untuk menghubungi";
}
function initTerrainMap(){
 const el=document.getElementById("terrainMap");if(!el||!window.L||rescueMap)return;
 rescueMap=L.map("terrainMap",{zoomControl:true,scrollWheelZoom:true}).setView([-7.925,112.455],13);
 mapLayers.topo=L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Tiles © OpenTopoMap'});
 mapLayers.street=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
 mapLayers.satellite=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:'Tiles © Esri'});
 mapLayers.topo.addTo(rescueMap);
 const route=[[-7.947,112.425],[-7.941,112.438],[-7.933,112.444],[-7.929,112.452],[-7.921,112.457],[-7.913,112.469],[-7.905,112.477]];
 L.polyline(route,{color:"#52d9b2",weight:4,opacity:.9,dashArray:"7 7"}).addTo(rescueMap).bindPopup(tgPopup("Illustrative hiking route","Sample route geometry for the interface demo.","NOT SURVEYED"));
 L.polyline(route.slice(0,5),{color:"#ff6472",weight:5,opacity:.9}).addTo(rescueMap);
 const mapHikers=[
  {id:"TG-017",pos:[-7.932,112.444],label:"H",kind:"",desc:"Hiker · LIVE · Walking",time:"14:35:52 demo"},
  {id:"TG-008",pos:[-7.918,112.448],label:"H",kind:"delayed",desc:"Hiker · DELAYED · Resting · last known position",time:"14:22:04 demo"},
  {id:"TG-024",pos:[-7.925,112.455],label:"!",kind:"alert",desc:"Potential emergency · impact + inactivity",time:"14:36:18 demo"},
  {id:"TG-031",pos:[-7.941,112.438],label:"H",kind:"",desc:"Hiker · LIVE · Walking",time:"14:36:02 demo"},
  {id:"TG-032",pos:[-7.936,112.442],label:"H",kind:"",desc:"Hiker · LIVE · Resting",time:"14:35:58 demo"},
  {id:"TG-033",pos:[-7.929,112.452],label:"H",kind:"delayed",desc:"Hiker · DELAYED · Unknown · last known position",time:"14:29:12 demo"},
  {id:"TG-034",pos:[-7.921,112.457],label:"H",kind:"",desc:"Hiker · LIVE · Climbing",time:"14:36:05 demo"},
  {id:"TG-035",pos:[-7.913,112.469],label:"H",kind:"",desc:"Hiker · LIVE · Walking",time:"14:36:08 demo"},
  {id:"TG-036",pos:[-7.905,112.477],label:"H",kind:"",desc:"Hiker · LIVE · Walking",time:"14:36:11 demo"}
 ];
 mapHikers.forEach(h=>{mapMarkers[h.id]=L.marker(h.pos,{icon:tgIcon(h.kind,h.label)}).addTo(rescueMap).bindPopup(tgPopup(h.id,h.desc,h.time+" · illustrative position"));});
 document.querySelectorAll("[data-hiker-target]").forEach(btn=>btn.addEventListener("click",()=>selectHikerTarget(btn.dataset.hikerTarget,true)));
 mapHikers.forEach(h=>mapMarkers[h.id].on("click",()=>selectHikerTarget(h.id,false)));
 const allHikerBounds=L.latLngBounds(mapHikers.map(h=>h.pos));
 rescueMap.fitBounds(allHikerBounds.pad(.18),{padding:[18,18],maxZoom:13});
 [{id:"R-01",pos:[-7.939,112.438]},{id:"R-02",pos:[-7.930,112.449]},{id:"R-03",pos:[-7.919,112.461]},{id:"R-04",pos:[-7.908,112.474]}].forEach(r=>L.marker(r.pos,{icon:tgIcon("relay","R")}).addTo(rescueMap).bindPopup(tgPopup(r.id,"LoRa relay node","Illustrative network node")));
 L.marker([-7.947,112.425],{icon:tgIcon("gateway","GW")}).addTo(rescueMap).bindPopup(tgPopup("Basecamp Gateway","Local command gateway","Illustrative placement"));
 L.circle([-7.925,112.455],{radius:280,color:"#ff6472",weight:1,fillColor:"#ff6472",fillOpacity:.09,dashArray:"5 6"}).addTo(rescueMap).bindPopup("Illustrative alert vicinity · not a validated search area");
 document.querySelectorAll(".map-layer").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".map-layer").forEach(x=>x.classList.toggle("active",x===btn));Object.values(mapLayers).forEach(layer=>rescueMap.removeLayer(layer));mapLayers[btn.dataset.layer].addTo(rescueMap);}));
 const alertMarker=document.getElementById("alertMarker");if(alertMarker)alertMarker.addEventListener("click",()=>{rescueMap.setView(hikers[2].pos,15);mapMarkers["TG-024"].openPopup();});
 setTimeout(()=>rescueMap.invalidateSize(),250);
}
const originalGo=go;
go=function(v){originalGo(v);if(v==="overview")setTimeout(()=>{initTerrainMap();if(rescueMap)rescueMap.invalidateSize();},150);};
document.addEventListener("DOMContentLoaded",()=>setTimeout(initTerrainMap,200));

const demoActs=[
["NORMAL OPERATION","Pendaki terpantau","GPS, aktivitas, baterai, dan status komunikasi wearable berada pada kondisi normal.","NORMAL","green","Wearable menetapkan baseline normal.","WEARABLE TG-024 · GPS FIX · IMU · HEART RATE · BATTERY",["GPS FIX|Available","ACTIVITY|Walking","BATTERY|82%","LINK|Good"]],
["EMERGENCY DETECTION","Indikasi keadaan darurat terdeteksi","IMU mencatat perubahan percepatan, disusul pola tidak aktif. Ini indikasi awal, bukan diagnosis cedera.","POTENTIAL EMERGENCY","red","AI menggabungkan impact, inactivity, dan konteks lokasi. Operator tetap perlu memverifikasi.","IMPACT ANOMALY → INACTIVITY WINDOW → AI EVENT CANDIDATE",["IMPACT|Detected","INACTIVITY|Detected","GPS|Last known fix","SOS|Not pressed"]],
["LAST SIGNAL TRANSMISSION","Sinyal dikirim melalui LoRa Multi-Hop","Saat seluler tidak tersedia, paket darurat diteruskan melalui relay. Paket disimpan dalam DTN buffer jika link terputus.","STORE & FORWARD","amber","Store-and-forward mempertahankan paket sampai jalur komunikasi tersedia kembali.","WEARABLE TG-024  ⇢  RELAY 01  ⇢  RELAY 02  ⇢  GATEWAY  ·  DTN BUFFER",["CELLULAR|Unavailable","LoRa PATH|2 hops · demo","PACKET|Buffered / forwarded","GATEWAY|Awaiting receipt"]],
["AI RESCUE INTELLIGENCE","AI menyusun informasi untuk rescue","Pusat komando menerima lokasi terakhir, urutan kejadian, kualitas data, usia paket, dan alasan klasifikasi.","AI DECISION SUPPORT","cyan","AI menyajikan bukti, kualitas informasi, dan rekomendasi pemeriksaan. Bukan kepastian medis atau jaminan lokasi.","AI ENGINE  ·  IMPACT + INACTIVITY + GPS + PACKET AGE  →  PRIORITY REVIEW",["LAST FIX|Available · demo","EVIDENCE|2 indicators","DATA AGE|Displayed","ACTION|Verify location"]],
["HUMAN-LED RESCUE","Operator mengoordinasikan penyelamatan","Operator meninjau bukti, memverifikasi alert, memilih tim, dan mendokumentasikan hasil pemeriksaan lapangan.","HUMAN VERIFICATION","green","AI tidak menggantikan tim penyelamat. Otorisasi pengerahan tetap pada operator manusia.","COMMAND CENTER  →  VERIFY ALERT  →  ASSIGN TEAM  →  FIELD UPDATE",["OPERATOR|Review required","INCIDENT|Pending verify","RESCUE TEAM|Not assigned","AUDIT LOG|Demo enabled"]]
];
let actIndex=0;
function drawAct(){
 const a=demoActs[actIndex];$("#stageKicker").textContent="BABAK 0"+(actIndex+1)+" / 05 · "+a[0];$("#stageTitle").textContent=a[1];$("#stageDesc").textContent=a[2];$("#stageState").textContent=a[3];$("#stageState").className="pill "+a[4];$("#stageNarration").textContent=a[5];$("#stageVisual").textContent=a[6];
 $("#stageEvidence").innerHTML=a[7].map(x=>{const p=x.split("|");return "<div><small>"+p[0]+"</small><b>"+p[1]+"</b></div>"}).join("");
 $("#stageProgress").style.width=((actIndex+1)*20)+"%";
 $$("#stageTabs .stage-tab").forEach((b,i)=>b.classList.toggle("active",i===actIndex));
 $("#stageSequence").innerHTML=demoActs.map((x,i)=>'<div class="seq-item '+(i===actIndex?"current":i<actIndex?"complete":"")+'"><i>0'+(i+1)+'</i><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span><em>'+(i<actIndex?"DONE":i===actIndex?"ACTIVE":"WAIT")+'</em></div>').join("");
 $("#stagePrev").disabled=actIndex===0;$("#stageAdvance").textContent=actIndex===4?"Restart scenario ↻":"Run next event →";$("#stageNext").textContent=actIndex===4?"Restart ↻":"Next act →";
}
function setAct(i){actIndex=Math.max(0,Math.min(4,i));drawAct();}
$("#stageNext").addEventListener("click",()=>setAct(actIndex===4?0:actIndex+1));$("#stageAdvance").addEventListener("click",()=>setAct(actIndex===4?0:actIndex+1));$("#stagePrev").addEventListener("click",()=>setAct(actIndex-1));$("#stageReset").addEventListener("click",()=>setAct(0));
$$("#stageTabs .stage-tab").forEach(b=>b.addEventListener("click",()=>setAct(+b.dataset.stage)));
const priorGo=go;go=function(v){priorGo(v);if(v==="simulation")drawAct();if(v==="overview"&&rescueMap)setTimeout(()=>rescueMap.invalidateSize(),150);};drawAct();

/* Local simulated gateway: bridges the wearable microsite and Basecamp in the same browser origin. */
const TG_SIM_GW={active:false,packets:0,lastSeen:null,device:null,timer:null};
function gwUi(){const active=TG_SIM_GW.active;const badge=document.getElementById("gwBadge");if(badge){badge.textContent=active?(TG_SIM_GW.device?"WEARABLE LINKED":"WAITING WEARABLE"):"STOPPED";badge.style.color=active?"#67e5b9":"#f3c76b";}const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};set("gwWearable",TG_SIM_GW.device||"Belum terdeteksi");set("gwPackets",String(TG_SIM_GW.packets));set("gwLastSeen",TG_SIM_GW.lastSeen?new Date(TG_SIM_GW.lastSeen).toLocaleTimeString("id-ID"):"--");set("gwLog",!active?"Gateway simulasi dihentikan.":TG_SIM_GW.device?"Link lokal aktif · menerima paket wearable.":"Gateway aktif · menunggu heartbeat wearable.");const a=document.getElementById("gwStart"),b=document.getElementById("gwStop");if(a)a.disabled=active;if(b)b.disabled=!active;}
function gwSend(payload){if(!TG_SIM_GW.active||!window.TG_BRIDGE?.send)return false;return window.TG_BRIDGE.send({...payload,gateway_id:"TG-BASECAMP-SIM",transport:"simulated-gateway",timestamp:new Date().toISOString()});}
function gwStart(){TG_SIM_GW.active=true;gwUi();gwSend({type:"gateway.ping",target:"all"});TG_SIM_GW.timer=setInterval(()=>gwSend({type:"gateway.ping",target:"all"}),5000);tgStatus("SIMULATED GATEWAY ACTIVE · menunggu wearable",true);}
function gwStop(){TG_SIM_GW.active=false;clearInterval(TG_SIM_GW.timer);TG_SIM_GW.timer=null;TG_SIM_GW.device=null;gwUi();tgStatus("Gateway simulasi dihentikan");}
document.getElementById("gwStart")?.addEventListener("click",gwStart);document.getElementById("gwStop")?.addEventListener("click",gwStop);document.getElementById("gwPing")?.addEventListener("click",()=>{if(!TG_SIM_GW.active){tgToast("Aktifkan gateway terlebih dahulu.");return;}gwSend({type:"gateway.ping",target:"all"});tgToast("Ping dikirim ke wearable.");});
function gwObserve(m){if(!TG_SIM_GW.active||!m)return;if(["wearable.hello","gateway.pong","telemetry","chat.message","sos.trigger","call.request"].includes(m.type)){TG_SIM_GW.device=m.device_id||TG_SIM_GW.device||"Wearable";TG_SIM_GW.lastSeen=new Date().toISOString();if(m.type==="telemetry")TG_SIM_GW.packets++;gwUi();}}

/* Live basecamp transport: WebSocket for chat/telemetry/signalling; WebRTC for two-way audio. */
let tgSocket=null,tgReconnect=null,peer=null,localStream=null,callId=null;
const tgConfig=()=>window.TG_CONFIG||{};
const iso=()=>new Date().toISOString();
function tgToast(message){const el=document.getElementById("toast");if(!el)return;el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function tgStatus(message,ok=false){const el=document.getElementById("chatConnection");if(el)el.textContent=message;const dot=document.querySelector(".chat-presence");if(dot)dot.style.background=ok?"var(--green)":"var(--amber)";}
function tgSend(data){const payload={...data,timestamp:data.timestamp||iso()};if(tgConfig().transport!=="websocket"&&window.TG_BRIDGE?.send(payload))return true;if(tgSocket&&tgSocket.readyState===WebSocket.OPEN){tgSocket.send(JSON.stringify(payload));return true;}tgToast("Bridge lokal tidak tersedia dan WebSocket belum terhubung.");return false;}
function tgAppendChat(m){const box=document.getElementById("chatMessages");if(!box)return;const row=document.createElement("div");row.className="chat-message "+(m.sender==="basecamp"?"outgoing":"incoming");const meta=document.createElement("small");meta.textContent=(m.sender_name||m.sender||m.device_id||"WEARABLE")+" · "+new Date(m.timestamp||Date.now()).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",hour12:false});const p=document.createElement("p");p.textContent=m.text||"";row.append(meta,p);box.append(row);box.scrollTop=box.scrollHeight;}
function tgShowCommand(m){const box=document.getElementById("incomingCommandList");if(!box)return;const id=String(m.request_id||m.event_id||Date.now()).replace(/[^a-zA-Z0-9_-]/g,"");if(document.getElementById("tgcmd-"+id))return;const card=document.createElement("div");card.className="command-item "+(m.type==="call.request"?"call":"");card.id="tgcmd-"+id;const title=document.createElement("b");title.textContent=(m.type==="sos.trigger"?"SOS REQUEST · ":"CALL REQUEST · ")+(m.device_id||"WEARABLE");const p=document.createElement("p");p.textContent=(m.text||m.timestamp||"Permintaan masuk")+" · "+(m.type==="sos.trigger"?"Darurat manual":"Permintaan komunikasi suara");const actions=document.createElement("div");actions.className="command-actions";const accept=document.createElement("button");accept.textContent=m.type==="sos.trigger"?"ACKNOWLEDGE":"ACCEPT CALL";accept.onclick=()=>{if(m.type==="call.request"){callId=m.call_id||id;tgSend({type:"call.accept",device_id:m.device_id,call_id:callId});startPeer(false);}else{tgSend({type:"sos.ack",device_id:m.device_id,event_id:m.event_id,request_id:m.request_id,status:"received"});tgToast("SOS diterima dan di-ACK ke wearable.");}card.remove();};const reject=document.createElement("button");reject.className="deny";reject.textContent="REJECT";reject.onclick=()=>{tgSend({type:m.type==="call.request"?"call.reject":"sos.review",device_id:m.device_id,call_id:m.call_id,request_id:m.request_id});card.remove();};actions.append(accept,reject);card.append(title,p,actions);box.querySelector(".empty-command")?.remove();box.prepend(card);}
function animateHikerMarker(id,lat,lng){if(!rescueMap||!mapMarkers[id]||!Number.isFinite(lat)||!Number.isFinite(lng))return;const marker=mapMarkers[id],from=marker.getLatLng(),start=performance.now(),duration=900;function frame(now){const t=Math.min(1,(now-start)/duration),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;marker.setLatLng([from.lat+(lat-from.lat)*e,from.lng+(lng-from.lng)*e]);if(t<1)requestAnimationFrame(frame);}requestAnimationFrame(frame);marker.setPopupContent(tgPopup(id,"Posisi wearable diterima via gateway", "GPS "+lat.toFixed(6)+", "+lng.toFixed(6)+" · "+clock()));}
function tgUpdateTelemetry(m){const loc=m.location||m.gps||m;const lat=Number(loc.lat??loc.latitude),lng=Number(loc.lon??loc.lng??loc.longitude);if(Number.isFinite(lat)&&Number.isFinite(lng)){m.gps={...(m.gps||{}),lat,lng};animateHikerMarker(m.device_id,lat,lng);if(rescueMap)rescueMap.panTo([lat,lng],{animate:true,duration:.6});}const card=[...document.querySelectorAll(".hiker-live-card")].find(x=>x.querySelector(".hiker-live-top b")?.textContent.includes(m.device_id));if(card){const v=card.querySelectorAll(".hiker-live-vitals strong");if(v[0])v[0].textContent=(m.vitals?.heart_rate_bpm??"--")+" bpm";if(v[1])v[1].textContent=(m.vitals?.body_temperature_c??"--")+" °C";if(v[2])v[2].textContent=m.motion?.state||"Unknown";const meta=card.querySelectorAll(".hiker-live-meta b");if(meta[1])meta[1].textContent=(m.battery_pct??"--")+"%";if(meta[2])meta[2].textContent=m.timestamp_received||m.timestamp_device||clock();const status=card.querySelector(".hiker-live-top .status");if(status){status.textContent="LIVE";status.className="status ok";}}if(m.gps?.lat!=null&&m.gps?.lng!=null)animateHikerMarker(m.device_id,m.gps.lat,m.gps.lng);if(m.device_id==="TG-024"&&m.gps?.lat!=null&&m.gps?.lng!=null&&rescueMap){rescueMap.panTo([m.gps.lat,m.gps.lng],{animate:true,duration:.8});}}
async function startPeer(offerer){const cfg=tgConfig();if(!cfg.rtc?.iceServers){tgToast("Konfigurasi WebRTC ICE belum tersedia.");return;}try{peer=new RTCPeerConnection({iceServers:cfg.rtc.iceServers});peer.onicecandidate=e=>{if(e.candidate)tgSend({type:"call.ice",call_id:callId,candidate:e.candidate});};peer.ontrack=e=>{const audio=document.getElementById("remoteAudio");if(audio)audio.srcObject=e.streams[0];};peer.onconnectionstatechange=()=>{const s=document.getElementById("callStatus");if(s)s.textContent="Audio: "+peer.connectionState;};localStream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});localStream.getTracks().forEach(t=>peer.addTrack(t,localStream));document.getElementById("endCall").disabled=false;document.getElementById("startCall").disabled=true;if(offerer){const offer=await peer.createOffer();await peer.setLocalDescription(offer);tgSend({type:"call.offer",call_id:callId,description:peer.localDescription});}}catch(e){tgToast("Mikrofon/WebRTC gagal: "+e.message);endPeer(false);}}
async function tgSignal(m){if(m.type==="call.answer"&&peer){await peer.setRemoteDescription(m.description);return;}if(m.type==="call.offer"){callId=m.call_id;await startPeer(false);if(peer){await peer.setRemoteDescription(m.description);const answer=await peer.createAnswer();await peer.setLocalDescription(answer);tgSend({type:"call.answer",call_id:callId,description:peer.localDescription});}return;}if(m.type==="call.ice"&&peer&&m.candidate){try{await peer.addIceCandidate(m.candidate);}catch(e){console.warn("ICE candidate rejected",e);}}if(m.type==="call.end")endPeer(false);}
function endPeer(send=true){if(send)tgSend({type:"call.end",call_id:callId});if(localStream)localStream.getTracks().forEach(t=>t.stop());if(peer)peer.close();peer=null;localStream=null;callId=null;const a=document.getElementById("remoteAudio");if(a)a.srcObject=null;const s=document.getElementById("callStatus");if(s)s.textContent="Panggilan suara belum aktif";document.getElementById("startCall").disabled=false;document.getElementById("endCall").disabled=true;}
function tgReceive(m){if(!m||typeof m!=="object")return;gwObserve(m);switch(m.type){case"chat.message":tgAppendChat(m);break;case"telemetry":tgUpdateTelemetry(m);break;case"sos.trigger":case"call.request":tgShowCommand(m);break;case"call.accept":if(callId&&m.call_id===callId)startPeer(false);break;case"call.reject":tgToast("Panggilan ditolak pendaki");endPeer(false);break;case"call.offer":case"call.answer":case"call.ice":case"call.end":tgSignal(m).catch(e=>tgToast("Signalling error: "+e.message));break;case"call.status":tgToast("Status panggilan: "+(m.status||"updated"));break;case"sos.ack":tgToast("SOS acknowledgement diterima");break;case"gateway.status":tgStatus(m.message||"Gateway online",m.connected!==false);break;}}
function tgConnect(){const cfg=tgConfig();if(!cfg.wsUrl){tgStatus("Gateway WebSocket belum dikonfigurasi · mode lokal");return;}try{tgSocket=new WebSocket(cfg.wsUrl);tgSocket.onopen=()=>{tgStatus("Terhubung ke server basecamp · menunggu wearable",true);tgSocket.send(JSON.stringify({type:"basecamp.hello",client:"trailguard-web",timestamp:iso()}));};tgSocket.onclose=()=>{tgStatus("Gateway terputus · mencoba sambung ulang");clearTimeout(tgReconnect);tgReconnect=setTimeout(tgConnect,3000);};tgSocket.onerror=()=>tgStatus("Gangguan koneksi gateway");tgSocket.onmessage=e=>{try{tgReceive(JSON.parse(e.data));}catch(err){console.warn("Invalid gateway event",err);}};}catch(e){tgStatus("WebSocket gagal dibuat");}}
const form=document.getElementById("chatForm");if(form)form.addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chatInput"),text=input.value.trim();if(!text)return;const msg={type:"chat.message",device_id:selectedHikerId||tgConfig().selectedDevice||"TG-024",message_id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),sender:"basecamp",text,timestamp:iso()};if(tgSend(msg)){tgAppendChat(msg);input.value="";}});
document.getElementById("startCall")?.addEventListener("click",async()=>{callId="CALL-"+Date.now();if(tgSend({type:"call.request",call_id:callId,device_id:tgConfig().selectedDevice||"TG-024",sender:"basecamp"})){const s=document.getElementById("callStatus");if(s)s.textContent="Meminta pendaki menerima panggilan…";}});
document.getElementById("endCall")?.addEventListener("click",()=>endPeer(true));
window.addEventListener("trailguard:wearable-message",e=>tgReceive(e.detail));
window.addEventListener("trailguard:bridge-inbound",e=>tgReceive(e.detail||{}));
tgConnect();if(window.TG_BRIDGE?.available)tgStatus("LOCAL DEMO LINK READY · wearable dapat dibuka pada tab lain",true);
/* Initialize local gateway simulator controls. */
gwUi();

/* Floating chat launcher controls */
(function(){
 const launcher=document.getElementById("chatLauncher"),panel=document.getElementById("liveChatPopup"),close=document.getElementById("chatClose"),badge=document.getElementById("chatUnread");
 // Keep the floating chat outside every navigable .page section so it remains available on all views.
 if(panel && panel.parentElement!==document.body) document.body.appendChild(panel);
 if(!launcher||!panel)return;
 let unread=0;
 function setOpen(open){document.body.classList.toggle("chat-open",open);launcher.setAttribute("aria-expanded",String(open));if(open){unread=0;if(badge){badge.hidden=true;badge.textContent="0";}setTimeout(()=>document.getElementById("chatInput")?.focus(),80);}}
 launcher.addEventListener("click",()=>setOpen(!document.body.classList.contains("chat-open")));
 close?.addEventListener("click",()=>setOpen(false));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false);});
 const originalAppend=window.tgAppendChat;
 // Incoming chat increments badge while popup is closed.
 const box=document.getElementById("chatMessages");
 if(box){const observer=new MutationObserver(records=>{if(document.body.classList.contains("chat-open"))return;for(const r of records){for(const n of r.addedNodes){if(n.nodeType===1&&n.classList.contains("incoming")){unread++;if(badge){badge.hidden=false;badge.textContent=String(unread>99?"99+":unread);}}}}});observer.observe(box,{childList:true});}
})();
