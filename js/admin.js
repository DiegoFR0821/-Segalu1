// js/admin.js
// Lógica del panel de administración
// --------------------------------------------------
// • Verifica sesión y rol 'admin'
// • Maneja navegación a las vistas de gestión
// • Provee botón de cierre de sesión
// --------------------------------------------------

import { supabase } from './supabase.js';

// Función de arranque
async function initAdminPanel() {
  // 1️⃣ Verificar que exista una sesión activa
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    // Si no hay sesión, redirigimos al login
    return (window.location.href = 'index.html');
  }

  const userId = session.user.id;

  // 2️⃣ Confirmar que el usuario es administrador
  const { data: perfil, error } = await supabase
    .from('usuarios')
    .select('rol')
    .eq('id', userId)
    .single();

  if (error || perfil?.rol !== 'admin') {
    // Si no es admin, lo mandamos a la vista de cliente
    return (window.location.href = 'menu.html');
  }

  // 3️⃣ Conectar botones del panel
  const btnUsuarios = document.querySelector('a[href="usuarios.html"]');
  const btnMensajes = document.querySelector('a[href="mensajes.html"]');
  const btnLogout = document.getElementById('logoutHeader');
  const btnPerfil = document.querySelector('a[href="perfil.html"]');
  const btnRegistrar = document.querySelector('a[href="registrar.html"]');

  if (btnUsuarios) {
    btnUsuarios.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'usuarios.html';
    });
  }

  if (btnMensajes) {
    btnMensajes.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'mensajes.html';
    });
  }

  if (btnPerfil) {
    btnPerfil.addEventListener('click', (e) => {
      // Guardar el origen antes de navegar a perfil.html
      sessionStorage.setItem('origen_perfil', 'admin.html');
      // navegación multipage: el enlace funciona normalmente
      return;
    });
  }

  if (btnRegistrar) {
    btnRegistrar.addEventListener('click', (e) => {
      sessionStorage.setItem('origen_registro', 'admin.html');
      // navegación multipage: el enlace funciona normalmente
      return;
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = 'index.html';
    });
  }

  // 4️⃣ (Opcional) Métricas rápidas: total de usuarios
  const { data: users } = await supabase.from('usuarios').select('id');
  const totalUsuariosEl = document.getElementById('totalUsuarios');
  if (totalUsuariosEl) totalUsuariosEl.textContent = users?.length ?? 0;
}

// Ejecutamos al cargar el DOM
document.addEventListener('DOMContentLoaded', initAdminPanel);
