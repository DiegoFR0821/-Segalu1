/* public/js/permiso-navegacion.js */
import { supabase } from './supabase.js';

/* ───────────────────────────────
   1)  ENVÍO DEL FORMULARIO
──────────────────────────────── */
const form = document.getElementById('permissionForm');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();

  /* Sesión */
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return (location.href = 'index.html');

  /* Buscar ID del registro del usuario (único) */
  const { data: reg } = await supabase
    .from('event_registrations')
    .select('id')
    .eq('user_id', session.user.id)
    .single();

  if (!reg) {
    alert('Aún no has registrado tu evento.');
    return;
  }

  /* Insertar la solicitud */
  const mensaje = form.mensaje_solicitud.value.trim();
  if (!mensaje) return alert('Escribe un mensaje.');

  const { error } = await supabase
    .from('modification_requests')
    .insert({
      registro_id: reg.id,
      mensaje
    });

  if (error) {
    alert('Error al solicitar: ' + error.message);
    console.error(error);
    return;
  }

  alert('¡Solicitud enviada! Espera la respuesta del administrador.');
  form.reset();
});

/* ───────────────────────────────
   2)  BOTONES DE NAVEGACIÓN
──────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const backBtn   = document.getElementById('backToMenu');
  const estadoBtn = document.getElementById('goToEstado');

  /* Botón REGRESAR con lógica de rol */
  backBtn?.addEventListener('click', async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return (location.href = 'index.html');

    const { data } = await supabase
      .from('usuarios')
      .select('rol')
      .eq('id', session.user.id)
      .single();

    if (data?.rol === 'admin') {
      location.href = 'admin.html';
    } else {
      location.href = 'menu.html';
    }
  });

  /* Botón ESTADO */
  estadoBtn?.addEventListener('click', () => {
    location.href = 'estado.html';
  });
});
