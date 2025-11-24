// public/js/estado.js — cliente ve su estado (pendiente, aprobado, modificado, rechazado)
// --------------------------------------------------------------------------------------
// • Muestra el estado actual del evento del usuario logueado.
// • Se actualiza en tiempo real vía Postgres → realtime (opcional, plan pro).
// • Botón «Regresar» vuelve a menu.html.
// • Requiere que el script se cargue con <script type="module" src="js/estado.js"></script>
// --------------------------------------------------------------------------------------

import { supabase } from './supabase.js';

const estadoValor = document.getElementById('estadoValor');
const clases = {
  pendiente : 'estado-enproceso',   // color ámbar
  aprobado  : 'estado-terminado',   // color verde
  modificado: 'estado-completado',  // color azul / info
  rechazado : 'estado-cancelado'    // color rojo
};

/*───────────────────────────────────────────────────────────
  1  Sesión y user_id
──────────────────────────────────────────────────────────*/
const { data: { session } } = await supabase.auth.getSession();
if (!session) location.href = 'index.html';

const userId = session.user.id;

/*───────────────────────────────────────────────────────────
  2  Estado inicial + pintar UI
──────────────────────────────────────────────────────────*/
actualizarUI(await obtenerEstado());

/*───────────────────────────────────────────────────────────
  3  Tiempo real (opcional)
──────────────────────────────────────────────────────────*/
try {
  supabase
    .channel('estado-user-' + userId)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'event_registrations', filter: `user_id=eq.${userId}` },
      payload => actualizarUI(payload.new.estado)
    )
    .subscribe();
} catch { /* realtime no disponible (plan free) → se ignora */ }

/*───────────────────────────────────────────────────────────
  4  Botón Regresar
──────────────────────────────────────────────────────────*/
document.getElementById('backToMenu')?.addEventListener('click', () => {
  location.href = 'menu.html';
});

/*───────────────────────────────────────────────────────────
  Helpers
──────────────────────────────────────────────────────────*/
async function obtenerEstado () {
  const { data } = await supabase
    .from('event_registrations')
    .select('estado')
    .eq('user_id', userId)
    .maybeSingle();               // evita 406 cuando aún no hay registro
  return data?.estado ?? 'pendiente';
}

function actualizarUI (estado) {
  if (!estado) return;
  // Texto capitalizado
  estadoValor.textContent = estado.charAt(0).toUpperCase() + estado.slice(1);
  // Colores
  Object.values(clases).forEach(c => estadoValor.classList.remove(c));
  estadoValor.classList.add(clases[estado] || clases.pendiente);
}
