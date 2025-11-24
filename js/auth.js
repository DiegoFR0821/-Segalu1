// js/auth.js
import { supabase } from './supabase.js';

document.addEventListener('DOMContentLoaded', () => {
  /*----------------------------------------------------
  | Referencias a los formularios
  ----------------------------------------------------*/
  const signInForm = document.getElementById('signInForm');
  const signUpForm = document.getElementById('signUpForm');   // ← ahora lo capturamos

  /*----------------------------------------------------
  | INICIO DE SESIÓN
  ----------------------------------------------------*/
  signInForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(signInForm));

    const { data: signInData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return alert('Error: ' + error.message);
    if (!signInData?.session) return alert('Login fallido: no se recibió sesión');

    // 1. Obtener el rol del usuario desde la tabla `usuarios`
    const userId = signInData.session.user.id;
    const { data: perfil, error: perfilError } = await supabase
      .from('usuarios')
      .select('rol')
      .eq('id', userId)
      .single();

    if (perfilError) {
      console.error('No se pudo obtener el rol:', perfilError);
      // Si algo falla, lo mandamos a la vista de cliente
      return (window.location.href = 'menu.html');
    }

    // 2. Redirigir según el rol
    if (perfil.rol === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'menu.html';
    }
  });

/*----------------------------------------------------
| REGISTRO DE USUARIO
----------------------------------------------------*/
signUpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(signUpForm);
  const name        = fd.get('name');
  const email       = fd.get('email');
  const phone       = fd.get('phone');
  const eventDate   = fd.get('eventDate');     // ← fecha del input date
  const venueNumber = fd.get('venueNumber');   // ← select sede
  const password    = fd.get('password');

  /* 0.  ¿Ya hay un evento en esa fecha + sede?  */
  const { data: clash } = await supabase
    .from('usuarios')
    .select('id')
    .eq('fecha_evento', eventDate)
    .eq('numero_sede',  venueNumber)
    .maybeSingle();

  if (clash) {
    return alert('Ya existe un evento para esa fecha en esa sede. Elige otra combinación.');
  }

  /* 1. Crear usuario en Auth */
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });
  if (signUpError) {
    console.error('Auth signUp error:', signUpError);
    return alert('Error al registrar: ' + signUpError.message);
  }

  const userId = signUpData.user?.id;
  if (!userId) return alert('No se obtuvo el ID del usuario');

  /* 2. Insertar fila en usuarios (puede fallar por UNIQUE) */
  const { error: insertErr } = await supabase.from('usuarios').insert({
    id:            userId,
    nombre:        name,
    email,
    telefono:      phone,
    fecha_evento:  eventDate,
    numero_sede:   venueNumber,
    rol:           'cliente',
  });

  /* 2a.  Si se disparó la UNIQUE (carrera muy rara) => borra usuario Auth */
  if (insertErr) {
    if (insertErr.code === '23505') {
      await supabase.auth.admin.deleteUser(userId);    // limpia inconsistencia
      return alert('Otro usuario se registró antes con esa fecha y sede. Intenta con otra combinación.');
    }
    console.error(insertErr);
    return alert('Error al guardar datos: ' + insertErr.message);
  }

  alert('Usuario registrado correctamente');
  window.location.href = 'menu.html';
});

});
