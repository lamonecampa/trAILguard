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
["TG-019","Offline","No recent telemetry","Unavailable","—","13:58:02","delay"]
];
function renderHikers(q=""){ $("#hikerRows").innerHTML=hikers.filter(x=>x[0].toLowerCase().includes(q.toLowerCase())).map(x=>`<tr><td><b>${x[0]}</b></td><td><span class="status ${x[6]}">${x[1]}</span></td><td>${x[2]}</td><td>${x[3]}</td><td>${x[4]}</td><td>${x[5]}</td></tr>`).join("");}renderHikers();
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
 const hikers=[{id:"TG-017",pos:[-7.932,112.444],label:"H",kind:"",desc:"Hiker · Reporting",time:"14:35:52 demo"},{id:"TG-021",pos:[-7.913,112.469],label:"H",kind:"",desc:"Hiker · Reporting",time:"14:35:44 demo"},{id:"TG-024",pos:[-7.925,112.455],label:"!",kind:"alert",desc:"Potential emergency · impact + inactivity",time:"14:36:18 demo"}];
 hikers.forEach(h=>{mapMarkers[h.id]=L.marker(h.pos,{icon:tgIcon(h.kind,h.label)}).addTo(rescueMap).bindPopup(tgPopup(h.id,h.desc,h.time+" · illustrative position"));});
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

/* Basecamp chat prototype: local UI only; no remote delivery until chat backend is connected. */
const chatForm=document.getElementById("chatForm");
if(chatForm){chatForm.addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chatInput");const value=input.value.trim();if(!value)return;const row=document.createElement("div");row.className="chat-message outgoing";const meta=document.createElement("small");meta.textContent="BASECAMP OPERATOR · "+clock();const body=document.createElement("p");body.textContent=value;row.append(meta,body);const messages=document.getElementById("chatMessages");messages.appendChild(row);messages.scrollTop=messages.scrollHeight;input.value="";});}

/* Configurable browser-to-basecamp WebSocket bridge. Define window.TG_CONFIG={wsUrl:"ws://basecamp.local:8765/ws"} before app.js. */
let tgSocket=null;
function tgNotify(text){const t=document.getElementById("toast");if(!t)return;t.textContent=text;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500);}
function tgSend(payload){if(!tgSocket||tgSocket.readyState!==WebSocket.OPEN){tgNotify("Gateway belum terkoneksi. Pesan belum terkirim.");return false;}tgSocket.send(JSON.stringify(payload));return true;}
function tgAppendChat(m){const box=document.getElementById("chatMessages");if(!box)return;const row=document.createElement("div");row.className="chat-message "+(m.sender==="basecamp"?"outgoing":"incoming");const meta=document.createElement("small");meta.textContent=(m.sender||m.device_id||"WEARABLE")+" · "+new Date(m.timestamp||Date.now()).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",hour12:false});const p=document.createElement("p");p.textContent=m.text||"";row.append(meta,p);box.append(row);box.scrollTop=box.scrollHeight;}
function tgCommand(m){const box=document.getElementById("incomingCommandList");if(!box)return;const id=m.request_id||m.event_id||String(Date.now());if(document.getElementById("tgcmd-"+id))return;const card=document.createElement("div");card.className="command-item "+(m.type==="call.request"?"call":"");card.id="tgcmd-"+id;const title=document.createElement("b");title.textContent=(m.type==="sos.trigger"?"SOS REQUEST · ":"CALL REQUEST · ")+(m.device_id||"UNKNOWN");const p=document.createElement("p");p.textContent=(m.timestamp||"Timestamp unavailable")+" · "+(m.type==="sos.trigger"?"Manual emergency request":"Voice session request");const actions=document.createElement("div");actions.className="command-actions";["ACCEPT","REJECT"].forEach(label=>{const b=document.createElement("button");b.textContent=label;b.addEventListener("click",()=>{const response={type:m.type==="sos.trigger"?"sos.ack":"call.status",device_id:m.device_id,event_id:m.event_id,request_id:m.request_id,accepted:label==="ACCEPT",status:label==="ACCEPT"?"accepted":"rejected",timestamp:new Date().toISOString()};if(tgSend(response))card.remove();});actions.append(b);});card.append(title,p,actions);const empty=box.querySelector(".empty-command");if(empty)empty.remove();box.prepend(card);}
function tgReceive(m){if(!m||typeof m!=="object")return;if(m.type==="chat.message"){tgAppendChat(m);return;}if(m.type==="sos.trigger"||m.type==="call.request"){tgCommand(m);return;}if(m.type==="telemetry"){const card=[...document.querySelectorAll(".hiker-live-card")].find(x=>x.textContent.includes(m.device_id));if(card){const v=card.querySelectorAll(".hiker-live-vitals strong");if(v[0])v[0].textContent=(m.vitals?.heart_rate_bpm??"--")+" bpm";if(v[1])v[1].textContent=(m.vitals?.body_temperature_c??"--")+" °C";if(v[2])v[2].textContent=m.motion?.state||"Unknown";const meta=card.querySelectorAll(".hiker-live-meta b");if(meta[1])meta[1].textContent=(m.battery_pct??"--")+"%";if(meta[2])meta[2].textContent=m.timestamp_received||m.timestamp_device||"now";}return;}if(m.type==="sos.ack"||m.type==="call.status")tgNotify(m.type+" · "+(m.accepted??m.status??"updated"));}
function tgConnect(){const cfg=window.TG_CONFIG||{};if(!cfg.wsUrl){const s=document.getElementById("chatConnection");if(s)s.textContent="Gateway WebSocket belum dikonfigurasi · mode lokal";return;}try{tgSocket=new WebSocket(cfg.wsUrl);tgSocket.addEventListener("open",()=>{const s=document.getElementById("chatConnection");if(s)s.textContent="Terhubung ke gateway · menunggu wearable";});tgSocket.addEventListener("close",()=>{const s=document.getElementById("chatConnection");if(s)s.textContent="Koneksi gateway terputus";});tgSocket.addEventListener("message",e=>{try{tgReceive(JSON.parse(e.data));}catch(err){console.warn("Invalid gateway event",err);}});}catch(e){console.error(e);}}
const tgForm=document.getElementById("chatForm");
if(tgForm)tgForm.addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chatInput"),text=input.value.trim();if(!text)return;const msg={type:"chat.message",device_id:"TG-024",message_id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),sender:"basecamp",text,timestamp:new Date().toISOString()};if(tgSend(msg)){tgAppendChat(msg);input.value="";}});
window.addEventListener("trailguard:wearable-message",e=>tgReceive(e.detail));
tgConnect();
