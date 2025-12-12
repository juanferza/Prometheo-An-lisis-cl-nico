/*
  # Crear tabla de historial de ejecuciones

  1. Nueva Tabla
    - `historial_ejecuciones`
      - `id` (uuid, primary key) - Identificador único de la ejecución
      - `created_at` (timestamptz) - Fecha y hora de la ejecución
      - `nombre_script` (text) - Nombre del script ejecutado
      - `texto_entrada` (text) - Texto completo del informe procesado
      - `resultado_stdout` (jsonb) - Resultado JSON del script
      - `resultado_stderr` (text) - Errores del script si los hay
      - `codigo_salida` (integer) - Código de salida del proceso
      - `preview_entrada` (text) - Preview de 50 caracteres para mostrar en historial
  
  2. Seguridad
    - Habilitar RLS en la tabla `historial_ejecuciones`
    - Permitir a todos los usuarios leer el historial (aplicación sin autenticación)
    - Permitir a todos insertar nuevas ejecuciones
    - Permitir a todos eliminar registros del historial
*/

CREATE TABLE IF NOT EXISTS historial_ejecuciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  nombre_script text NOT NULL,
  texto_entrada text NOT NULL,
  resultado_stdout jsonb,
  resultado_stderr text DEFAULT '',
  codigo_salida integer DEFAULT 0,
  preview_entrada text NOT NULL
);

ALTER TABLE historial_ejecuciones ENABLE ROW LEVEL SECURITY;

-- Política para permitir lectura a todos (app sin autenticación)
CREATE POLICY "Permitir lectura pública del historial"
  ON historial_ejecuciones
  FOR SELECT
  USING (true);

-- Política para permitir inserción a todos
CREATE POLICY "Permitir inserción pública al historial"
  ON historial_ejecuciones
  FOR INSERT
  WITH CHECK (true);

-- Política para permitir eliminación a todos
CREATE POLICY "Permitir eliminación pública del historial"
  ON historial_ejecuciones
  FOR DELETE
  USING (true);

-- Índice para mejorar consultas por fecha
CREATE INDEX IF NOT EXISTS idx_historial_created_at ON historial_ejecuciones(created_at DESC);