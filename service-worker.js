<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Gestor de Baterias — App</title>
<link rel="manifest" href="manifest.json">
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<style>
:root{--bg:#f4f6f8;--card:#fff;--text:#111;--accent:#0ea5a0;--muted:#666;--summary-bg:#fff}
body.dark{background:#0f1720;color:#e6eef6;--card:#1e293b;--text:#e6eef6;--muted:#94a3b8;--summary-bg:transparent}
body{font-family:Inter,Arial,Helvetica,sans-serif;margin:0;background:var(--bg);color:var(--text)}
.wrap{max-width:980px;margin:18px auto;padding:18px}
.card{background:var(--card);padding:14px;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,0.06);margin-bottom:12px}
/* GRID */
.main-content-grid{
    display:grid;
    grid-template-columns: 1fr 320px; 
    gap:16px;
    margin-bottom: 16px; 
}
.form-area, .summary-area { margin-bottom: 0; }
@media(max-width: 768px){ .main-content-grid{ grid-template-columns: 1fr; } }

input,select,button,textarea{width:100%;padding:8px;margin-top:6px;border-radius:8px;border:1px solid #ddd;background:transparent;color:var(--text);box-sizing:border-box}
button{background:var(--accent);color:#fff;border:none;cursor:pointer}
button:disabled{background:#ccc;cursor:not-allowed}
.small{font-size:13px;color:var(--muted)}

/* Lista */
.list{
    margin-top:12px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 12px;
}
.item{
    position:relative;
    display:flex;
    flex-direction: column; 
    justify-content:space-between;
    padding:10px;
    border-radius:8px;
    border:1px solid #eee;
    background:var(--card);
    min-height: 120px; 
}
.item .info {
    flex: 1;
    display: flex;
    flex-direction: column; 
    gap: 4px; 
    font-size: 14px;
    padding-right: 30px; 
}
.item.ok{border-left:6px solid #10b981} 
.item.warn{border-left:6px solid #f59e0b} 
.item.danger{border-left:6px solid #ef4444;animation:pulse 1s infinite} 

@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(239,68,68,0.6)}70%{box-shadow:0 0 0 12px rgba(239,68,68,0)}100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}}

.menu-btn{background:transparent;border:none;color:var(--muted);font-size:18px;padding:6px 8px;cursor:pointer; position:absolute; right: 4px; top: 4px;}
.dropdown{position:absolute;right:8px;top:8px;background:var(--card);border:1px solid #ddd;padding:6px;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,0.06);display:none;z-index:50}
.dropdown a, .dropdown button{display:block;padding:6px;border:none;background:transparent;text-align:left;color:var(--accent);cursor:pointer;width:100%}
.login-card{max-width:420px;margin:20px auto;padding:14px}
.hidden{display:none}
.footer{font-size:12px;color:var(--muted);margin-top:10px}
.settings-admin{margin-top:12px;padding:10px;border-radius:8px;background:#f8fafb}
body.dark .settings-admin{background:#0f172a;}
.summary-item{background:var(--summary-bg);padding:8px;border-radius:6px;border:1px solid #eee}
body.dark .summary-item{border:1px solid #334155}

/* Loading overlay */
#loadingOverlay{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);color:#fff;display:none;align-items:center;justify-content:center;font-size:20px;z-index:999;}
</style>
</head>
<body>

<div id="loadingOverlay">Processando...</div>

<audio id="alerta" preload="auto">
  <source src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg" type="audio/ogg">
  <source src="https://actions.google.com/sounds/v1/alarms/beep_short.mp3" type="audio/mpeg">
</audio>

<div id="loginBox" class="card login-card">
  <h2>Entrar</h2>
  <input id="username" placeholder="Usuário">
  <input id="password" type="password" placeholder="Senha">
  <div style="display:flex;gap:8px;margin-top:8px">
    <button onclick="doLogin()">Entrar</button>
  </div>
</div>

<div id="app" class="hidden">
  <div class="wrap">
    <header style="display:flex;justify-content:space-between;align-items:center">
      <h1>Gestor de Baterias</h1>
      <div style="display:flex;gap:8px;align-items:center">
        <div id="profileInfo" class="small"></div>
        <button id="toggleDark">🌙</button>
      </div>
    </header>

    <div class="main-content-grid">
        <div class="card form-area">
          <h3>Novo / Editar</h3>
          
          <label>Técnico</label><input id="tecnico">
          <label>Local</label><input id="local">
          <label>Quantidade</label><input id="quantidade" type="number" value="1" min="1">
          <label>Tensão</label><select id="tensao"><option>12V</option><option>24V</option><option>48V</option></select>
          <label>Modelo</label><input id="modelo">
          <label>Data Instalação</label><input id="garantia" type="date">

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            <button id="btnSave">Salvar Localmente</button>
          </div>
          
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
             <button id="btnSyncUp" style="background:#059669">☁️ Enviar p/ Nuvem</button>
             <button id="btnSyncDown" style="background:#0891b2">☁️ Baixar da Nuvem</button>
             
             <button id="btnExportExcel" style="background:#0b74de; font-size:12px; padding:6px">Excel</button>
             <button id="btnExportPdf" style="background:#111; font-size:12px; padding:6px">PDF</button>
          </div>

          <div id="adminSettings" class="settings-admin hidden">
            <h4>Configurações Admin</h4>
            
            <label>URL da Planilha Google (Apps Script)</label>
            <input id="gsheetUrl" placeholder="Cole a URL do script aqui (https://script.google.com/macros/s/..../exec)">
            <button id="saveCloudConfig" style="margin-top:4px; background:#444">Salvar URL</button>
            
            <hr style="margin:12px 0; border:0; border-top:1px solid #ddd">
            
            <label>Números WhatsApp (DDI+DDD+numero)</label>
            <textarea id="waNumbers" rows="2" placeholder="Ex: 5511999999999,5513999999999"></textarea>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button id="saveWASettings">Salvar WhatsApp</button>
              <button id="clearWASent" style="background:#e11">Reset avisos</button>
            </div>
          </div>
        </div>

        <div class="summary-area">
          <div class="card">
            <div style="display:flex;flex-direction:column;gap:12px">
              <div>
                <div class="small">Resumo Geral</div>
                <div style="display:flex;gap:8px;margin-top:8px; flex-wrap:wrap;">
                  <div class="summary-item"><div class="small">Total</div><div id="totalCount">0</div></div>
                  <div class="summary-item"><div class="small" style="color:#ef4444">Trocar (3 anos)</div><div id="replaceCount">0</div></div>
                  <div class="summary-item"><div class="small" style="color:#f59e0b">S/ Garantia</div><div id="noWarrantyCount">0</div></div>
                </div>
              </div>
                <h4>Status de Vida Útil</h4>
              <canvas id="chart" width="300" height="140"></canvas>
            </div>
          </div>
        </div>

    </div>
    
    <div class="list-area card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4>Lista de Baterias</h4>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                <input id="search" placeholder="Pesquisar..." oninput="render()" style="max-width:150px">
                <select id="filter" onchange="render()" style="max-width:140px">
                    <option value="all">Todos</option>
                    <option value="replace">Troca (3a)</option>
                    <option value="warranty_off">S/ Garantia (2a)</option>
                    <option value="ok">Em Garantia</option>
                </select>
            </div>
        </div>
        <div id="list" class="list"></div>
    </div>

    <div class="footer">Sincronização Cloud via Google Apps Script.</div>
  </div>
</div>

<script>
/* --------- Configuráveis --------- */
const STORAGE_WA_SETTINGS = 'wa_settings_v1';
const STORAGE_CLOUD_URL = 'cloud_url_v1';
const ANOS_GARANTIA = 2;
const ANOS_TROCA = 3;

/* --------- Estado --------- */
let records = JSON.parse(localStorage.getItem('battery_records')||'[]');
let currentUser = null; 
const users = [
  { username: 'admin', password: '1234', role: 'admin' },
  { username: 'user', password: '1234', role: 'user' },
  { username: 'operador', password: '1234', role: 'user' }
];
const alerta = document.getElementById('alerta');
const loading = document.getElementById('loadingOverlay');

/* --------- Helpers --------- */
const el = id => document.getElementById(id);
function saveLocal(){ localStorage.setItem('battery_records', JSON.stringify(records)); }
function escapeHtml(s){ if(!s) return ''; return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* Formata data YYYY-MM-DD para DD/MM/YYYY */
function formatarDataBR(dataStr){
    if(!dataStr) return 'N/A';
    const partes = dataStr.split('-');
    if(partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function calcularDataFutura(dataInicio, anosParaAdicionar){
    if(!dataInicio) return 'N/A';
    const d = new Date(dataInicio + 'T00:00:00');
    d.setFullYear(d.getFullYear() + anosParaAdicionar);
    return d.toLocaleDateString('pt-BR');
}

function calcularDiasRestantes(dataInicio, anosPrazo){
  if(!dataInicio) return null;
  const inicio = new Date(dataInicio + 'T00:00:00'); 
  const validadeFinal = new Date(inicio);
  validadeFinal.setFullYear(inicio.getFullYear() + anosPrazo); 
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0); 
  const diffMs = validadeFinal - hoje; 
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)); 
}

function classifyRecord(rec){
    const diasTroca = calcularDiasRestantes(rec.garantia, ANOS_TROCA);
    const diasGarantia = calcularDiasRestantes(rec.garantia, ANOS_GARANTIA);
    if(diasTroca === null) return 'ok';
    if(diasTroca < 0) return 'danger'; 
    if(diasGarantia < 0 || diasTroca <= 30) return 'warn'; 
    return 'ok'; 
}

/* --------- Notifications --------- */
function requestNotifyPermission(){ if("Notification" in window && Notification.permission !== 'granted'){ Notification.requestPermission(); } }
function notify(title, body){ if("Notification" in window && Notification.permission === 'granted'){ new Notification(title, { body }); } }

/* --------- Login --------- */
function doLogin(){
  const u = el('username').value.trim();
  const p = el('password').value.trim();
  const user = users.find(x=>x.username===u && x.password===p);
  if(!user){ alert('Usuário ou senha inválidos'); return; }
  currentUser = { username: user.username, role: user.role };
  el('loginBox').style.display='none';
  el('app').classList.remove('hidden');
  el('profileInfo').textContent = `${currentUser.username.toUpperCase()} (${currentUser.role})`;
  if(currentUser.role === 'admin'){
    el('adminSettings').classList.remove('hidden');
    loadSettingsToUI();
  } else {
    el('adminSettings').classList.add('hidden');
  }
  bindEvents();
  syncFromCloud(); // <--- SINCRONIZA AUTOMATICAMENTE AO LOGAR
  requestNotifyPermission();
}

/* --------- Bind UI --------- */
function bindEvents(){
  el('btnSave').onclick = onSave;
  
  // Cloud Sync
  el('btnSyncUp').onclick = syncToCloud;
  el('btnSyncDown').onclick = syncFromCloud;
  el('saveCloudConfig').onclick = saveCloudConfig;
  
  // Exports
  el('btnExportExcel').onclick = exportExcel;
  el('btnExportPdf').onclick = exportPDF;
  
  el('toggleDark').onclick = ()=>{ document.body.classList.toggle('dark'); localStorage.setItem('app_theme', document.body.classList.contains('dark') ? 'dark' : 'light'); drawChart(); };
  
  // Settings
  el('saveWASettings').onclick = saveWASettingsFromUI;
  el('clearWASent').onclick = ()=>{ localStorage.removeItem('avisadosHoje'); alert('Avisos diários resetados'); };
  
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.item .menu-btn') && !e.target.closest('.dropdown')) {
        document.querySelectorAll('.dropdown').forEach(d => d.style.display = 'none');
    }
  });

  setInterval(render, 60*1000);
}

/* --------- Cloud Sync Logic (Apps Script) --------- */
function getCloudURL(){
    return localStorage.getItem(STORAGE_CLOUD_URL) || '';
}

function saveCloudConfig(){
    const url = el('gsheetUrl').value.trim();
    if(!url.startsWith('https://script.google.com/')){
        alert('URL inválida. Deve começar com https://script.google.com/');
        return;
    }
    localStorage.setItem(STORAGE_CLOUD_URL, url);
    alert('URL salva com sucesso!');
}

async function syncToCloud(event){ 
    const url = getCloudURL();
    if(!url) { alert('Configure a URL da Planilha nas Configurações do Admin primeiro.'); return; }
    
    // Confirmação apenas se for manual (btnSyncUp)
    if(event && event.target && event.target.id === 'btnSyncUp' && !confirm('Isso vai SOBRESCREVER os dados da planilha com os dados deste dispositivo. Continuar?')) return;
    
    loading.style.display = 'flex';
    try {
        const payload = { records: records };
        
        const resp = await fetch(url, {
            method: 'POST',
            headers: { 
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(payload) 
        });
        
        const jsonResponse = await resp.json(); 

        if (jsonResponse.status === 'success') {
            // Alerta apenas se for manual
            if (event && event.target && event.target.id === 'btnSyncUp') { 
                alert(jsonResponse.message || 'Dados enviados para a nuvem com sucesso!');
            }
        } else {
            alert('Erro ao sincronizar. Detalhes do Apps Script: ' + (jsonResponse.message || 'Resposta inválida. Verifique os logs do Apps Script.'));
        }

    } catch(e) {
        console.error(e);
        alert('Erro de rede. Verifique se o URL do Apps Script está correto. Detalhe: ' + e.message);
    } finally {
        loading.style.display = 'none';
    }
}

async function syncFromCloud(event){ 
    const url = getCloudURL();
    if(!url) { 
        if(currentUser) { alert('Configure a URL da Planilha primeiro.'); } 
        return; 
    }
    
    // Confirmação apenas se for manual (btnSyncDown)
    if(event && event.target && event.target.id === 'btnSyncDown' && !confirm('Isso vai substituir os dados LOCAIS pelos dados da Planilha. Continuar?')) return;
    
    loading.style.display = 'flex';
    try {
        const resp = await fetch(url);
        const jsonResponse = await resp.json(); 
        
        if (jsonResponse.status === 'success' && Array.isArray(jsonResponse.data)) {
            records = jsonResponse.data;
            saveLocal();
            render();
            // Alerta apenas se for manual
            if(event && event.target && event.target.id === 'btnSyncDown') { 
                alert('Dados baixados com sucesso! Registros: ' + records.length);
            }
        } else {
            alert('Erro ao baixar. Detalhes do Apps Script: ' + (jsonResponse.message || 'Formato inválido recebido da nuvem.'));
        }
    } catch(e) {
        console.error(e);
        alert('Erro de rede. Verifique se o URL do Apps Script está correto. Detalhe: ' + e.message);
    } finally {
        loading.style.display = 'none';
    }
}

/* --------- CRUD (com sincronização automática) --------- */
function onSave(){
  // Permite salvar se for 'admin' OU 'user'
  if(currentUser.role !== 'admin' && currentUser.role !== 'user'){ alert('Sem permissão.'); return; }
  const obj = {
    id: Date.now().toString(),
    tecnico: el('tecnico').value.trim(),
    local: el('local').value.trim(),
    quantidade: Number(el('quantidade').value) || 1,
    tensao: el('tensao').value,
    modelo: el('modelo').value.trim(),
    garantia: el('garantia').value 
  };
  if (!obj.local || !obj.modelo) { alert('Local e Modelo obrigatórios.'); return; }
  records.unshift(obj);
  saveLocal();
  clearForm();
  render();
  notify('Registro Salvo', `${obj.modelo} em ${obj.local}`);
  syncToCloud(); // <--- SINCRONIZA AUTOMATICAMENTE APÓS SALVAR
}
function clearForm(){ ['tecnico','local','quantidade','modelo','garantia'].forEach(id=>el(id).value=''); el('tensao').value='12V'; el('quantidade').value=1; }
function editRecord(id){
  if(currentUser.role !== 'admin'){ alert('Apenas admin edita.'); return; }
  const r = records.find(x=>x.id===id);
  if(!r) return;
  el('tecnico').value = r.tecnico;
  el('local').value = r.local;
  el('quantidade').value = r.quantidade;
  el('tensao').value = r.tensao;
  el('modelo').value = r.modelo;
  el('garantia').value = r.garantia;
  records = records.filter(x=>x.id!==id);
  saveLocal(); render();
  syncToCloud(); // <--- SINCRONIZA AUTOMATICAMENTE APÓS EDITAR
}
function deleteRecord(id){
  if(currentUser.role !== 'admin'){ alert('Apenas admin exclui.'); return; }
  if(!confirm('Confirmar exclusão?')) return;
  records = records.filter(x=>x.id!==id);
  saveLocal(); render();
  syncToCloud(); // <--- SINCRONIZA AUTOMATICAMENTE APÓS EXCLUIR
}

/* --------- Render (COM ORDENAÇÃO POR CAMADA) --------- */
function render(){
  const list = el('list');
  list.innerHTML = '';
  const q = (el('search').value||'').toLowerCase();
  const filter = el('filter').value;
  let total=0, replaceNeeded=0, warrantyOff=0;
  let alertPlayed=false;

  let visible = records.filter(r=>{
    if(q){
      if(!((r.tecnico||'').toLowerCase().includes(q) || (r.local||'').toLowerCase().includes(q) || (r.modelo||'').toLowerCase().includes(q))) return false;
    }
    const status = classifyRecord(r); 
    if(filter==='all') return true;
    if(filter==='replace' && status==='danger') return true;
    if(filter==='warranty_off' && status==='warn') return true;
    if(filter==='ok' && status==='ok') return true;
    return false;
  });

  // --- LÓGICA DE ORDENAÇÃO POR CAMADA: OK > WARN > DANGER, e depois por mais tempo restante ---
  visible.sort((a, b) => {
    const diasTrocaA = calcularDiasRestantes(a.garantia, ANOS_TROCA) || 99999;
    const diasTrocaB = calcularDiasRestantes(b.garantia, ANOS_TROCA) || 99999;
    const statusA = classifyRecord(a);
    const statusB = classifyRecord(b);
    
    // Mapeamento: 1 (OK - Em Garantia), 2 (WARN - Sem Garantia), 3 (DANGER - Troca)
    const orderMap = { 'ok': 1, 'warn': 2, 'danger': 3 };
    const orderA = orderMap[statusA];
    const orderB = orderMap[statusB];
    
    // 1. Prioriza por status
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    
    // 2. Dentro do mesmo status, prioriza o maior tempo restante (B - A para ordem decrescente)
    return diasTrocaB - diasTrocaA; 
  });

  visible.forEach(r=>{
    const diasGarantia = calcularDiasRestantes(r.garantia, ANOS_GARANTIA);
    const diasTroca = calcularDiasRestantes(r.garantia, ANOS_TROCA);
    
    // DATAS FORMATADAS
    const dataInstalacao = formatarDataBR(r.garantia);
    const dataFimGarantia = calcularDataFutura(r.garantia, ANOS_GARANTIA);
    const dataPrevisaoTroca = calcularDataFutura(r.garantia, ANOS_TROCA);

    const status = classifyRecord(r);
    
    total += Number(r.quantidade||1);
    if(status==='danger') replaceNeeded += Number(r.quantidade||1);
    if(status==='warn') warrantyOff += Number(r.quantidade||1);

    const div = document.createElement('div');
    div.className = 'item ' + status;

    let txtGarantia = '';
    if(diasGarantia < 0) {
       txtGarantia = `<span style="color:#f59e0b">Vencida: ${dataFimGarantia} (há ${Math.abs(diasGarantia)} dias)</span>`;
    } else {
       txtGarantia = `<span style="color:#10b981">Vence: ${dataFimGarantia} (em ${diasGarantia} dias)</span>`;
    }

    let txtTroca = '';
    if(diasTroca < 0) {
       txtTroca = `<span style="color:#ef4444;font-weight:bold">VENCIDA: ${dataPrevisaoTroca} (há ${Math.abs(diasTroca)} dias)</span>`;
    } else {
       txtTroca = `<span style="color:var(--muted)">Prevista: ${dataPrevisaoTroca} (em ${diasTroca} dias)</span>`;
    }

    div.innerHTML = `<div class="info">
        <span style="font-weight:700; font-size:15px">${escapeHtml(r.local)}</span>
        <span>Modelo: <strong>${escapeHtml(r.modelo)}</strong></span>
        <span class="small" style="color:var(--muted)">Instalado: ${dataInstalacao} | ${r.quantidade}un</span>
        <hr style="width:100%;border:0;border-top:1px solid #eee;margin:4px 0">
        <div style="font-size:13px; display:flex; flex-direction:column; gap:2px">
            <div>🛡️ Garantia: ${txtGarantia}</div>
            <div>🔄 Troca: ${txtTroca}</div>
        </div>
    </div>`;

    // Menu Dropdown
    const menuBtn = document.createElement('button'); menuBtn.className='menu-btn'; menuBtn.innerHTML='⋮';
    const dropdown = document.createElement('div'); dropdown.className='dropdown';
    
    if(currentUser && currentUser.role === 'admin'){
      const bEdit = document.createElement('button'); bEdit.textContent='✏️ Editar'; bEdit.onclick = ()=>{ editRecord(r.id); dropdown.style.display='none'; };
      const bDel = document.createElement('button'); bDel.textContent='🗑 Excluir'; bDel.onclick = ()=>{ if(confirm('Excluir?')) deleteRecord(r.id); dropdown.style.display='none'; };
      dropdown.appendChild(bEdit); dropdown.appendChild(bDel);
    }
    
    // WHATSAPP
    const bWhats = document.createElement('button'); bWhats.textContent='📤 Enviar WhatsApp'; bWhats.onclick = ()=>{
      
      const alertaTitulo = diasTroca < 0 ? "URGENTE: TROCA NECESSÁRIA" : (diasGarantia < 0 ? "AVISO: GARANTIA EXPIRADA" : "RELATÓRIO DE BATERIA");
      
      const msgGarantia = diasGarantia < 0 ? `Vencida há ${Math.abs(diasGarantia)} dias` : `Restam ${diasGarantia} dias`;
      const msgTroca = diasTroca < 0 ? `VENCIDA há ${Math.abs(diasTroca)} dias` : `Em ${diasTroca} dias`;

      const msg = `⚠️ *${alertaTitulo}*%0A` +
                  `📍 Local: ${r.local}%0A` +
                  `🔋 Modelo: ${r.modelo} (${r.tensao})%0A` +
                  `📅 Instalação: ${dataInstalacao}%0A` +
                  `🛡️ Fim Garantia: ${dataFimGarantia} (${msgGarantia})%0A` +
                  `🔄 *Previsão Troca: ${dataPrevisaoTroca} (${msgTroca})*%0A` +
                  `👨‍🔧 Técnico: ${r.tecnico}`;
      
      const waNumbers = getWAnumbers();
      if(waNumbers.length){
        waNumbers.forEach((num, idx)=>{
          const link = `https://wa.me/${num}?text=${msg}`;
          setTimeout(()=> window.open(link, '_blank'), idx*400);
        });
      } else { window.open(`https://wa.me/?text=${msg}`, '_blank'); }
      dropdown.style.display='none';
    };
    dropdown.appendChild(bWhats);

    menuBtn.onclick = (ev)=>{ ev.stopPropagation(); document.querySelectorAll('.dropdown').forEach(d=>{ if(d!==dropdown) d.style.display='none'; }); dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block'; };
    div.appendChild(menuBtn); div.appendChild(dropdown);
    list.appendChild(div);

    if(status==='danger' && !alertPlayed){
      try{ alerta.currentTime=0; alerta.play().catch(()=>{}); notify('Troca Necessária', `${r.local}`); alertPlayed = true; }catch(e){}
    }
  });

  el('totalCount').textContent = total;
  el('replaceCount').textContent = replaceNeeded;
  el('noWarrantyCount').textContent = warrantyOff;

  drawChart(total, replaceNeeded, warrantyOff);
}

/* --------- Chart (mantido) --------- */
function drawChart(total, replace, warrantyOff){
  if(typeof replace === 'undefined'){
     replace=0; warrantyOff=0; let ok=0;
     records.forEach(r=>{ const s=classifyRecord(r); if(s==='danger') replace+=r.quantidade; else if(s==='warn') warrantyOff+=r.quantidade; else ok+=r.quantidade; });
     total = replace+warrantyOff+ok;
  }
  let ok = total - replace - warrantyOff;
  
  try{
    const ctx = el('chart').getContext('2d'); const w=300,h=140; ctx.clearRect(0,0,w,h);
    const max = Math.max(ok, warrantyOff, replace, 1); const scale=(h-40)/max;
    
    ctx.fillStyle=document.body.classList.contains('dark')?'#4ade80':'#10b981'; 
    ctx.fillRect(30, h-20 - ok*scale, 40, ok*scale);
    
    ctx.fillStyle=document.body.classList.contains('dark')?'#fcd34d':'#f59e0b'; 
    ctx.fillRect(110, h-20 - warrantyOff*scale, 40, warrantyOff*scale);
    
    ctx.fillStyle=document.body.classList.contains('dark')?'#f87171':'#ef4444'; 
    ctx.fillRect(190, h-20 - replace*scale, 40, replace*scale);
    
    ctx.fillStyle=document.body.classList.contains('dark')?'#e6eef6':'var(--text)'; 
    ctx.font = "11px Inter";
    ctx.fillText(`OK (${ok})`,30,h-4); 
    ctx.fillText(`S/ Gar. (${warrantyOff})`,110,h-4); 
    ctx.fillText(`Trocar (${replace})`,190,h-4);
  }catch(e){}
}

/* --------- Export / Import (mantido) --------- */
function exportExcel(){ 
    let csv="Modelo;Local;Tecnico;DataInstalacao;DataFimGarantia;DataTroca\n"; 
    records.forEach(r=> {
        const dFim = calcularDataFutura(r.garantia, ANOS_GARANTIA);
        const dTroca = calcularDataFutura(r.garantia, ANOS_TROCA);
        csv+=`${r.modelo};${r.local};${r.tecnico};${formatarDataBR(r.garantia)};${dFim};${dTroca}\n`;
    }); 
    const a=document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='baterias_datas.csv'; a.click(); 
}

function exportPDF(){ 
    try{ 
        const { jsPDF } = window.jspdf; const doc=new jsPDF(); doc.setFontSize(12); doc.text('Relatório de Baterias (Datas)',14,14); let y=24; 
        records.forEach(r=>{ 
            const dTroca=calcularDataFutura(r.garantia, ANOS_TROCA);
            const dias=calcularDiasRestantes(r.garantia, ANOS_TROCA);
            const status = dias<0 ? 'VENCIDA' : 'OK'; 
            doc.text(`${r.local} | ${r.modelo} | Troca: ${dTroca} | ${status}`,14,y); y+=6; if(y>270){ doc.addPage(); y=20; } 
        }); 
        doc.save('relatorio_datas.pdf'); 
    }catch(e){ alert('Erro PDF: '+e.message); }
}

/* --------- WA & Settings (admin) - Removida Configuração GAS --------- */
function getWASaved(){ try{ return JSON.parse(localStorage.getItem(STORAGE_WA_SETTINGS)||'{}'); }catch(e){ return {}; } }
function saveWASettings(obj){ localStorage.setItem(STORAGE_WA_SETTINGS, JSON.stringify(obj||{})); }
function getWAnumbers(){ const s = getWASaved().numbers || ''; return s.split(',').map(x=>x.trim()).filter(Boolean); }
function loadSettingsToUI(){ 
    el('waNumbers').value = getWASaved().numbers || ''; 
    el('gsheetUrl').value = getCloudURL();
}
function saveWASettingsFromUI(){ saveWASettings({ numbers: el('waNumbers').value.trim() }); alert('Salvo'); }

/* --------- Auto-check (mantido) --------- */
function verificarVencimentosAutomatico(){
  let avisadosHoje = JSON.parse(localStorage.getItem("avisadosHoje") || "[]");
  const hoje = new Date().toDateString();
  
  records.forEach(r=>{
    const diasTroca = calcularDiasRestantes(r.garantia, ANOS_TROCA);
    const dataTroca = calcularDataFutura(r.garantia, ANOS_TROCA);
    const chave = r.local + '|' + r.modelo + '|' + hoje + '|troca';
    
    if(diasTroca !== null && diasTroca <= 0 && !avisadosHoje.includes(chave)){
      try{ alerta.currentTime = 0; alerta.play().catch(()=>{}); }catch(e){}
      notify('⚠️ Troca Necessária', `Local: ${r.local}`);
      
      const message = `⚠️ ALERTA: VIDA ÚTIL ENCERRADA%0ALocal: ${r.local}%0AModelo: ${r.modelo}%0AData Troca Limite: ${dataTroca}%0A%0AEsta bateria excedeu 3 anos.`;
      
      const waNumbers = getWAnumbers();
      if(waNumbers.length){
        waNumbers.forEach((num, idx)=>{
          const link = `https://wa.me/${num}?text=${message}`;
          setTimeout(()=> window.open(link, '_blank'), idx*600);
        });
      }
      avisadosHoje.push(chave);
    }
  });
  localStorage.setItem("avisadosHoje", JSON.stringify(avisadosHoje));
}

setInterval(verificarVencimentosAutomatico, 60*60*1000);
setTimeout(()=>{ if(currentUser) verificarVencimentosAutomatico(); }, 5000);

/* --------- SW --------- */
if('serviceWorker' in navigator && location.protocol !== 'file:'){
   navigator.serviceWorker.register('service-worker.js').catch(()=>{});
}

document.addEventListener('DOMContentLoaded', ()=>{
  try{ el('saveWASettings').addEventListener('click', saveWASettingsFromUI); }catch(e){}
  
  // --- INJEÇÃO DA URL FORNECIDA PARA TESTE ---
  const USER_GSHEET_URL_FOR_TEST = 'https://script.google.com/macros/s/AKfycbyg9Vaf4TNsq46e88mNvZnEkF1qv69NotP39qOkYI9FTzrv3NZioXnCnGF5lJ79T68/exec';
  // Define a URL no armazenamento local
  localStorage.setItem(STORAGE_CLOUD_URL, USER_GSHEET_URL_FOR_TEST);
  console.log('URL do Apps Script configurada automaticamente.');
  // ------------------------------------
  
  if(localStorage.getItem('app_theme')==='dark') document.body.classList.add('dark');
});
</script>
</body>
</html>