// public/js/usuarios.js — FIX: contraseña ya no requerida en edición
// ---------------------------------------------------------------------------
// • Crear: email y password editables / password required ≥6
// • Editar: email bloqueado, fila contraseña oculta, password NOT required
// ---------------------------------------------------------------------------

import { supabase } from './supabase.js';

const tabla       = document.querySelector('#tablaUsuarios tbody');
const btnNuevo    = document.getElementById('btnNuevo');
const dlg         = document.getElementById('dlgUsuario');
const form        = document.getElementById('formUsuario');
const btnCancelar = document.getElementById('btnCancelar');
const btnVolver   = document.getElementById('btnVolver');

// referencias a los inputs que usaremos para habilitar/inhabilitar
const filaPassword = document.getElementById('filaPassword');      // <div> que envuelve label contraseña
const inputEmail   = form.email;
const inputPass    = form.password;

// ------------------------------- Init ------------------------------
(async function init () {
  const { data: { session } } = await supabase.auth.getSession();
  console.log('Session:', session);
  console.log('Usuario actual:', session?.user?.id);

  const { data: me, error: rolError } = await supabase
    .from('usuarios').select('rol').eq('id', session.user.id).single();
  console.log('Rol detectado:', me?.rol, 'Error:', rolError);

  if (!session) return location.replace('index.html');
  if (me?.rol !== 'admin') {
    alert('No tienes permisos de administrador. Redirigiendo a menú.');
    return location.replace('menu.html');
  }

  await cargaUsuarios();

  btnNuevo.onclick    = () => abrirDialog();
  btnCancelar.onclick = () => dlg.close();
  btnVolver.onclick   = () => window.location.href = 'admin.html';
  form.onsubmit       = guardarUsuario;
})();

// ----------------------------- Helpers -----------------------------
async function cargaUsuarios () {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return alert('Error al cargar usuarios: ' + error.message);

  tabla.innerHTML = '';
  data.forEach(u => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${u.nombre ?? ''}</td>
      <td>${u.email  ?? ''}</td>
      <td>${u.telefono ?? ''}</td>
      <td>${u.numero_sede ?? ''}</td>
      <td>${u.rol}</td>
      <td>
        <button data-id="${u.id}" class="editar">Editar</button>
        <button data-id="${u.id}" class="borrar">Eliminar</button>
      </td>`;
    tabla.appendChild(tr);
  });

  tabla.querySelectorAll('.editar').forEach(b => b.onclick = () => abrirDialog(b.dataset.id));
  tabla.querySelectorAll('.borrar').forEach(b => b.onclick = () => eliminarUsuario(b.dataset.id));
}

async function abrirDialog (id = null) {
  form.reset();
  form.id.value = '';

  if (id) {                         // -------- EDITAR --------
    const { data, error } = await supabase.from('usuarios').select('*').eq('id', id).single();
    if (error) return alert('No se pudo cargar el usuario');

    Object.entries(data).forEach(([k, v]) => { if (form[k]) form[k].value = v ?? ''; });

    // bloquear credenciales
    inputEmail.readOnly = true;
    inputEmail.disabled = true;
    inputPass.required  = false;     // <— contraseña ya NO requerida
    filaPassword.style.display = 'none';

    document.getElementById('dlgTitle').textContent = 'Editar usuario';
  } else {                         // -------- NUEVO ---------
    document.getElementById('dlgTitle').textContent = 'Nuevo usuario';

    // habilitar credenciales y exigir contraseña
    inputEmail.readOnly = false;
    inputEmail.disabled = false;
    inputPass.required  = true;
    filaPassword.style.display = '';
  }

  dlg.showModal();
}

// ----------------------------- Guardar -----------------------------
async function guardarUsuario (e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const esNuevo = !data.id;

  try {
    if (esNuevo) {               // ---------- ALTA ----------
      // 1. Crear en Auth
      const { data: signUp, error: eAuth } = await supabase.auth.signUp({
        email: data.email,
        password: data.password
      });
      if (eAuth) throw eAuth;

      // 2. Insertar en tabla usuarios
      const { error: eInsert } = await supabase.from('usuarios').insert({
        id: signUp.user.id,
        nombre: data.nombre,
        email: data.email,
        telefono: data.telefono,
        numero_sede: data.numero_sede,
        rol: data.rol || 'cliente'
      });
      if (eInsert) throw eInsert;

    } else {                     // --------- EDICIÓN ---------
      // eliminar campos que no deben cambiar
      delete data.email;
      delete data.password;

      const { error } = await supabase
        .from('usuarios')
        .update({
          nombre: data.nombre,
          telefono: data.telefono,
          numero_sede: data.numero_sede,
          rol: data.rol
        })
        .eq('id', data.id);
      if (error) throw error;
    }

    alert('Guardado correctamente');
    dlg.close();
    await cargaUsuarios();

  } catch (err) {
    console.error(err);
    alert('Error: ' + (err.message || 'desconocido'));
  }
}

// ---------------------------- Eliminar -----------------------------
async function eliminarUsuario (id) {
  if (!confirm('¿Eliminar este usuario?')) return;
  const { error } = await supabase.from('usuarios').delete().eq('id', id);
  if (error) return alert('No se pudo eliminar: ' + error.message);
  await cargaUsuarios();
}
