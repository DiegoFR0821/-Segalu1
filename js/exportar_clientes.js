// public/js/exportar_clientes.js — genera un Excel con todos los clientes
// ---------------------------------------------------------------------------
// Uso: agrega un <button id="btnExport">Descargar Excel</button> en admin.html
//       y carga este script DESPUÉS de supabase.js.
// Requiere SheetJS (xlsx) desde CDN.
//   <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
// ---------------------------------------------------------------------------

import { supabase } from './supabase.js';

document.getElementById('btnExport')?.addEventListener('click', async () => {
  /* 1️⃣  Verificamos sesión y rol */
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return alert('Sesión expirada');

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('rol')
    .eq('id', session.user.id)
    .single();

  if (perfil?.rol !== 'admin') return alert('Solo el admin puede exportar');

  /* 2️⃣  Traer los clientes   */
  const { data, error } = await supabase
    .from('usuarios')
    .select(`
      nombre,
      email,
      telefono,
      fecha_evento,
      numero_sede,
      created_at
    `)                            //  excluimos alumnos_list_url y campos sensibles
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    return alert('Error al obtener usuarios');
  }

  if (!data.length) return alert('No hay registros para exportar');

  /* 3️⃣  Convertir a hoja de cálculo */
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook  = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Clientes');

  /* 4️⃣  Descargar */
  const fecha = new Date().toISOString().slice(0,10);
  XLSX.writeFile(workbook, `clientes_${fecha}.xlsx`);
});
