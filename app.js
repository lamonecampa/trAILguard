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
$$(".nav").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));$("#alertMarker").addEventListener("click",()=>go("intelligence"));
$("#verifyCheck").addEventListener("change",e=>{$("#verify").disabled=!e.target.checked;$("#dispatch").disabled=!(e.target.checked&&$("#team").value)});
$("#team").addEventListener("change",e=>$("#dispatch").disabled=!(e.target.value&&$("#verifyCheck").checked));
$("#verify").addEventListener("click",()=>{$("#rescueStatus").textContent="VERIFIED BY OPERATOR";$("#statusPill").textContent="VERIFIED";toast("Demo incident verified. Assign a response team.");});
$("#dispatch").addEventListener("click",()=>{if(!$("#team").value)return;$("#dispatchMsg").textContent="Demo assignment created for "+$("#team").value+". No real dispatch or external notification was sent.";$("#rescueStatus").textContent="TEAM ASSIGNED";toast("Demo rescue assignment created.");});
$("#falseAlarm").addEventListener("click",()=>{$("#rescueStatus").textContent="FALSE ALARM · DEMO";$("#dispatchMsg").textContent="Incident marked as false alarm in this local demonstration.";toast("Event marked as false alarm (demo).");});
$("#trigger").addEventListener("click",()=>{$("#alert").style.display="flex";$("#alertCount").textContent="01";$("#alertMarker").style.display="block";toast("Simulated emergency event generated for TG-024.");});
$("#reset").addEventListener("click",()=>{$("#alert").style.display="none";$("#alertCount").textContent="00";$("#alertMarker").style.display="none";$("#rescueStatus").textContent="NO ACTIVE INCIDENT";$("#statusPill").textContent="NO ACTIVE ALERT";toast("Demo scenario reset.");});
$("#export").addEventListener("click",()=>{const csv=[["time","event_id","source","description","status"],...events].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="trailguard-demo-events.csv";a.click();URL.revokeObjectURL(a.href);});
