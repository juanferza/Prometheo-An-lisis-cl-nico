/*
  # Crear tabla de análisis personalizados

  1. Nueva Tabla
    - `analisis_personalizados`
      - `id` (uuid, primary key)
      - `nombre` (text) - Nombre interno del análisis
      - `descripcion` (text) - Descripción mostrada al usuario
      - `prompt` (text) - Prompt para el modelo AI
      - `estructura_campos` (jsonb) - Estructura esperada de la respuesta
      - `activo` (boolean) - Si el análisis está disponible
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Seguridad
    - Enable RLS en la tabla
    - Políticas para permitir lectura de análisis activos
    - Políticas para permitir gestión (crear/actualizar/eliminar)
*/

CREATE TABLE IF NOT EXISTS analisis_personalizados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text UNIQUE NOT NULL,
  descripcion text NOT NULL,
  prompt text NOT NULL,
  estructura_campos jsonb DEFAULT '{}',
  activo boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE analisis_personalizados ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir lectura de análisis activos"
  ON analisis_personalizados
  FOR SELECT
  TO anon, authenticated
  USING (activo = true);

CREATE POLICY "Permitir todas las operaciones"
  ON analisis_personalizados
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);