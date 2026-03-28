const session = JSON.parse(sessionStorage.getItem("vet_session") || "null");
if (!session) window.location.href = "index.html";


const STORAGE_KEYS = {
    mascotas: "vet_mascotas",
    duenos: "vet_duenos",
    veterinarios: "vet_veterinarios",
};

function getData(key) {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS[key]) || "[]");
}
function setData(key, arr) {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(arr));
}


function initData() {
    if (!getData("mascotas").length) {
        setData("mascotas", [
            { id: 1, nombre: "Max", especie: "Perro", raza: "Golden Retriever", edad: 3, dueno: "John Smith", estado: "Activo" },
            { id: 2, nombre: "Luna", especie: "Gato", raza: "Siamese", edad: 2, dueno: "Emily Johnson", estado: "Activo" },
            { id: 3, nombre: "Charlie", especie: "Perro", raza: "Labrador", edad: 5, dueno: "Michael Brown", estado: "Inactivo" },
            { id: 4, nombre: "Bella", especie: "Gato", raza: "Persa", edad: 4, dueno: "Sarah Davis", estado: "Activo" },
        ]);
    }
    if (!getData("duenos").length) {
        setData("duenos", [
            { id: 1, nombre: "John Smith", email: "john.smith@email.com", telefono: "(555) 123-4567", direccion: "Calle 1 #10-20", mascotas: 1, estado: "Activo" },
            { id: 2, nombre: "Emily Johnson", email: "emily.j@email.com", telefono: "(555) 234-5678", direccion: "Av. Central #5", mascotas: 2, estado: "Activo" },
            { id: 3, nombre: "Michael Brown", email: "mbrown@email.com", telefono: "(555) 345-6789", direccion: "Cra 7 #80-30", mascotas: 1, estado: "Inactivo" },
            { id: 4, nombre: "Sarah Davis", email: "sarah.d@email.com", telefono: "(555) 456-7890", direccion: "Calle 45 #12-3", mascotas: 1, estado: "Activo" },
        ]);
    }
    if (!getData("veterinarios").length) {
        setData("veterinarios", [
            { id: 1, nombre: "Dr. García", especialidad: "Cirugía", contacto: "(555) 111-2222", horario: "Lun-Vie 8am-5pm", estado: "Activo" },
            { id: 2, nombre: "Dra. Martínez", especialidad: "Dermatología", contacto: "(555) 333-4444", horario: "Mar-Sáb 9am-6pm", estado: "Activo" },
            { id: 3, nombre: "Dr. López", especialidad: "Odontología", contacto: "(555) 555-6666", horario: "Lun-Jue 8am-4pm", estado: "Inactivo" },
            { id: 4, nombre: "Dra. Pérez", especialidad: "Oftalmología", contacto: "(555) 777-8888", horario: "Mié-Dom 10am-7pm", estado: "Activo" },
        ]);
    }
}


let currentView = "mascotas";
let editingId = null;
let currentSearch = "";

const contentArea = document.getElementById("content-area");
const bcCurrent = document.getElementById("bc-current");
const welcomeTitle = document.getElementById("welcome-title");
const navItems = document.querySelectorAll(".nav-item");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const btnSave = document.getElementById("btn-save");
const btnCancel = document.getElementById("btn-cancel");
const modalClose = document.getElementById("modal-close");
const toastEl = document.getElementById("toast");
const toastText = document.getElementById("toast-text");
const kpiMascotas = document.getElementById("kpi-mascotas");
const kpiDuenos = document.getElementById("kpi-duenos");
const kpiVets = document.getElementById("kpi-vets");
const headerName = document.getElementById("header-name");
const headerRole = document.getElementById("header-role");
const headerAvatar = document.getElementById("header-avatar");


document.addEventListener("DOMContentLoaded", () => {
    initData();
    setupSession();
    renderView("mascotas");
    updateKPIs();


    navItems.forEach(btn => {
        btn.addEventListener("click", () => {
            currentSearch = "";
            renderView(btn.dataset.view);
        });
    });

  
    document.getElementById("logout-btn").addEventListener("click", () => {
        sessionStorage.removeItem("vet_session");
        window.location.href = "index.html";
    });

 
    modalClose.addEventListener("click", closeModal);
    btnCancel.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) closeModal();
    });

  
    btnSave.addEventListener("click", handleSave);
});


function setupSession() {
    const name = session.name || "Usuario";
    const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    headerName.textContent = name;
    headerRole.textContent = "Veterinario";
    headerAvatar.textContent = initials;
    welcomeTitle.textContent = `Bienvenido, ${name.split(" ")[0]}`;
}


function updateKPIs() {
    kpiMascotas.textContent = getData("mascotas").length;
    kpiDuenos.textContent = getData("duenos").length;
    kpiVets.textContent = getData("veterinarios").length;
}


const VIEW_CONFIG = {
    mascotas: { label: "Mascotas", breadcrumb: "Mascotas" },
    duenos: { label: "Dueños", breadcrumb: "Dueños" },
    veterinarios: { label: "Veterinarios", breadcrumb: "Veterinarios" },
};

function renderView(view) {
    currentView = view;


    navItems.forEach(b => b.classList.toggle("active", b.dataset.view === view));


    bcCurrent.textContent = VIEW_CONFIG[view].breadcrumb;


    contentArea.style.opacity = "0";
    setTimeout(() => {
        contentArea.innerHTML = buildTableHTML(view);
        contentArea.style.opacity = "1";
        contentArea.style.transition = "opacity 0.25s ease";
        bindTableEvents(view);
        renderRows(view);
    }, 120);
}


function buildTableHTML(view) {
    const configs = {
        mascotas: {
            title: "Directorio de Mascotas",
            addBtn: "+ Agregar Mascota",
            placeholder: "Buscar mascotas...",
            headers: ["Nombre", "Especie", "Raza", "Edad", "Dueño", "Estado", "Acciones"],
        },
        duenos: {
            title: "Directorio de Dueños",
            addBtn: "+ Agregar Dueño",
            placeholder: "Buscar dueños...",
            headers: ["Nombre", "Email", "Teléfono", "Dirección", "Mascotas", "Estado", "Acciones"],
        },
        veterinarios: {
            title: "Directorio de Veterinarios",
            addBtn: "+ Agregar Veterinario",
            placeholder: "Buscar veterinarios...",
            headers: ["Nombre", "Especialidad", "Contacto", "Horario", "Estado", "Acciones"],
        },
    };

    const c = configs[view];
    const headersHTML = c.headers.map(h => `<th>${h}</th>`).join("");

    return `
    <div class="table-section">
      <div class="table-toolbar">
        <div class="table-title-wrap">
          <span class="table-title">${c.title}</span>
          <span class="table-count" id="tbl-count">0</span>
        </div>
        <div class="toolbar-right">
          <div class="search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2"/>
              <path d="M21 21l-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <input type="text" id="search-input" placeholder="${c.placeholder}" value="${currentSearch}"/>
          </div>
          <button class="btn-add" id="btn-add-new">${c.addBtn}</button>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead><tr>${headersHTML}</tr></thead>
          <tbody id="table-body"></tbody>
        </table>
      </div>
      <div class="empty-state hidden" id="empty-state">
      </div>
    </div>`;
}

function renderRows(view, filter = currentSearch) {
    const tbody = document.getElementById("table-body");
    const emptyEl = document.getElementById("empty-state");
    const countEl = document.getElementById("tbl-count");
    let data = getData(view);

    if (filter) {
        const q = filter.toLowerCase();
        data = data.filter(row => Object.values(row).some(v => String(v).toLowerCase().includes(q)));
    }

    countEl.textContent = data.length;
    tbody.innerHTML = "";

    if (!data.length) {
        emptyEl.classList.remove("hidden");
        return;
    }
    emptyEl.classList.add("hidden");

    const templateId = {
        mascotas: "tpl-fila-mascota",
        duenos: "tpl-fila-dueno",
        veterinarios: "tpl-fila-vet",
    }[view];

    data.forEach(row => {
        const tpl = document.getElementById(templateId);
        const clone = tpl.content.cloneNode(true);
        const tr = clone.querySelector("tr");
        tr.dataset.id = row.id;

        const avatar = clone.querySelector(".row-avatar");
        const inicial = row.nombre.charAt(0).toUpperCase();
        avatar.textContent = inicial;
        avatar.style.background = stringToColor(row.nombre);
        clone.querySelector(".row-nombre").textContent = row.nombre;


        const badge = clone.querySelector(".badge");
        badge.textContent = row.estado;
        badge.classList.add(row.estado === "Activo" ? "active" : "inactive");


        if (view === "mascotas") {
            clone.querySelector(".col-especie").textContent = row.especie;
            clone.querySelector(".col-raza").textContent = row.raza;
            clone.querySelector(".col-edad").textContent = row.edad + " años";
            clone.querySelector(".col-dueno").textContent = row.dueno;
        }
        if (view === "duenos") {
            clone.querySelector(".col-email").textContent = row.email;
            clone.querySelector(".col-telefono").textContent = row.telefono;
            clone.querySelector(".col-direccion").textContent = row.direccion;
            clone.querySelector(".badge-num").textContent = row.mascotas;
        }
        if (view === "veterinarios") {
            clone.querySelector(".col-especialidad").textContent = row.especialidad;
            clone.querySelector(".col-contacto").textContent = row.contacto;
            clone.querySelector(".col-horario").textContent = row.horario;
        }


        clone.querySelector(".btn-edit").addEventListener("click", () => openEditModal(view, row.id));
        clone.querySelector(".btn-delete").addEventListener("click", () => deleteRow(view, row.id));

        tbody.appendChild(clone);
    });
}


function bindTableEvents(view) {
    document.getElementById("search-input").addEventListener("input", (e) => {
        currentSearch = e.target.value;
        renderRows(view, currentSearch);
    });
    document.getElementById("btn-add-new").addEventListener("click", () => openAddModal(view));
}


function openAddModal(view) {
    editingId = null;
    modalTitle.textContent = {
        mascotas: "Agregar Mascota",
        duenos: "Agregar Dueño",
        veterinarios: "Agregar Veterinario",
    }[view];
    modalBody.innerHTML = buildFormHTML(view, null);
    openModal();
}


function openEditModal(view, id) {
    const data = getData(view);
    const row = data.find(r => r.id === id);
    if (!row) return;
    editingId = id;
    modalTitle.textContent = {
        mascotas: "Editar Mascota",
        duenos: "Editar Dueño",
        veterinarios: "Editar Veterinario",
    }[view];
    modalBody.innerHTML = buildFormHTML(view, row);
    openModal();
}


function buildFormHTML(view, data) {
    const v = data || {};

    if (view === "mascotas") return `
    ${field("nombre", "Nombre", "text", v.nombre || "", "Ej: Max")}
    ${field("especie", "Especie", "select", v.especie || "", "", ["Perro", "Gato", "Ave", "Reptil", "Otro"])}
    ${field("raza", "Raza", "text", v.raza || "", "Ej: Golden Retriever")}
    ${field("edad", "Edad (años)", "number", v.edad || "", "Ej: 3")}
    ${field("dueno", "Dueño", "text", v.dueno || "", "Nombre del dueño")}
    ${field("estado", "Estado", "select", v.estado || "Activo", "", ["Activo", "Inactivo"])}`;

    if (view === "duenos") return `
    ${field("nombre", "Nombre completo", "text", v.nombre || "", "Ej: John Smith")}
    ${field("email", "Correo electrónico", "email", v.email || "", "Ej: john@email.com")}
    ${field("telefono", "Teléfono", "text", v.telefono || "", "Ej: (555) 123-4567")}
    ${field("direccion", "Dirección", "text", v.direccion || "", "Ej: Calle 10 #5-20")}
    ${field("estado", "Estado", "select", v.estado || "Activo", "", ["Activo", "Inactivo"])}`;

    if (view === "veterinarios") return `
    ${field("nombre", "Nombre completo", "text", v.nombre || "", "Ej: Dr. García")}
    ${field("especialidad", "Especialidad", "text", v.especialidad || "", "Ej: Cirugía")}
    ${field("contacto", "Contacto", "text", v.contacto || "", "Ej: (555) 111-2222")}
    ${field("horario", "Horario", "text", v.horario || "", "Ej: Lun-Vie 8am-5pm")}
    ${field("estado", "Estado", "select", v.estado || "Activo", "", ["Activo", "Inactivo"])}`;
}

function field(id, label, type, value, placeholder, options = []) {
    if (type === "select") {
        const opts = options.map(o => `<option value="${o}" ${value === o ? "selected" : ""}>${o}</option>`).join("");
        return `<div class="form-field" id="field-${id}">
      <label for="${id}">${label}</label>
      <select id="${id}">${opts}</select>
      <span class="field-err">Este campo es obligatorio.</span>
    </div>`;
    }
    return `<div class="form-field" id="field-${id}">
    <label for="${id}">${label}</label>
    <input type="${type}" id="${id}" value="${value}" placeholder="${placeholder}" />
    <span class="field-err">Este campo es obligatorio.</span>
  </div>`;
}


function handleSave() {
    const view = currentView;
    const requiredFields = {
        mascotas: ["nombre", "especie", "raza", "edad", "dueno", "estado"],
        duenos: ["nombre", "email", "telefono", "direccion", "estado"],
        veterinarios: ["nombre", "especialidad", "contacto", "horario", "estado"],
    }[view];


    let hasError = false;
    requiredFields.forEach(f => {
        const el = document.getElementById(f);
        const wrap = document.getElementById("field-" + f);
        const val = el ? el.value.trim() : "";
        if (!val) {
            wrap.classList.add("has-error");
            hasError = true;
        } else {
            wrap.classList.remove("has-error");
        }
    });
    if (hasError) return;

    const data = getData(view);

    if (editingId) {

        const idx = data.findIndex(r => r.id === editingId);
        if (idx !== -1) data[idx] = { ...data[idx], ...readFormValues(view) };
        showToast("Registro actualizado correctamente ✓");
    } else {

        const newId = data.length ? Math.max(...data.map(r => r.id)) + 1 : 1;
        const newRow = { id: newId, ...readFormValues(view) };
        if (view === "duenos") newRow.mascotas = 0;
        data.push(newRow);
        showToast("Registro creado correctamente ✓");
    }

    setData(view, data);
    updateKPIs();
    closeModal();
    renderRows(view);
    document.getElementById("tbl-count").textContent = getData(view).length;
}

function readFormValues(view) {
    const g = id => document.getElementById(id)?.value.trim() || "";
    if (view === "mascotas") return { nombre: g("nombre"), especie: g("especie"), raza: g("raza"), edad: parseInt(g("edad")) || 0, dueno: g("dueno"), estado: g("estado") };
    if (view === "duenos") return { nombre: g("nombre"), email: g("email"), telefono: g("telefono"), direccion: g("direccion"), estado: g("estado") };
    if (view === "veterinarios") return { nombre: g("nombre"), especialidad: g("especialidad"), contacto: g("contacto"), horario: g("horario"), estado: g("estado") };
}


function deleteRow(view, id) {
    if (!confirm("¿Estás seguro de que deseas eliminar este registro?")) return;
    const data = getData(view).filter(r => r.id !== id);
    setData(view, data);
    updateKPIs();
    renderRows(view);
    document.getElementById("tbl-count").textContent = data.length;
    showToast("Registro eliminado correctamente ✓");
}


function openModal() { modalOverlay.classList.remove("hidden"); document.body.style.overflow = "hidden"; }
function closeModal() { modalOverlay.classList.add("hidden"); document.body.style.overflow = ""; }


function showToast(msg) {
    toastText.textContent = msg;
    toastEl.classList.remove("hidden");
    setTimeout(() => toastEl.classList.add("hidden"), 3000);
}


function stringToColor(str) {
    const colors = ["#2D9E7E", "#3B82F6", "#8B5CF6", "#F97316", "#EF4444", "#EC4899", "#14B8A6", "#F59E0B"];
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
}