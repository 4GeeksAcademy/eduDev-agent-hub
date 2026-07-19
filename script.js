const data = {
  users: [
    { id: "user-lucia", name: "Lucía Fernández", email: "lucia@andina.com", plan: "Empresa", status: "Activo" },
    { id: "user-marcos", name: "Marcos Silva", email: "marcos@lumen.io", plan: "Profesional", status: "Activo" },
    { id: "user-elena", name: "Elena Torres", email: "elena@orbita.es", plan: "Empresa", status: "Pendiente" },
    { id: "user-diego", name: "Diego Ramos", email: "diego@punto.cl", plan: "Inicial", status: "Activo" },
    { id: "user-sofia", name: "Sofía Núñez", email: "sofia@delta.ar", plan: "Profesional", status: "Suspendido" },
  ],
  skills: [
    { id: "web-navigation", name: "Navegación web", description: "Consulta fuentes web y resume resultados verificados.", price: 120 },
    { id: "document-reader", name: "Lectura de documentos", description: "Extrae datos y hallazgos de documentos operativos.", price: 90 },
    { id: "lead-qualification", name: "Calificación de leads", description: "Prioriza oportunidades según reglas comerciales.", price: 110 },
    { id: "ticket-triage", name: "Triaje de tickets", description: "Clasifica incidencias y propone su siguiente paso.", price: 80 },
  ],
  agents: [
    { id: "atlas-support", name: "Atlas Support", ownerId: "user-lucia", status: "activo", skillIds: ["document-reader", "ticket-triage"], systemPrompt: "Resuelve consultas de soporte con precisión y deriva incidencias críticas." },
    { id: "nova-sales", name: "Nova Sales", ownerId: "user-marcos", status: "activo", skillIds: ["web-navigation", "lead-qualification"], systemPrompt: "Califica oportunidades y comunica el siguiente paso comercial." },
    { id: "iris-onboarding", name: "Iris Onboarding", ownerId: "user-elena", status: "inactivo", skillIds: ["document-reader", "web-navigation"], systemPrompt: "Acompaña la incorporación con instrucciones claras y verificables." },
    { id: "sentinel-qa", name: "Sentinel QA", ownerId: "user-sofia", status: "fallando", skillIds: ["ticket-triage", "document-reader"], systemPrompt: "Detecta anomalías, conserva evidencia y alerta al equipo responsable." },
  ],
  contracts: [
    { id: "contract-andina", client: "Andina Logística", agentId: "atlas-support", skillIds: ["document-reader", "ticket-triage"], start: "01/05/2026", end: "31/10/2026", amount: 2100 },
    { id: "contract-lumen", client: "Lumen Retail", agentId: "nova-sales", skillIds: ["web-navigation", "lead-qualification"], start: "15/04/2026", end: "14/10/2026", amount: 2500 },
    { id: "contract-orbita", client: "Órbita Salud", agentId: "iris-onboarding", skillIds: ["document-reader", "web-navigation"], start: "01/06/2026", end: "30/11/2026", amount: 2300 },
    { id: "contract-delta", client: "Delta Finanzas", agentId: "sentinel-qa", skillIds: ["ticket-triage", "document-reader"], start: "10/05/2026", end: "09/11/2026", amount: 1900 },
  ],
  errors: [
    { id: "error-001", agentId: "sentinel-qa", time: "19/07/2026 09:42", type: "Timeout", summary: "La validación excedió el tiempo permitido.", trace: "TimeoutError: task exceeded 30s\n  at validateRun (sentinel.js:84)\n  at processQueue (worker.js:41)" },
    { id: "error-002", agentId: "atlas-support", time: "19/07/2026 09:11", type: "Datos", summary: "No se encontró el identificador del cliente.", trace: "RecordError: customerId is required\n  at loadContext (atlas.js:28)\n  at handleTicket (atlas.js:63)" },
    { id: "error-003", agentId: "nova-sales", time: "18/07/2026 18:30", type: "Límite", summary: "Se alcanzó el límite de procesamiento diario.", trace: "LimitError: daily quota reached\n  at scoreLead (nova.js:122)\n  at runCampaign (scheduler.js:57)" },
    { id: "error-004", agentId: "iris-onboarding", time: "18/07/2026 15:20", type: "Documento", summary: "El documento no pudo ser interpretado.", trace: "ParseError: unsupported document format\n  at parseFile (iris.js:39)\n  at createChecklist (iris.js:72)" },
    { id: "error-005", agentId: "sentinel-qa", time: "18/07/2026 10:05", type: "Conexión", summary: "La comprobación no recibió respuesta.", trace: "ConnectionError: upstream unavailable\n  at requestCheck (sentinel.js:56)\n  at auditRun (sentinel.js:101)" },
    { id: "error-006", agentId: "atlas-support", time: "17/07/2026 16:48", type: "Permiso", summary: "El agente no tiene acceso a ese recurso.", trace: "PermissionError: resource access denied\n  at fetchKnowledge (atlas.js:44)\n  at answerRequest (atlas.js:91)" },
  ],
};

const state = { activeSection: "dashboard", openMenuId: null, expanded: new Set(), deleted: new Set(), prompts: {}, resolved: new Set(), modal: null };
const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const byId = (type, id) => data[type].find((item) => item.id === id);
const visible = (type) => data[type].filter((item) => !state.deleted.has(`${type}:${item.id}`));
const agent = (id) => byId("agents", id);
const skill = (id) => byId("skills", id);
const user = (id) => byId("users", id);
const money = (value) => `$${value.toLocaleString("es-ES")}`;
const badge = (value) => `<span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${value === "activo" || value === "Activo" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : value === "fallando" || value === "Suspendido" ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}">${esc(value)}</span>`;
const menu = (type, id, actions) => {
  const key = `${type}:${id}`;
  return `<div class="relative" data-menu="${key}"><button type="button" data-action="toggle-menu" data-menu-id="${key}" aria-label="Abrir acciones" aria-expanded="${state.openMenuId === key}" class="rounded-md px-2 py-1 text-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">⋮</button>${state.openMenuId === key ? `<div class="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">${actions.map(([action, label]) => `<button type="button" data-action="${action}" data-type="${type}" data-id="${id}" class="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700">${label}</button>`).join("")}</div>` : ""}</div>`;
};

function renderUsers() {
  $("#users-list").innerHTML = visible("users").map((item) => `<tr><td class="px-5 py-4 font-medium">${esc(item.name)}</td><td class="px-5 py-4">${esc(item.email)}</td><td class="px-5 py-4">${esc(item.plan)}</td><td class="px-5 py-4">${badge(item.status)}</td><td class="px-5 py-4 text-right">${menu("users", item.id, [["detail", "Ver detalle"], ["delete", "Eliminar"]])}</td></tr>`).join("");
}
function renderAgents() {
  $("#agents-list").innerHTML = visible("agents").map((item) => {
    const expanded = state.expanded.has(item.id);
    const skills = item.skillIds.map((id) => skill(id).name).join(" · ");
    return `<article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div class="flex justify-between gap-3"><div><h3 class="font-semibold text-slate-900 dark:text-white">${item.name}</h3><p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Propietario: ${user(item.ownerId).name}</p></div>${menu("agents", item.id, [["configure", "Configurar"], ["delete", "Eliminar"]])}</div><div class="mt-4 flex items-center justify-between gap-3">${badge(item.status)}<button type="button" data-action="toggle-skills" data-id="${item.id}" aria-expanded="${expanded}" class="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400">Skills ${expanded ? "−" : "+"}</button></div><div class="grid transition-all duration-300 ease-in-out ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}"><div class="overflow-hidden"><p class="pt-4 text-sm text-slate-600 dark:text-slate-300">${skills}</p></div></div></article>`;
  }).join("");
}
function renderSkills() {
  $("#skills-list").innerHTML = visible("skills").map((item) => `<article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div class="flex justify-between gap-3"><div><h3 class="font-semibold text-slate-900 dark:text-white">${item.name}</h3><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${item.description}</p><p class="mt-4 text-sm font-medium text-sky-700 dark:text-sky-400">${data.agents.filter((a) => a.skillIds.includes(item.id)).length} agentes habilitados</p></div>${menu("skills", item.id, [["detail", "Ver detalle"], ["delete", "Eliminar"]])}</div></article>`).join("");
}
function renderContracts() {
  $("#contracts-list").innerHTML = visible("contracts").map((item) => `<tr><td class="px-5 py-4 font-medium">${item.client}</td><td class="px-5 py-4">${agent(item.agentId).name}</td><td class="px-5 py-4">${item.skillIds.map((id) => skill(id).name).join(", ")}</td><td class="px-5 py-4">${item.start} — ${item.end}</td><td class="px-5 py-4">${money(item.amount)}</td><td class="px-5 py-4 text-right">${menu("contracts", item.id, [["detail", "Ver detalle"]])}</td></tr>`).join("");
}
function renderErrors() {
  $("#errors-list").innerHTML = visible("errors").map((item) => `<article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div class="flex flex-wrap items-start justify-between gap-3"><div><div class="flex flex-wrap items-center gap-2">${badge(item.type)} ${state.resolved.has(item.id) ? '<span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Resuelto</span>' : ""}</div><h3 class="mt-2 font-semibold text-slate-900 dark:text-white">${agent(item.agentId).name}</h3><p class="text-sm text-slate-600 dark:text-slate-300">${item.summary}</p><p class="mt-2 text-xs text-slate-500 dark:text-slate-400">${item.time}</p></div>${menu("errors", item.id, [["detail", "Ver detalle"], ["resolve", "Marcar como resuelto"]])}</div></article>`).join("");
}
function render() { renderUsers(); renderAgents(); renderSkills(); renderContracts(); renderErrors(); }

function navigate(section) {
  state.activeSection = section;
  document.querySelectorAll("main section").forEach((item) => item.classList.toggle("hidden", item.id !== section));
  document.querySelectorAll("nav [data-section]").forEach((item) => {
    const active = item.dataset.section === section;
    item.setAttribute("aria-current", active ? "page" : "false");
    item.classList.toggle("bg-sky-500", active); item.classList.toggle("text-white", active); item.classList.toggle("text-slate-300", !active);
  });
}
function openModal(type, id, mode = "detail") {
  state.modal = { type, id, mode }; const item = byId(type, id);
  let body = ""; let title = "Detalle";
  if (mode === "confirm") { title = "Confirmar eliminación"; body = `<p>¿Querés eliminar este registro de la sesión actual?</p><div class="mt-6 flex justify-end gap-3"><button data-action="close-modal" class="rounded-lg px-3 py-2">Cancelar</button><button data-action="confirm-delete" data-type="${type}" data-id="${id}" class="rounded-lg bg-rose-600 px-3 py-2 font-medium text-white">Eliminar</button></div>`; }
  else if (mode === "configure") { title = `Configurar ${item.name}`; body = `<label for="system-prompt" class="block text-sm font-medium">Prompt del sistema</label><textarea id="system-prompt" rows="7" class="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm dark:border-slate-700 dark:bg-slate-950">${esc(state.prompts[id] || item.systemPrompt)}</textarea><div class="mt-6 flex justify-end"><button data-action="save-prompt" data-id="${id}" class="rounded-lg bg-sky-600 px-3 py-2 font-medium text-white">Guardar cambios</button></div>`; }
  else if (type === "users") { title = item.name; body = `<dl class="grid gap-3 text-sm"><div><dt class="font-medium">Email</dt><dd>${item.email}</dd></div><div><dt class="font-medium">Plan</dt><dd>${item.plan}</dd></div><div><dt class="font-medium">Estado</dt><dd>${item.status}</dd></div></dl>`; }
  else if (type === "skills") { title = item.name; body = `<p>${item.description}</p><p class="mt-4 font-medium">Precio mensual: ${money(item.price)}</p><p class="mt-2">Agentes habilitados: ${data.agents.filter((a) => a.skillIds.includes(id)).length}</p>`; }
  else if (type === "contracts") { title = `Contrato: ${item.client}`; body = `<dl class="grid gap-2 text-sm"><div><dt class="font-medium">Agente</dt><dd>${agent(item.agentId).name}</dd></div><div><dt class="font-medium">Vigencia</dt><dd>${item.start} — ${item.end}</dd></div><div><dt class="font-medium">Total pagado</dt><dd>${money(item.amount)}</dd></div></dl><h4 class="mt-5 font-semibold">Skills contratadas</h4><ul class="mt-2 space-y-2">${item.skillIds.map((skillId) => `<li class="flex justify-between border-b border-slate-200 py-2 dark:border-slate-700"><span>${skill(skillId).name}</span><span>${money(skill(skillId).price)}</span></li>`).join("")}</ul>`; }
  else { title = `${item.type}: ${agent(item.agentId).name}`; body = `<p class="text-sm">${item.summary}</p><p class="mt-3 text-sm text-slate-500">${item.time}</p><h4 class="mt-5 font-semibold">Traza completa</h4><pre class="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">${esc(item.trace)}</pre>`; }
  $("#modal-host").innerHTML = `<div data-action="close-modal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"><div role="dialog" aria-modal="true" aria-labelledby="modal-title" class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"><div class="flex items-start justify-between gap-4"><h2 id="modal-title" class="text-lg font-bold">${title}</h2><button type="button" data-action="close-modal" aria-label="Cerrar diálogo" class="text-xl">×</button></div><div class="mt-4 text-slate-700 dark:text-slate-200">${body}</div></div></div>`;
  $("#modal-host button").focus();
}
function closeModal() { state.modal = null; $("#modal-host").innerHTML = ""; }
function applyTheme(theme) { document.documentElement.classList.toggle("dark", theme === "dark"); localStorage.setItem("agenthub-theme", theme); $("#theme-toggle").setAttribute("aria-pressed", theme === "dark"); }

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action], [data-section]");
  if (!event.target.closest("[data-menu]")) { state.openMenuId = null; render(); }
  if (!control) return;
  if (control.dataset.section) return navigate(control.dataset.section);
  const { action, type, id, menuId } = control.dataset;
  if (action === "toggle-menu") { state.openMenuId = state.openMenuId === menuId ? null : menuId; return render(); }
  if (action === "toggle-skills") { state.expanded.has(id) ? state.expanded.delete(id) : state.expanded.add(id); return renderAgents(); }
  if (action === "detail") return openModal(type, id);
  if (action === "delete") return openModal(type, id, "confirm");
  if (action === "configure") return openModal(type, id, "configure");
  if (action === "confirm-delete") { state.deleted.add(`${type}:${id}`); closeModal(); $("#status-host").textContent = "Registro eliminado durante esta sesión."; return render(); }
  if (action === "save-prompt") { state.prompts[id] = $("#system-prompt").value; closeModal(); $("#status-host").textContent = "Cambios guardados durante esta sesión."; return; }
  if (action === "resolve") { state.resolved.add(id); $("#status-host").textContent = "Error marcado como resuelto."; return renderErrors(); }
  if (action === "close-modal" && (control.matches("button") || event.target === control)) return closeModal();
});
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
$("#theme-toggle").addEventListener("click", () => applyTheme(document.documentElement.classList.contains("dark") ? "light" : "dark"));
applyTheme(localStorage.getItem("agenthub-theme") || "light"); navigate("dashboard"); render();
