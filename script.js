// ── Cargar proyectos del localStorage ──
let proyectos = JSON.parse(localStorage.getItem('expotecnica_proyectos') || '[]');

// ── Guardar en localStorage ──
function guardar() {
    localStorage.setItem('expotecnica_proyectos', JSON.stringify(proyectos));
}

// ── Clasificar por puntaje ──
function clasificar(puntaje) {
    if (puntaje >= 90) return { texto: 'Excelente', clase: 'badge-excelente' };
    if (puntaje >= 80) return { texto: 'Muy bueno', clase: 'badge-muybueno' };
    if (puntaje >= 70) return { texto: 'Bueno', clase: 'badge-bueno' };
    return { texto: 'En proceso', clase: 'badge-proceso' };
}

// ── Validar formulario ──
function validar() {
    const campos = ['nombre', 'integrantes', 'especialidad', 'categoria', 'estado', 'descripcion'];
    let valido = true;

    campos.forEach(id => {
        const val = document.getElementById(id).value.trim();
        const err = document.getElementById('err-' + id);
        if (!val) { err.classList.add('visible'); valido = false; }
        else { err.classList.remove('visible'); }
    });

    const puntaje = parseFloat(document.getElementById('puntaje').value);
    const errP = document.getElementById('err-puntaje');
    if (isNaN(puntaje) || puntaje < 0 || puntaje > 100) {
        errP.classList.add('visible'); valido = false;
    } else {
        errP.classList.remove('visible');
    }

    return valido;
}

// ── Agregar proyecto ──
function agregarProyecto() {
    if (!validar()) return;

    const proyecto = {
        id: Date.now(),
        nombre: document.getElementById('nombre').value.trim(),
        integrantes: document.getElementById('integrantes').value.trim(),
        especialidad: document.getElementById('especialidad').value,
        categoria: document.getElementById('categoria').value,
        descripcion: document.getElementById('descripcion').value.trim(),
        estado: document.getElementById('estado').value,
        puntaje: parseFloat(document.getElementById('puntaje').value),
        fecha: new Date().toLocaleDateString('es-CR')
    };

    proyectos.push(proyecto);
    guardar();
    renderTabla(proyectos);
    actualizarEstadisticas();
    limpiarFormulario();
}

// ── Limpiar formulario ──
function limpiarFormulario() {
    ['nombre', 'integrantes', 'especialidad', 'categoria', 'estado', 'descripcion', 'puntaje']
        .forEach(id => document.getElementById(id).value = '');
    document.querySelectorAll('.error-msg').forEach(e => e.classList.remove('visible'));
}

// ── Renderizar tabla ──
function renderTabla(lista) {
    const tbody = document.getElementById('cuerpo-tabla');
    if (!lista.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="sin-proyectos">No hay proyectos que mostrar.</td></tr>';
        return;
    }
    tbody.innerHTML = lista.map((p, i) => {
        const c = clasificar(p.puntaje);
        return `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${p.nombre}</strong></td>
        <td>${p.especialidad}</td>
        <td>${p.categoria}</td>
        <td>${p.estado}</td>
        <td><strong>${p.puntaje}</strong></td>
        <td><span class="badge ${c.clase}">${c.texto}</span></td>
        <td>${p.fecha}</td>
        <td>
          <button class="btn-tabla btn-ver"      onclick="verDetalle(${p.id})">👁 Ver</button>
          <button class="btn-tabla btn-eliminar" onclick="eliminar(${p.id})">🗑</button>
        </td>
      </tr>`;
    }).join('');
}

// ── Eliminar proyecto ──
function eliminar(id) {
    if (!confirm('¿Eliminar este proyecto?')) return;
    proyectos = proyectos.filter(p => p.id !== id);
    guardar();
    filtrar();
    actualizarEstadisticas();
}

// ── Ver detalle en modal ──
function verDetalle(id) {
    const p = proyectos.find(p => p.id === id);
    if (!p) return;
    const c = clasificar(p.puntaje);
    document.getElementById('modal-titulo').textContent = p.nombre;
    document.getElementById('modal-contenido').innerHTML = `
    <div class="modal-campo">
      <div class="etiqueta-modal">Integrantes</div>
      <div class="valor-modal">${p.integrantes}</div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Especialidad</div>
      <div class="valor-modal">${p.especialidad}</div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Categoría</div>
      <div class="valor-modal">${p.categoria}</div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Descripción</div>
      <div class="valor-modal">${p.descripcion}</div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Estado</div>
      <div class="valor-modal">${p.estado}</div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Puntaje</div>
      <div class="valor-modal">${p.puntaje} — <span class="badge ${c.clase}">${c.texto}</span></div>
    </div>
    <div class="modal-campo">
      <div class="etiqueta-modal">Fecha de registro</div>
      <div class="valor-modal">${p.fecha}</div>
    </div>
  `;
    document.getElementById('modal-overlay').classList.add('abierto');
}

// ── Cerrar modal ──
function cerrarModal(e) {
    if (e.target === document.getElementById('modal-overlay')) cerrarModalBtn();
}
function cerrarModalBtn() {
    document.getElementById('modal-overlay').classList.remove('abierto');
}

// ── Filtrar proyectos ──
function filtrar() {
    const buscar = document.getElementById('buscar').value.toLowerCase();
    const esp = document.getElementById('filtro-esp').value;
    const cat = document.getElementById('filtro-cat').value;

    const resultado = proyectos.filter(p => {
        const coincideNombre = p.nombre.toLowerCase().includes(buscar);
        const coincideEsp = !esp || p.especialidad === esp;
        const coincideCat = !cat || p.categoria === cat;
        return coincideNombre && coincideEsp && coincideCat;
    });
    renderTabla(resultado);
}

// ── Limpiar filtros ──
function limpiarFiltros() {
    document.getElementById('buscar').value = '';
    document.getElementById('filtro-esp').value = '';
    document.getElementById('filtro-cat').value = '';
    renderTabla(proyectos);
}

// ── Actualizar estadísticas ──
function actualizarEstadisticas() {
    const total = proyectos.length;
    const promedio = total
        ? (proyectos.reduce((s, p) => s + p.puntaje, 0) / total).toFixed(1)
        : '0.0';
    const excelentes = proyectos.filter(p => p.puntaje >= 90).length;
    const proceso = proyectos.filter(p => p.puntaje < 70).length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-promedio').textContent = promedio;
    document.getElementById('stat-excelente').textContent = excelentes;
    document.getElementById('stat-proceso').textContent = proceso;
}

// ── Inicializar al cargar ──
renderTabla(proyectos);
actualizarEstadisticas();