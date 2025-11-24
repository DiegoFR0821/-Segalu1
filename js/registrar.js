// public/js/registrar.js  — BUG‑FIX: garantiza que tras guardar
// vuelve al menú (menu.html) y NO a estado.html
// -------------------------------------------------------------------
// • Si el formulario se abre en modo edición → UPDATE
// • Si es nuevo → INSERT
// • Siempre pone editable=false y redirige a menu.html
// -------------------------------------------------------------------

import { supabase } from './supabase.js';

let registroId = null;   // se rellena si hay registro previo
let modoEdicion = false; // true cuando editable=true

/* -------------------- precargar datos si existen ------------------ */
(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return (location.href = 'index.html');

  const { data } = await supabase
    .from('event_registrations')
    .select('*')
    .eq('user_id', session.user.id)
    .maybeSingle(); // <--- Cambiado de .single() a .maybeSingle()

  if (data) {
    registroId  = data.id;
    modoEdicion = data.editable; // solo puedes editar si admin lo habilitó
    // Rellena los campos del form si quieres (omito por brevedad)
  }
})();

/* -------------------- listeners -------------------- */
const form = document.getElementById('registrationForm');
form?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(form);

  const payload = {
    start_time:             fd.get('start_time'),
    promotion_name:         fd.get('promotion_name'),
    promotion_color_text:   fd.get('promotion_color_text'),
    promotion_color_picker: fd.get('promotion_color_picker'),
    phone:                  fd.get('phone'),
    bocaditos_dulces:       fd.get('bocaditos_dulces'),
    bocaditos_salados:      fd.get('bocaditos_salados'),
    carne_selection:        fd.get('carne_selection'),
    arroz_selection:        fd.get('arroz_selection'),
    ensalada_selection:     fd.get('ensalada_selection'),
    torta_model:            fd.get('torta_model'),
    hora_loca:              fd.get('hora_loca'),
    alumnos_list_url:       ''
  };

  let idActual;

  if (registroId && modoEdicion) {
    /* UPDATE */
    const { data, error } = await supabase
      .from('event_registrations')
      .update(payload)
      .eq('id', registroId)
      .select('id')
      .maybeSingle(); // <--- Cambiado de .single() a .maybeSingle()
    if (error) { alert(error.message); return; }
    idActual = data?.id;
  } else if (!registroId) {
    /* INSERT (primer registro) */
    const { data, error } = await supabase
      .from('event_registrations')
      .insert(payload)
      .select('id')
      .maybeSingle(); // <--- Cambiado de .single() a .maybeSingle()
    if (error) { alert(error.message); return; }
    idActual = data?.id;
  } else {
    return alert('No tienes permiso para editar este registro.');
  }

  /* Bloquear de nuevo la edición */
  await supabase
    .from('event_registrations')
    .update({ editable: false })
    .eq('id', idActual);

  alert('Registro guardado con éxito');
  location.href = 'menu.html'; // ← redirección fija al menú
});

/* Botón volver al menú directamente (sin sesiónStorage) */
const backBtn = document.getElementById('backToMenu');
backBtn?.addEventListener('click', () => location.href = 'menu.html');
/* ──────────────────────
     BOTÓN “REGRESAR”
  ────────────────────── */
  backBtn?.addEventListener('click', async e => {
    e.preventDefault();
    // Lógica dinámica para regresar según origen o rol
    const origen = sessionStorage.getItem('origen_registro');
    if (origen) {
      sessionStorage.removeItem('origen_registro');
      window.location.href = origen;
      return;
    }
    // Si no hay origen, buscar rol en Supabase
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      window.location.href = 'index.html';
      return;
    }
    const userId = session.user.id;
    const { data, error } = await supabase
      .from('usuarios')
      .select('rol')
      .eq('id', userId)
      .single();
    if (error || !data) {
      window.location.href = 'menu.html';
      return;
    }
    if (data.rol === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'menu.html';
    }
  });