import { supabase } from './supabase.js';

const form = document.getElementById('perfilForm');
const logoutBtn = document.getElementById('logout');
const backToMenuBtn = document.getElementById('logout');

async function cargarPerfil() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  const userId = session.user.id;
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error al cargar perfil:', error);
    alert('Error al cargar el perfil');
    return;
  }

  form.nombre.value = data.nombre || '';
  form.telefono.value = data.telefono || '';
  form.fecha_evento.value = data.fecha_evento || '';
  form.numero_sede.value = data.numero_sede || '';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const formData = new FormData(form);
  const perfil = Object.fromEntries(formData.entries());

  const { data: { session } } = await supabase.auth.getSession();
  const userId = session.user.id;

  const { error } = await supabase
    .from('usuarios')
    .update(perfil)
    .eq('id', userId);

  if (error) {
    console.error('Error al actualizar perfil:', error);
    alert('No se pudo actualizar el perfil');
  } else {
    alert('Perfil actualizado correctamente');
  }
});

logoutBtn.addEventListener('click', async () => {
  await supabase.auth.signOut();
  window.location.href = 'menu.html';
});

backToMenuBtn.addEventListener('click', async function(e) {
  e.preventDefault();
  // Lógica dinámica para regresar según origen o rol
  const origen = sessionStorage.getItem('origen_perfil');
  if (origen) {
    sessionStorage.removeItem('origen_perfil');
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

cargarPerfil();
