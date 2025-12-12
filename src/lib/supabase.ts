import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las credenciales de Supabase en las variables de entorno');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface HistorialEjecucion {
  id: string;
  created_at: string;
  nombre_script: string;
  texto_entrada: string;
  resultado_stdout: any;
  resultado_stderr: string;
  codigo_salida: number;
  preview_entrada: string;
}
