// Mini CRM - almacenamiento simple en localStorage
const form = document.getElementById('form-client');
const nameIn = document.getElementById('name');
const emailIn = document.getElementById('email');
const phoneIn = document.getElementById('phone');
const notesIn = document.getElementById('notes');
const clientsList = document.getElementById('clientsList');
const clearBtn = document.getElementById('clearBtn');

const templateSelect = document.getElementById('templateSelect');
const aiClientName = document.getElementById('aiClientName');
const aiContext = document.getElementById('aiContext');
const generateBtn = document.getElementById('generateBtn');
const aiOutput = document.getElementById('aiOutput');
const copyBtn = document.getElementById('copyBtn');

const STORAGE_KEY = 'mini_crm_clients_v1';

// cargar clientes
function loadClients(){
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveClients(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderClients(){
  const list = loadClients();
  if(list.length === 0){
    clientsList.innerHTML = '<p class="muted">No hay clientes registrados.</p>';
    return;
  }
  let html = '<table><thead><tr><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Notas</th><th></th></tr></thead><tbody>';
  list.forEach((c, idx) => {
    html += `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.email)}</td><td>${escapeHtml(c.phone)}</td><td>${escapeHtml(c.notes)}</td><td><button data-idx="${idx}" class="alt">Eliminar</button></td></tr>`;
  });
  html += '</tbody></table>';
  clientsList.innerHTML = html;
  // attach delete handlers
  clientsList.querySelectorAll('button[data-idx]').forEach(btn => {
    btn.addEventListener('click', e => {
      const i = Number(e.currentTarget.getAttribute('data-idx'));
      const list = loadClients();
      list.splice(i,1);
      saveClients(list);
      renderClients();
    });
  });
}

function escapeHtml(str = ''){
  return String(str).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]); });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const clients = loadClients();
  const newClient = {
    name: nameIn.value.trim(),
    email: emailIn.value.trim(),
    phone: phoneIn.value.trim(),
    notes: notesIn.value.trim(),
    createdAt: new Date().toISOString()
  };
  if(!newClient.name){ alert('El nombre es obligatorio'); return; }
  clients.push(newClient);
  saveClients(clients);
  form.reset();
  renderClients();
});

clearBtn.addEventListener('click', ()=> form.reset());

// Simple template-based "IA" generator (no API) - para mostrar habilidades de prompt engineering
function buildTemplate(templateKey, clientName, context){
  const name = clientName ? clientName : 'Cliente';
  const ctx = context ? context : 'seguimiento';
  const templates = {
    followup: `Hola ${name},\n\nEspero que estés bien. Te escribo para hacer un breve seguimiento sobre ${ctx}. ¿Tenés algún comentario o preferís que agendemos una breve llamada?\n\nSaludos,`,
    proposal: `Hola ${name},\n\nTe comparto una propuesta inicial sobre ${ctx}. Adjunto detalles y pasos sugeridos. Si te interesa, coordinamos una llamada para ajustar tiempos y alcances.\n\nQuedo atento/a.`,
    confirmation: `Hola ${name},\n\nConfirmo nuestra reunión para la fecha acordada respecto a ${ctx}. Te envío el enlace y agenda sugerida.\n\nSaludos cordiales.`,
    thankyou: `Hola ${name},\n\nMuchas gracias por tu compra/tiempo. Espero que todo esté en orden. Si necesitás soporte, escribime por favor.\n\nUn saludo.`
  };
  return templates[templateKey] || templates.followup;
}

generateBtn.addEventListener('click', ()=>{
  const tpl = templateSelect.value;
  const name = aiClientName.value.trim();
  const ctx = aiContext.value.trim();
  const txt = buildTemplate(tpl, name, ctx);
  aiOutput.textContent = txt;
});

copyBtn.addEventListener('click', ()=>{
  const txt = aiOutput.textContent;
  if(!txt) return alert('No hay texto para copiar');
  navigator.clipboard.writeText(txt).then(()=> {
    alert('Mensaje copiado al portapapeles. Pegalo en ChatGPT para expandirlo si querés.');
  });
});

// inicializar
renderClients();
