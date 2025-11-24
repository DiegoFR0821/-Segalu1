// js/supabase.js
// Sustituye estos valores por los tuyos, que obtienes en Settings → API de tu proyecto Supabase
const SUPABASE_URL   = 'https://caetuzztpotbjcmgctyn.supabase.co';
const SUPABASE_ANON  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhZXR1enp0cG90YmpjbWdjdHluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIyMDk0ODEsImV4cCI6MjA2Nzc4NTQ4MX0.RNJ1PeyYmd95dGnAWmRyC-CLrXUdWA58awEaWdUhBc8';

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);