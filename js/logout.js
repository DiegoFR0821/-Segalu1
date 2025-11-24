document.addEventListener('DOMContentLoaded', function() {
  const logoutBtn = document.getElementById('logoutHeader');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      // Si usas Supabase o similar, aquí puedes cerrar sesión
      // await supabase.auth.signOut();
      window.location.href = 'index.html';
    });
  }
});
