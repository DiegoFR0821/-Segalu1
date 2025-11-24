// public/js/exportar_eventos.js — descarga un Excel con todos los eventos
// ---------------------------------------------------------------------------
// • Se conecta a la tabla event_registrations y descarga todos los registros.
// • Omite la columna alumnos_list_url (archivo de lista de alumnos).
// • Instrucciones: añade <button id="btnExportEventos">Descargar Eventos</button>
//   en admin.html (sección Eventos) y carga este script después de supabase.js
//   y de SheetJS (xlsx).
// ---------------------------------------------------------------------------

import { supabase } from './supabase.js';

const btn = document.getElementById('btnExportEventos');
if (btn) btn.addEventListener('click', exportarEventos);

async function exportarEventos () {
  try {
    // 1. Traer todos los eventos
    const { data, error } = await supabase.from('event_registrations').select('*');
    if (error) throw error;

    if (!data.length) {
      alert('No hay registros para exportar');
      return;
    }

    // 2. Eliminar la columna alumnos_list_url
    const cleaned = data.map(({ alumnos_list_url, ...rest }) => rest);

    // 3. Convertir a worksheet y workbook con SheetJS
    const ws = XLSX.utils.json_to_sheet(cleaned);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Eventos');

    // 4. Descargar
    XLSX.writeFile(wb, 'eventos.xlsx');
  } catch (err) {
    console.error(err);
    alert('Error al exportar: ' + err.message);
  }
}
