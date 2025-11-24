// js/menu.js – muestra y actualiza el perfil en menu.html
import { supabase } from './supabase.js';

document.addEventListener('DOMContentLoaded', () => {
  const perfilSection = document.getElementById('perfil-section');
  const perfilForm    = document.getElementById('perfilForm');
  const btnPerfil     = document.querySelector('a[href="perfil.html"]');
  const btnRegistrar  = document.querySelector('a[href="registrar.html"]');

  /* ────────────────────────────────
     Botón PERFIL (modo multipage)
     Navega directamente a perfil.html
  ──────────────────────────────── */
  btnPerfil?.addEventListener('click', e => {
    // Guardar el origen antes de navegar a perfil.html
    sessionStorage.setItem('origen_perfil', 'menu.html');
    // navegación multipage: no hacemos nada aquí, el enlace funciona normalmente
    return;

    // e.preventDefault();
    // perfilSection.style.display = 'block';
    // cargarPerfil();
  });

  /* ────────────────────────────────
     Botón REGISTRAR (modo multipage)
     Navega directamente a registrar.html
  ──────────────────────────────── */
  btnRegistrar?.addEventListener('click', e => {
    sessionStorage.setItem('origen_registro', 'menu.html');
    // navegación multipage: el enlace funciona normalmente
    return;
  });

  /* ────────────────────────────────
     Cargar datos de usuario (sólo si la sección existe)
  ──────────────────────────────── */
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
      alert('Error al cargar datos del perfil');
      return;
    }

    perfilForm.nombre.value       = data?.nombre        ?? '';
    perfilForm.telefono.value     = data?.telefono      ?? '';
    perfilForm.fecha_evento.value = data?.fecha_evento  ?? '';
    perfilForm.numero_sede.value  = data?.numero_sede   ?? '';
  }

  /* ────────────────────────────────
     Guardar cambios en el perfil
  ──────────────────────────────── */
  perfilForm?.addEventListener('submit', async e => {
    e.preventDefault();

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      window.location.href = 'index.html';
      return;
    }

    const userId   = session.user.id;
    const formData = new FormData(perfilForm);
    const perfil   = Object.fromEntries(formData.entries());

    const { error } = await supabase
      .from('usuarios')
      .update(perfil)
      .eq('id', userId);

    if (error) {
      console.error('Error al actualizar:', error);
      alert('No se pudo actualizar el perfil');
    } else {
      alert('Perfil actualizado correctamente');
    }
  });

  // Si mantienes la sección embebida visible de entrada, descomenta:
  // cargarPerfil();
});
