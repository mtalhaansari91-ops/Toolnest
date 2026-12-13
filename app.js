const $ = (s, root=document) => root.querySelector(s);
const modal = $("#modal"), body = $("#toolBody"), status = $("#toolStatus");
$("#year").textContent = new Date().getFullYear();

let activeFilter = "all";
function filterTools(){
  const q = $("#toolSearch").value.trim().toLowerCase();
  let shown=0;
  document.querySelectorAll(".tool-card").forEach(card=>{
    const ok=(activeFilter==="all"||card.dataset.category===activeFilter) && card.dataset.name.includes(q);
    card.hidden=!ok; if(ok)shown++;
  });
  $("#emptyState").hidden=shown!==0;
}
$("#toolSearch").addEventListener("input",filterTools);
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));
  tab.classList.add("active");activeFilter=tab.dataset.filter;filterTools();
}));
$("#closeModal").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
function closeModal(){modal.hidden=true;body.innerHTML="";status.textContent="";document.body.style.overflow=""}
function openTool(key){const card=$(`[data-tool="${key}"]`); if(!card)return; modal.hidden=false;document.body.style.overflow="hidden";$("#modalTitle").textContent=card.querySelector("b").textContent;status.textContent="";renderTool(key); }
document.querySelectorAll(".tool-card").forEach(c=>c.addEventListener("click",()=>openTool(c.dataset.tool)));
function setStatus(msg){status.textContent=msg}
function fileInput(accept,multiple=false){return `<div class="dropzone">Choose ${multiple?"one or more files":"a file"} from your device<input type="file" id="fileInput" accept="${accept}" ${multiple?"multiple":""}></div>`}
function btn(text,id="runBtn"){return `<button class="action-btn" id="${id}">${text}</button>`}
function downloadBlob(blob,name){const a=document.createElement("a");const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function readImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Could not read this image."))};img.src=url})}
function canvasBlob(canvas,type,quality){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("This image format could not be created.")),type,quality))}
function renderTool(key){
  const views={
    "image-compress":`${fileInput("image/*")}<div class="field"><label>Image quality <span id="qualityValue">75%</span></label><input id="quality" type="range" min="20" max="95" value="75"></div>${btn("Compress image")}<div id="result"></div><p class="hint">Tip: JPEG works best for photographs. PNG transparency may be lost when converting to JPEG.</p>`,
    "image-resize":`${fileInput("image/*")}<div class="action-row"><div class="field" style="flex:1"><label>Width (px)</label><input id="width" type="number" min="1" max="12000" placeholder="e.g. 800"></div><div class="field" style="flex:1"><label>Height (px)</label><input id="height" type="number" min="1" max="12000" placeholder="e.g. 600"></div></div><label style="font-size:12px"><input id="keepRatio" type="checkbox" checked> Keep aspect ratio</label><p></p>${btn("Resize image")}<div id="result"></div>`,
    "jpg-png":`${fileInput("image/jpeg,image/png")}<div class="field"><label>Convert to</label><select id="format"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></div>${btn("Convert image")}<div id="result"></div>`,
    "pdf-merge":`${fileInput("application/pdf,.pdf",true)}${btn("Merge PDFs")}<p class="hint">Select at least two PDF files. They will be merged in the order shown by your device's file picker.</p><div id="result"></div>`,
    "pdf-split":`${fileInput("application/pdf,.pdf")}<div class="field"><label>Pages to extract</label><input id="pages" type="text" placeholder="Example: 1, 3-5, 8"></div>${btn("Create PDF")}<p class="hint">Page numbers start at 1. Use commas and ranges, for example 1, 3-5.</p><div id="result"></div>`,
    "qr":`<div class="field"><label>Text or website URL</label><input id="qrText" type="text" placeholder="https://example.com"></div><div class="field"><label>QR size</label><select id="qrSize"><option value="160">160 × 160</option><option value="220" selected>220 × 220</option><option value="300">300 × 300</option></select></div>${btn("Generate QR code")}<div id="qrOutput"></div><div id="result"></div>`,
    "word-count":`<div class="field"><label>Your text</label><textarea id="textInput" placeholder="Paste or type your text here..."></textarea></div><div class="stats"><div class="stat"><b id="words">0</b>Words</div><div class="stat"><b id="chars">0</b>Characters</div><div class="stat"><b id="charsNo">0</b>No spaces</div><div class="stat"><b id="sentences">0</b>Sentences</div></div>`,
    "age":`<div class="field"><label>Date of birth</label><input id="birthDate" type="date" max="${new Date().toISOString().slice(0,10)}"></div>${btn("Calculate age")}<div id="result"></div>`,
    "password":`<div class="field"><label>Password length: <span id="passLength">16</span></label><input id="length" type="range" min="8" max="64" value="16"></div><div class="field"><label><input type="checkbox" id="upper" checked> Uppercase (A–Z)</label><br><label><input type="checkbox" id="lower" checked> Lowercase (a–z)</label><br><label><input type="checkbox" id="numbers" checked> Numbers (0–9)</label><br><label><input type="checkbox" id="symbols" checked> Symbols (!@#...)</label></div>${btn("Generate password")}<div id="result"></div>`,
    "case":`<div class="field"><label>Your text</label><textarea id="caseInput" placeholder="Type or paste text..."></textarea></div><div class="action-row"><button class="action-btn" data-case="upper">UPPERCASE</button><button class="action-btn secondary" data-case="lower">lowercase</button><button class="action-btn secondary" data-case="title">Title Case</button><button class="action-btn secondary" data-case="sentence">Sentence case</button></div><div id="result"></div>`
  };
  body.innerHTML=views[key];
  const result=()=>$("#result",body);
  if(key==="image-compress"){
    $("#quality").oninput=e=>$("#qualityValue").textContent=e.target.value+"%";
    $("#runBtn").onclick=async()=>{try{const f=$("#fileInput").files[0];if(!f)throw Error("Choose an image first.");const img=await readImage(f),c=document.createElement("canvas");c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0);const blob=await canvasBlob(c,"image/jpeg",Number($("#quality").value)/100);downloadBlob(blob,"toolnest-compressed.jpg");result().innerHTML=`<div class="result">Original: ${formatBytes(f.size)} · Compressed: ${formatBytes(blob.size)} · ${Math.max(0,Math.round((1-blob.size/f.size)*100))}% smaller</div>`;setStatus("Download started");}catch(e){result().innerHTML=`<div class="result">${escapeHtml(e.message)}</div>`}};
  }
  if(key==="image-resize"){
    $("#runBtn").onclick=async()=>{try{const f=$("#fileInput").files[0];if(!f)throw Error("Choose an image first.");const img=await readImage(f);let w=Number($("#width").value),h=Number($("#height").value);if(!w&&!h)throw Error("Enter a width or height.");if($("#keepRatio").checked){if(w&&!h)h=Math.round(w*img.height/img.width);else if(h&&!w)w=Math.round(h*img.width/img.height);else if(w&&h){const ratio=Math.min(w/img.width,h/img.height);w=Math.round(img.width*ratio);h=Math.round(img.height*ratio)}}else{w=w||img.width;h=h||img.height}if(w>12000||h>12000)throw Error("Maximum dimension is 12,000 px.");const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);const blob=await canvasBlob(c,"image/png");downloadBlob(blob,"toolnest-resized.png");result().innerHTML=`<div class="result">Resized to ${w} × ${h} pixels.</div>`;setStatus("Download started")}catch(e){result().innerHTML=`<div class="result">${escapeHtml(e.message)}</div>`}};
  }
  if(key==="jpg-png"){
    $("#runBtn").onclick=async()=>{try{const f=$("#fileInput").files[0];if(!f)throw Error("Choose an image first.");const img=await readImage(f),type=$("#format").value,c=document.createElement("canvas");c.width=img.width;c.height=img.height;const ctx=c.getContext("2d");if(type==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(img,0,0);const blob=await canvasBlob(c,type,.92);downloadBlob(blob,type==="image/png"?"converted.png":"converted.jpg");result().innerHTML=`<div class="result">Converted successfully: ${img.width} × ${img.height}.</div>`;setStatus("Download started")}catch(e){result().innerHTML=`<div class="result">${escapeHtml(e.message)}</div>`}};
  }
  if(key==="pdf-merge"){
    $("#runBtn").onclick=async()=>{try{if(!window.PDFLib)throw Error("PDF library is still loading. Check your internet connection and try again.");const fs=[...$("#fileInput").files];if(fs.length<2)throw Error("Choose at least two PDF files.");const out=await PDFLib.PDFDocument.create();for(const f of fs){const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer());const pages=await out.copyPages(doc,doc.getPageIndices());pages.forEach(p=>out.addPage(p))}const bytes=await out.save();downloadBlob(new Blob([bytes],{type:"application/pdf"}),"toolnest-merged.pdf");result().innerHTML=`<div class="result">Merged ${fs.length} PDF files into one document.</div>`;setStatus("Download started")}catch(e){result().innerHTML=`<div class="result">${escapeHtml(e.message)}</div>`}};
  }
  if(key==="pdf-split"){
    $("#runBtn").onclick=async()=>{try{if(!window.PDFLib)throw Error("PDF library is still loading. Check your internet connection and try again.");const f=$("#fileInput").files[0];if(!f)throw Error("Choose a PDF first.");const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer()),total=doc.getPageCount(),indices=parsePageRanges($("#pages").value,total);if(!indices.length)throw Error("Enter at least one valid page number.");const out=await PDFLib.PDFDocument.create(),pages=await out.copyPages(doc,indices);pages.forEach(p=>out.addPage(p));const bytes=await out.save();downloadBlob(new Blob([bytes],{type:"application/pdf"}),"toolnest-pages.pdf");result().innerHTML=`<div class="result">Extracted ${indices.length} page(s) from ${total}.</div>`;setStatus("Download started")}catch(e){result().innerHTML=`<div class="result">${escapeHtml(e.message)}</div>`}};
  }
  if(key==="qr"){
    $("#runBtn").onclick=()=>{const text=$("#qrText").value.trim();if(!text){result().innerHTML='<div class="result">Enter some text or a URL first.</div>';return}if(!window.QRCode){result().innerHTML='<div class="result">QR library is still loading. Check your internet connection.</div>';return}const out=$("#qrOutput");out.innerHTML="";new QRCode(out,{text,width:Number($("#qrSize").value),height:Number($("#qrSize").value),correctLevel:QRCode.CorrectLevel.H});setTimeout(()=>{const img=out.querySelector("img");if(img){const a=document.createElement("a");a.className="download-link";a.textContent="Download QR code";a.href=img.src;a.download="toolnest-qr.png";result().replaceChildren(a)}},250);setStatus("QR code ready")};
  }
  if(key==="word-count"){
    $("#textInput").addEventListener("input",e=>{const t=e.target.value;$("#words").textContent=(t.trim().match(/\S+/g)||[]).length;$("#chars").textContent=t.length;$("#charsNo").textContent=t.replace(/\s/g,"").length;$("#sentences").textContent=(t.match(/[.!?]+(?=\s|$)/g)||[]).length});
  }
  if(key==="age"){
    $("#runBtn").onclick=()=>{const v=$("#birthDate").value;if(!v){result().innerHTML='<div class="result">Select your date of birth.</div>';return}const dob=new Date(v+"T00:00:00"),now=new Date();if(dob>now){result().innerHTML='<div class="result">Date of birth cannot be in the future.</div>';return}let y=now.getFullYear()-dob.getFullYear(),m=now.getMonth()-dob.getMonth(),d=now.getDate()-dob.getDate();if(d<0){m--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate()}if(m<0){y--;m+=12}result().innerHTML=`<div class="result"><b style="font-size:23px">${y} years, ${m} months, ${d} days</b><p class="hint">Calculated using your device's current date.</p></div>`};
  }
  if(key==="password"){
    $("#length").oninput=e=>$("#passLength").textContent=e.target.value;
    $("#runBtn").onclick=()=>{let chars="";if($("#upper").checked)chars+="ABCDEFGHIJKLMNOPQRSTUVWXYZ";if($("#lower").checked)chars+="abcdefghijklmnopqrstuvwxyz";if($("#numbers").checked)chars+="0123456789";if($("#symbols").checked)chars+="!@#$%^&*()-_=+[]{}";if(!chars){result().innerHTML='<div class="result">Select at least one character type.</div>';return}const arr=new Uint32Array(Number($("#length").value));crypto.getRandomValues(arr);let pass=Array.from(arr,n=>chars[n%chars.length]).join("");result().innerHTML=`<div class="result"><code id="passwordResult">${pass}</code><div class="action-row" style="margin-top:12px">${btn("Copy password","copyPass")}</div></div>`;$("#copyPass").onclick=()=>navigator.clipboard.writeText(pass).then(()=>setStatus("Password copied")).catch(()=>setStatus("Copy not available in this browser"))};
  }
  if(key==="case"){
    document.querySelectorAll("[data-case]").forEach(b=>b.onclick=()=>{const el=$("#caseInput");let t=el.value;if(b.dataset.case==="upper")t=t.toUpperCase();if(b.dataset.case==="lower")t=t.toLowerCase();if(b.dataset.case==="title")t=t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());if(b.dataset.case==="sentence")t=t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase());el.value=t;result().innerHTML='<div class="result">Text converted. Select and copy your text above.</div>'});
  }
}
function parsePageRanges(input,total){const set=new Set();for(const part of input.split(",")){const s=part.trim();if(!s)continue;const m=s.match(/^(\d+)\s*-\s*(\d+)$/);if(m){let a=Number(m[1]),b=Number(m[2]);if(a<1||b<a||b>total)throw Error(`Invalid page range: ${s}. This PDF has ${total} pages.`);for(let i=a;i<=b;i++)set.add(i-1)}else if(/^\d+$/.test(s)){const n=Number(s);if(n<1||n>total)throw Error(`Page ${n} is outside this PDF's ${total} pages.`);set.add(n-1)}else throw Error(`Invalid page entry: ${s}`)}return [...set].sort((a,b)=>a-b)}
function formatBytes(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(2)+" MB"}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
