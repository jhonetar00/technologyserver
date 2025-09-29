// ===== DATOS DE EJEMPLO =====
let dataStore = JSON.parse(localStorage.getItem("dataStore")) || {
  user: [
    {id:1, nombre:"Jhon Ramirez", rol:"Admin", correo:"admin.jramirez@technologyserver.com", info:"Usuario principal", archivos:{"info.txt":"Información del usuario"}}
  ],
  bitacora: [
    {id:1,nombre:"Registro 01",info:"Primer registro", archivos:{"registro.txt":"Contenido inicial"}}
  ],
  chip: [
    {id:1,tipo:"SIM7600",estado:"Activo", archivos:{"info.txt":"Contenido inicial"}}
  ],
  data: [
    {id:1,tipo:"GPS",estado:"Activo", archivos:{"gps.txt":"Datos GPS"}}
  ],
  "datos-partners":[
    {id:1,nombre:"Archivo1.txt",info:"Datos reenviados", archivos:{"data1.txt":"Contenido"}}
  ],
  documentos:[
    {id:1,nombre:"Contrato.docx",info:"Documento legal", archivos:{"contrato.txt":"Texto"}}
  ],
  equipos:[
    {id:1,nombre:"Laptop",modelo:"Dell XPS",serial:"12345",estado:"Operativo",imagen:"https://via.placeholder.com/100", archivos:{ "readme.txt":"Contenido inicial del laptop" }}
  ],
  mantenimientos:[
    {id:1,equipo:"Laptop",historial:"Revisión software", archivos:{"historial.txt":"Detalles mantenimiento"}}
  ],
  security:[
    {id:1,servicio:"Mantenimiento Router",info:"Revisar conectividad", archivos:{"servicio.txt":"Detalles servicio"}}
  ],
  monimar:[],
  registros:[]
};

// ===== SESIÓN =====
function loadSession(){
  const sessionUser = localStorage.getItem("username");
  const darkMode = localStorage.getItem("darkMode");
  if(darkMode==="true") document.body.classList.add("dark-mode");
  if(sessionUser){
    document.getElementById("login-container").classList.add("d-none");
    document.getElementById("dashboard-container").classList.remove("d-none");
    document.getElementById("sidebar-username").innerText = sessionUser;
    loadView("dashboard");
  }
}

// ===== LOGIN / LOGOUT =====
document.getElementById("login-btn").addEventListener("click",()=>{
  const u = document.getElementById("username").value;
  const p = document.getElementById("password").value;
  if(u==="user" && p==="pass"){
    localStorage.setItem("username", u);
    document.getElementById("login-container").classList.add("d-none");
    document.getElementById("dashboard-container").classList.remove("d-none");
    document.getElementById("sidebar-username").innerText = u;
    loadView("dashboard");
  }else document.getElementById("login-error").classList.remove("d-none");
});

document.getElementById("logout-btn").addEventListener("click",()=>{
  localStorage.removeItem("username");
  document.getElementById("dashboard-container").classList.add("d-none");
  document.getElementById("login-container").classList.remove("d-none");
  document.getElementById("username").value="";
  document.getElementById("password").value="";
  document.getElementById("login-error").classList.add("d-none");
});

// ===== DARK MODE =====
document.getElementById("darkModeSwitch").addEventListener("change",()=>{
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("darkMode", document.body.classList.contains("dark-mode"));
});

// ===== SIDEBAR =====
document.querySelectorAll("#menu .nav-link").forEach(link=>{
  link.addEventListener("click",e=>{
    e.preventDefault();
    document.querySelectorAll("#menu .nav-link").forEach(l=>l.classList.remove("active"));
    link.classList.add("active");
    document.getElementById("breadcrumb").innerText = link.innerText;
    loadView(link.dataset.target);
  });
});

// ===== VISTA =====
const viewRoot = document.getElementById("view-root");
function loadView(section){
  switch(section){
    case "dashboard":
      viewRoot.innerHTML = "<h3>Panel Principal del Sistema</h3><p>Bienvenido al dashboard.</p>";
      break;
    case "monimar": loadMonimar(); break;
    case "satelital": loadSatelital(); break;
    default: renderSection(section);
  }
}

// ===== RENDER TABLAS CON ACCIONES =====
function renderSection(section){
  const items = dataStore[section];
  let html = `<h3>${section}</h3>`;
  if(!items || items.length===0){ viewRoot.innerHTML = html+"<p>No hay registros</p>"; return; }

  html += `<table class="table table-striped" id="table-${section}"><thead><tr>`;
  Object.keys(items[0]).forEach(k=>{
    if(k!=="archivos" && k!=="imagen") html+=`<th>${k}</th>`;
  });
  html += `<th>Archivos</th><th>Imagen</th><th>Acciones</th></tr></thead><tbody>`;

  items.forEach((item,i)=>{
    html+=`<tr>`;
    Object.keys(item).forEach(k=>{
      if(k==="archivos"||k==="imagen") return;
      html+=`<td>${item[k]}</td>`;
    });

    // Archivos
    html+=`<td>${Object.keys(item.archivos||{}).map(f=>`<button class="btn btn-sm btn-primary" onclick="openTxtFile('${section}',${i},'${f}')">${f}</button>`).join(" ")}
      <button class="btn btn-sm btn-success" onclick="uploadTxtFile('${section}',${i})">Subir TXT</button></td>`;

    // Imagen
    html+=`<td>${item.imagen?`<img id="img-${section}-${i}" src="${item.imagen}" class="img-fluid d-none" style="max-width:100px"/>`:``}
      ${section==="equipos"?`<br/><button class="btn btn-sm btn-info" onclick="toggleImage('${section}',${i})">Mostrar/Ocultar</button>
      <button class="btn btn-sm btn-success" onclick="uploadImage('${section}',${i})">Subir Imagen</button>`:``}</td>`;

    // Acciones
    html+=`<td>
      <button class="btn btn-sm btn-success" onclick="addItem('${section}')">Agregar</button>
      <button class="btn btn-sm btn-danger" onclick="deleteItem('${section}',${i})">Eliminar</button>
      <button class="btn btn-sm btn-warning" onclick="editItem('${section}',${i})">Editar</button>
      <button class="btn btn-sm btn-info" onclick="saveItem('${section}',${i})">Guardar</button>
    </td>`;

    html+=`</tr>`;
  });

  html+=`</tbody></table>`;
  viewRoot.innerHTML = html;
}

// ===== CRUD =====
function addItem(section){
  const newItem = Object.assign({}, dataStore[section][0]);
  Object.keys(newItem).forEach(k=>{
    if(typeof newItem[k]==="string") newItem[k]="";
    if(typeof newItem[k]==="object") newItem[k]={};
  });
  dataStore[section].push(newItem);
  saveDataStore();
  renderSection(section);
}

function deleteItem(section,i){
  if(confirm("¿Eliminar este item?")){
    dataStore[section].splice(i,1);
    saveDataStore();
    renderSection(section);
  }
}

function editItem(section,i){
  const keys = Object.keys(dataStore[section][i]);
  keys.forEach(k=>{
    if(typeof dataStore[section][i][k]==="string"){
      const val = prompt(`Editar ${k}:`, dataStore[section][i][k]);
      if(val!==null) dataStore[section][i][k]=val;
    }
  });
  saveDataStore();
  renderSection(section);
}

function saveItem(section,i){
  saveDataStore();
  alert("Guardado correctamente!");
}

// ===== MONIMAR =====
async function loadMonimar(){
  // Solo refrescar si la pestaña activa es Monimar
  if(document.querySelector("#menu .nav-link.active").dataset.target !== "monimar") return;

  viewRoot.innerHTML = `
    <div class="chat-panel">
      <div class="panel-header">
        <h5>Monimar - Gráficas de Marea</h5>
        <span class="material-icons panel-toggle-btn" onclick="togglePanel(this)">expand_less</span>
      </div>
      <canvas id="nivelChart" width="400" height="200"></canvas>
      <h5 class="mt-3">Últimos registros</h5>
      <table class="table table-striped" id="monimarTable"></table>
    </div>
  `;

  try{
    const resp = await fetch("https://api.thingspeak.com/channels/3034575/feeds.json?api_key=MW7EED9XDLDQCQL7&results=100");
    const data = await resp.json();
    const feeds = data.feeds || [];
    const labels = feeds.map(f => new Date(f.created_at).toLocaleString());
    const niveles = feeds.map(f => parseFloat(f.field1)||0);

    new Chart(document.getElementById('nivelChart').getContext('2d'),{
      type:'line',
      data:{labels, datasets:[{label:'Nivel [m]', data:niveles, borderColor:'#0d6efd', tension:0.3}]},
      options:{responsive:true, plugins:{legend:{display:true}}}
    });

    const table = document.getElementById("monimarTable");
    let html="<thead><tr><th>Fecha</th><th>Nivel [m]</th></tr></thead><tbody>";
    feeds.forEach(f=>{
      html+=`<tr>
        <td>${new Date(f.created_at).toLocaleString()}</td>
        <td>${f.field1}</td>
      </tr>`;
    });
    html+="</tbody>";
    table.innerHTML = html;

  }catch(e){ console.error(e); }

  setTimeout(loadMonimar,30000);
}

// ===== PANEL TOGGLE =====
function togglePanel(el){
  const panel = el.closest(".chat-panel");
  panel.querySelector("canvas, table")?.classList.toggle("d-none");
  el.textContent = el.textContent==="expand_less"?"expand_more":"expand_less";
}

// ===== MODAL TXT =====
let currentFile = {section:null, equipo:null, fileName:null};
const txtFileModal = new bootstrap.Modal(document.getElementById("txtFileModal"));
const txtFileContent = document.getElementById("txtFileContent");

function openTxtFile(section,eIndex,fileName){
  if(!fileName) fileName = Object.keys(dataStore[section][eIndex].archivos)[0];
  currentFile={section, equipo:eIndex, fileName};
  txtFileContent.value = dataStore[section][eIndex].archivos[fileName] || "";
  txtFileModal.show();
}

document.getElementById("txtFileSave").addEventListener("click",()=>{
  if(currentFile.equipo!==null && currentFile.fileName){
    dataStore[currentFile.section][currentFile.equipo].archivos[currentFile.fileName] = txtFileContent.value;
    saveDataStore();
    txtFileModal.hide();
    alert("Archivo guardado correctamente!");
    renderSection(currentFile.section);
  }
});

// ===== SUBIR TXT DESDE PC =====
function uploadTxtFile(section,eIndex){
  const input = document.createElement("input");
  input.type="file";
  input.accept=".txt";
  input.onchange = e=>{
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = ev=>{
      const content = ev.target.result;
      const fileName = file.name;
      dataStore[section][eIndex].archivos[fileName] = content;
      saveDataStore();
      renderSection(section);
      alert("Archivo subido correctamente!");
    };
    reader.readAsText(file);
  };
  input.click();
}

// ===== SUBIR IMAGEN DESDE PC =====
function uploadImage(section,eIndex){
  const input = document.createElement("input");
  input.type="file";
  input.accept="image/*";
  input.onchange = e=>{
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = ev=>{
      const url = ev.target.result;
      dataStore[section][eIndex].imagen = url;
      saveDataStore();
      renderSection(section);
      alert("Imagen subida correctamente!");
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

// ===== TOGGLE IMAGEN =====
function toggleImage(section,eIndex){
  const img = document.getElementById(`img-${section}-${eIndex}`);
  if(img) img.classList.toggle("d-none");
}

// ===== DATOS SATELITAL =====
function loadSatelital(){
  renderSection("data");
}

// ===== SAVE DATASTORE =====
function saveDataStore(){
  localStorage.setItem("dataStore", JSON.stringify(dataStore));
}

// ===== INICIO =====
loadSession();
