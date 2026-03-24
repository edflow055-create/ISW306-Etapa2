/**
 * ============================================================
 *  ContactHub · app.js
 *  ISW-306 · Proyecto Integrador · Etapa 2
 *  Dinamismo y Lógica en el Cliente
 * ============================================================
 *
 *  Funcionalidades implementadas:
 *  1. Validaciones en tiempo real (campos vacíos, email, longitud, formato)
 *  2. Manipulación del DOM (getElementById, querySelector, innerHTML, classList)
 *  3. Persistencia temporal con LocalStorage
 * ============================================================
 */

'use strict';

/* ══════════════════════════════════════════
   1. CONSTANTES Y REFERENCIAS AL DOM
   ══════════════════════════════════════════ */

const STORAGE_KEY = 'contacthub_contactos';

// Formulario y campos
const formulario   = document.getElementById('contactForm');
const inputNombre  = document.getElementById('nombre');
const inputCorreo  = document.getElementById('correo');
const inputTel     = document.getElementById('telefono');
const selectCat    = document.getElementById('categoria');
const textNotas    = document.getElementById('notas');

// Mensajes de error individuales
const errorNombre   = document.getElementById('errorNombre');
const errorCorreo   = document.getElementById('errorCorreo');
const errorTelefono = document.getElementById('errorTelefono');
const errorCategoria= document.getElementById('errorCategoria');

// Grupos de campos (para clases CSS)
const grupoNombre   = document.getElementById('fieldNombre');
const grupoCorreo   = document.getElementById('fieldCorreo');
const grupoTelefono = document.getElementById('fieldTelefono');
const grupoCategoria= document.getElementById('fieldCategoria');

// Mensaje global, lista y controles
const mensajeGlobal  = document.getElementById('globalMessage');
const listaContactos = document.getElementById('contactList');
const estadoVacio    = document.getElementById('emptyState');
const contador       = document.getElementById('contactCounter');
const charCount      = document.getElementById('charCount');
const inputBusqueda  = document.getElementById('searchInput');
const btnLimpiar     = document.getElementById('btnLimpiar');
const btnBorrarTodo  = document.getElementById('btnBorrarTodo');


/* ══════════════════════════════════════════
   2. UTILIDADES DE VALIDACIÓN
   ══════════════════════════════════════════ */

/**
 * Valida que el nombre tenga al menos 3 caracteres
 * y solo contenga letras, tildes y espacios.
 * @param {string} valor - Texto a validar
 * @returns {string} Mensaje de error o cadena vacía si es válido
 */
function validarNombre(valor) {
  const texto = valor.trim();
  if (texto === '') return '⚠ El nombre no puede estar vacío.';
  if (texto.length < 3) return '⚠ El nombre debe tener al menos 3 caracteres.';
  if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(texto)) return '⚠ Solo se permiten letras y espacios.';
  return '';
}

/**
 * Valida el formato de correo electrónico con expresión regular.
 * @param {string} valor
 * @returns {string} Mensaje de error o cadena vacía
 */
function validarCorreo(valor) {
  const texto = valor.trim();
  if (texto === '') return '⚠ El correo no puede estar vacío.';
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!regexEmail.test(texto)) return '⚠ Ingresa un correo electrónico válido.';
  return '';
}

/**
 * Valida el formato de teléfono (acepta: 000-000-0000 o 10 dígitos).
 * @param {string} valor
 * @returns {string} Mensaje de error o cadena vacía
 */
function validarTelefono(valor) {
  const texto = valor.trim();
  if (texto === '') return '⚠ El teléfono no puede estar vacío.';
  const regexTel = /^[\d\-\+\s\(\)]{7,15}$/;
  if (!regexTel.test(texto)) return '⚠ Formato de teléfono no válido.';
  return '';
}

/**
 * Valida que se haya seleccionado una categoría.
 * @param {string} valor
 * @returns {string} Mensaje de error o cadena vacía
 */
function validarCategoria(valor) {
  if (valor === '' || valor === null) return '⚠ Selecciona una categoría.';
  return '';
}


/* ══════════════════════════════════════════
   3. MANIPULACIÓN DEL DOM — FEEDBACK VISUAL
   ══════════════════════════════════════════ */

/**
 * Muestra u oculta el mensaje de error de un campo específico
 * y aplica clases CSS para feedback visual.
 *
 * @param {HTMLElement} grupoEl  - Contenedor del campo (.field-group)
 * @param {HTMLElement} errorEl  - Párrafo donde se muestra el error
 * @param {string}      mensaje  - Texto de error; '' si no hay error
 */
function mostrarFeedbackCampo(grupoEl, errorEl, mensaje) {
  if (mensaje) {
    // Hay error: mostrar mensaje y clases de error
    errorEl.innerHTML = mensaje;
    grupoEl.classList.add('has-error');
    grupoEl.classList.remove('is-valid');
    grupoEl.querySelector('.field-input').classList.add('input-error');
    grupoEl.querySelector('.field-input').classList.remove('input-ok');
  } else {
    // Sin error: limpiar y marcar como válido
    errorEl.innerHTML = '';
    grupoEl.classList.remove('has-error');
    grupoEl.classList.add('is-valid');
    grupoEl.querySelector('.field-input').classList.remove('input-error');
    grupoEl.querySelector('.field-input').classList.add('input-ok');
  }
}

/**
 * Muestra un mensaje global de éxito o error en la parte superior del formulario.
 * Se oculta automáticamente después de 4 segundos.
 *
 * @param {string}  texto - Mensaje a mostrar
 * @param {'success'|'error'} tipo - Tipo de mensaje
 */
function mostrarMensajeGlobal(texto, tipo) {
  mensajeGlobal.innerHTML = texto;
  mensajeGlobal.className = `global-message ${tipo}`;  // classList implícito
  mensajeGlobal.classList.remove('hidden');

  // Ocultar automáticamente después de 4s
  clearTimeout(mensajeGlobal._timeout);
  mensajeGlobal._timeout = setTimeout(() => {
    mensajeGlobal.classList.add('hidden');
  }, 4000);
}

/**
 * Limpia todos los estados de error/éxito del formulario.
 */
function limpiarFeedbackFormulario() {
  const grupos  = [grupoNombre, grupoCorreo, grupoTelefono, grupoCategoria];
  const errores = [errorNombre, errorCorreo, errorTelefono, errorCategoria];

  grupos.forEach((grupo, i) => {
    errores[i].innerHTML = '';
    grupo.classList.remove('has-error', 'is-valid');
    const input = grupo.querySelector('.field-input');
    if (input) input.classList.remove('input-error', 'input-ok');
  });

  mensajeGlobal.classList.add('hidden');
}


/* ══════════════════════════════════════════
   4. VALIDACIONES EN TIEMPO REAL (blur/input)
   ══════════════════════════════════════════ */

// Validar nombre al salir del campo
inputNombre.addEventListener('blur', function () {
  const error = validarNombre(this.value);
  mostrarFeedbackCampo(grupoNombre, errorNombre, error);
});

// Validar correo al salir del campo
inputCorreo.addEventListener('blur', function () {
  const error = validarCorreo(this.value);
  mostrarFeedbackCampo(grupoCorreo, errorCorreo, error);
});

// Validar teléfono al salir del campo
inputTel.addEventListener('blur', function () {
  const error = validarTelefono(this.value);
  mostrarFeedbackCampo(grupoTelefono, errorTelefono, error);
});

// Validar categoría al cambiar selección
selectCat.addEventListener('change', function () {
  const error = validarCategoria(this.value);
  mostrarFeedbackCampo(grupoCategoria, errorCategoria, error);
});

// Actualizar contador de caracteres en textarea (tiempo real)
textNotas.addEventListener('input', function () {
  charCount.textContent = this.value.length;
});

// Limpiar error de nombre mientras el usuario escribe
inputNombre.addEventListener('input', function () {
  if (grupoNombre.classList.contains('has-error')) {
    const error = validarNombre(this.value);
    mostrarFeedbackCampo(grupoNombre, errorNombre, error);
  }
});

// Limpiar error de correo mientras el usuario escribe
inputCorreo.addEventListener('input', function () {
  if (grupoCorreo.classList.contains('has-error')) {
    const error = validarCorreo(this.value);
    mostrarFeedbackCampo(grupoCorreo, errorCorreo, error);
  }
});

// Limpiar error de teléfono mientras el usuario escribe
inputTel.addEventListener('input', function () {
  if (grupoTelefono.classList.contains('has-error')) {
    const error = validarTelefono(this.value);
    mostrarFeedbackCampo(grupoTelefono, errorTelefono, error);
  }
});


/* ══════════════════════════════════════════
   5. ENVÍO DEL FORMULARIO
   ══════════════════════════════════════════ */

formulario.addEventListener('submit', function (evento) {
  // Prevenir recarga de página
  evento.preventDefault();

  // Ejecutar todas las validaciones al enviar
  const errNombre   = validarNombre(inputNombre.value);
  const errCorreo   = validarCorreo(inputCorreo.value);
  const errTelefono = validarTelefono(inputTel.value);
  const errCategoria= validarCategoria(selectCat.value);

  // Mostrar feedback de cada campo
  mostrarFeedbackCampo(grupoNombre,   errorNombre,   errNombre);
  mostrarFeedbackCampo(grupoCorreo,   errorCorreo,   errCorreo);
  mostrarFeedbackCampo(grupoTelefono, errorTelefono, errTelefono);
  mostrarFeedbackCampo(grupoCategoria,errorCategoria,errCategoria);

  // Si hay algún error, detener el proceso
  if (errNombre || errCorreo || errTelefono || errCategoria) {
    mostrarMensajeGlobal('⚠ Corrige los errores antes de continuar.', 'error');
    // Enfocar el primer campo con error
    if (errNombre)   { inputNombre.focus(); return; }
    if (errCorreo)   { inputCorreo.focus(); return; }
    if (errTelefono) { inputTel.focus();    return; }
    return;
  }

  // Verificar correo duplicado en LocalStorage
  const contactosActuales = cargarContactos();
  const correoExiste = contactosActuales.some(
    (c) => c.correo.toLowerCase() === inputCorreo.value.trim().toLowerCase()
  );

  if (correoExiste) {
    mostrarFeedbackCampo(grupoCorreo, errorCorreo, '⚠ Este correo ya está registrado.');
    inputCorreo.focus();
    return;
  }

  // Crear objeto contacto
  const nuevoContacto = {
    id:        Date.now(),
    nombre:    inputNombre.value.trim(),
    correo:    inputCorreo.value.trim().toLowerCase(),
    telefono:  inputTel.value.trim(),
    categoria: selectCat.value,
    notas:     textNotas.value.trim(),
    fecha:     new Date().toLocaleDateString('es-DO', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  };

  // Guardar en LocalStorage
  guardarContacto(nuevoContacto);

  // Mostrar mensaje de éxito en el DOM (sin recargar página)
  mostrarMensajeGlobal(`✔ ¡Contacto <strong>${nuevoContacto.nombre}</strong> guardado correctamente!`, 'success');

  // Renderizar la lista actualizada
  renderizarContactos();
  actualizarContador();

  // Resetear formulario
  formulario.reset();
  charCount.textContent = '0';
  limpiarFeedbackFormulario();
});


/* ══════════════════════════════════════════
   6. PERSISTENCIA — LOCALSTORAGE
   ══════════════════════════════════════════ */

/**
 * Carga el arreglo de contactos desde LocalStorage.
 * @returns {Array} Arreglo de objetos contacto
 */
function cargarContactos() {
  const datos = localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos) : [];
}

/**
 * Guarda un nuevo contacto en LocalStorage.
 * @param {Object} contacto - Objeto contacto a guardar
 */
function guardarContacto(contacto) {
  const contactos = cargarContactos();
  contactos.push(contacto);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contactos));
}

/**
 * Elimina un contacto de LocalStorage por su ID.
 * @param {number} id - ID del contacto a eliminar
 */
function eliminarContacto(id) {
  const contactos = cargarContactos().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contactos));
}

/**
 * Elimina TODOS los contactos del LocalStorage.
 */
function borrarTodosLosContactos() {
  localStorage.removeItem(STORAGE_KEY);
}


/* ══════════════════════════════════════════
   7. RENDERIZADO DEL DOM — LISTA DE CONTACTOS
   ══════════════════════════════════════════ */

/**
 * Obtiene las iniciales del nombre para el avatar.
 * @param {string} nombre
 * @returns {string} 1–2 iniciales en mayúscula
 */
function obtenerIniciales(nombre) {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0))
    .join('');
}

/**
 * Construye el HTML de una tarjeta de contacto.
 * @param {Object} contacto - Objeto contacto
 * @returns {string} HTML de la tarjeta
 */
function crearTarjetaHTML(contacto) {
  const iniciales = obtenerIniciales(contacto.nombre);
  const catClass  = 'cat-' + contacto.categoria.toLowerCase();
  const notasHTML = contacto.notas
    ? `<p class="card-notas">"${contacto.notas}"</p>`
    : '';

  return `
    <article class="contact-card" data-id="${contacto.id}" role="listitem">
      <div class="card-avatar">${iniciales}</div>
      <div class="card-body">
        <p class="card-name">${contacto.nombre}</p>
        <p class="card-meta">✉ <a href="mailto:${contacto.correo}">${contacto.correo}</a></p>
        <p class="card-meta">📞 ${contacto.telefono}</p>
        ${notasHTML}
        <span class="card-badge ${catClass}">${contacto.categoria}</span>
      </div>
      <div class="card-actions">
        <button
          class="btn-delete"
          data-id="${contacto.id}"
          title="Eliminar contacto"
          aria-label="Eliminar contacto ${contacto.nombre}"
        >✕</button>
        <span class="card-date">${contacto.fecha}</span>
      </div>
    </article>
  `;
}

/**
 * Renderiza todos los contactos en el DOM.
 * Aplica filtro de búsqueda si hay texto en el input de búsqueda.
 */
function renderizarContactos() {
  const terminoBusqueda = inputBusqueda.value.toLowerCase().trim();
  let contactos = cargarContactos();

  // Filtrar por búsqueda
  if (terminoBusqueda !== '') {
    contactos = contactos.filter((c) =>
      c.nombre.toLowerCase().includes(terminoBusqueda) ||
      c.correo.toLowerCase().includes(terminoBusqueda) ||
      c.categoria.toLowerCase().includes(terminoBusqueda)
    );
  }

  // Mostrar / ocultar estado vacío usando classList
  if (contactos.length === 0) {
    estadoVacio.classList.remove('hidden');
    listaContactos.innerHTML = '';

    if (terminoBusqueda !== '' && cargarContactos().length > 0) {
      estadoVacio.querySelector('.empty-title').textContent = 'Sin resultados';
      estadoVacio.querySelector('.empty-sub').textContent  = `No se encontraron contactos con "${terminoBusqueda}".`;
    } else {
      estadoVacio.querySelector('.empty-title').textContent = 'Sin contactos aún';
      estadoVacio.querySelector('.empty-sub').textContent  = 'Completa el formulario para agregar tu primer contacto.';
    }
  } else {
    estadoVacio.classList.add('hidden');
    // Construir HTML de todas las tarjetas e insertarlo con innerHTML
    listaContactos.innerHTML = contactos
      .slice()
      .reverse()   // más reciente primero
      .map(crearTarjetaHTML)
      .join('');
  }
}

/**
 * Actualiza el contador de contactos en el header.
 */
function actualizarContador() {
  const total = cargarContactos().length;
  contador.textContent = `${total} contacto${total !== 1 ? 's' : ''} guardado${total !== 1 ? 's' : ''}`;
}


/* ══════════════════════════════════════════
   8. EVENTOS DE LA LISTA
   ══════════════════════════════════════════ */

// Delegación de eventos: eliminar contacto al hacer clic en ✕
listaContactos.addEventListener('click', function (evento) {
  const botonEliminar = evento.target.closest('.btn-delete');
  if (!botonEliminar) return;

  const idContacto = Number(botonEliminar.dataset.id);
  const tarjeta    = botonEliminar.closest('.contact-card');
  const nombre     = tarjeta.querySelector('.card-name').textContent;

  // Animación de salida antes de eliminar
  tarjeta.style.transition  = 'opacity 0.25s, transform 0.25s';
  tarjeta.style.opacity     = '0';
  tarjeta.style.transform   = 'translateX(20px)';

  setTimeout(() => {
    eliminarContacto(idContacto);
    renderizarContactos();
    actualizarContador();
    mostrarMensajeGlobal(`🗑 Contacto <strong>${nombre}</strong> eliminado.`, 'error');
  }, 250);
});

// Búsqueda en tiempo real
inputBusqueda.addEventListener('input', function () {
  renderizarContactos();
});

// Botón: limpiar formulario
btnLimpiar.addEventListener('click', function () {
  formulario.reset();
  charCount.textContent = '0';
  limpiarFeedbackFormulario();
});

// Botón: borrar todos los contactos
btnBorrarTodo.addEventListener('click', function () {
  const total = cargarContactos().length;
  if (total === 0) {
    mostrarMensajeGlobal('⚠ No hay contactos para eliminar.', 'error');
    return;
  }

  const confirmacion = confirm(`¿Estás seguro de que deseas eliminar los ${total} contacto(s)?`);
  if (confirmacion) {
    borrarTodosLosContactos();
    renderizarContactos();
    actualizarContador();
    mostrarMensajeGlobal('🗑 Todos los contactos fueron eliminados.', 'error');
  }
});


/* ══════════════════════════════════════════
   9. INICIALIZACIÓN
   ══════════════════════════════════════════ */

/**
 * Función de inicialización ejecutada al cargar la página.
 * Carga los datos persistidos y renderiza la interfaz.
 */
function inicializar() {
  renderizarContactos();
  actualizarContador();
}

// Ejecutar al cargar el DOM
document.addEventListener('DOMContentLoaded', inicializar);
