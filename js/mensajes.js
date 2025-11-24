// public/js/mensajes.js — FIX cambio de estado y reflectarlo al cliente                                    
// ---------------------------------------------------------------------------
// • Admin puede establecer 4 estados: pendiente, aprobado, modificado, rechazado
// • Se actualiza event_registrations.estado y, además, modification_requests.estado
// • Usa registro_id para localizar la fila real del evento
// ---------------------------------------------------------------------------

import { supabase } from './supabase.js';

const tbody  = document.querySelector('#tablaSolicitudes tbody');
const backBtn = document.getElementById('backBtn');
backBtn.onclick = () => history.back();

init();

async function init () {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return location.replace('index.html');

  // ¿Es admin?
  const { data: p } = await supabase.from('usuarios').select('rol').eq('id', session.user.id).single();
  if (p?.rol !== 'admin') return location.replace('menu.html');

  await cargarSolicitudes();
}

async function cargarSolicitudes () {
  const { data, error } = await supabase
    .from('modification_requests')
    .select(`
      id, mensaje, estado, created_at,
      registro_id,
      usuarios(nombre, email)
    `)
    .order('created_at', { ascending:false });

  if (error) {
    console.error(error);
    return alert('Error cargando solicitudes');
  }

  tbody.innerHTML = '';
  data.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${new Date(r.created_at).toLocaleDateString()}</td>
      <td>${r.usuarios?.nombre ?? ''}<br><small>${r.usuarios?.email ?? ''}</small></td>
      <td>${r.mensaje}</td>
      <td class="estado">${r.estado}</td>
      <td class="acciones">
        <select data-registro="${r.registro_id}" data-req="${r.id}" class="estado-select">
          ${['pendiente','aprobado','modificado','rechazado'].map(s=>`<option value="${s}" ${s===r.estado?'selected':''}>${s}</option>`).join('')}
        </select>
      </td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.estado-select').forEach(sel => {
    sel.onchange = async () => {
      const registroId = sel.dataset.registro;
      const reqId      = sel.dataset.req;
      const nuevo      = sel.value;

      // 1. actualizar event_registrations
      const { error:e1 } = await supabase
        .from('event_registrations')
        .update({ estado: nuevo, editable: ['aprobado','modificado'].includes(nuevo)
 })
        .eq('id', registroId);
      if (e1) return alert(e1.message);

      // 2. reflejar en modification_requests.estado
      await supabase
        .from('modification_requests')
        .update({ estado: nuevo })
        .eq('id', reqId);

      sel.closest('tr').querySelector('.estado').textContent = nuevo;
      alert('Estado actualizado');
    };
  });
}
