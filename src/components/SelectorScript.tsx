import { useEffect, useState } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SelectorScriptProps {
  scriptSeleccionado: string;
  onScriptChange: (script: string) => void;
}

interface AnalisisPersonalizado {
  id: string;
  nombre: string;
  descripcion: string;
}

const scriptsPredefinidos = [
  {
    nombre: 'clasificacion_patologia.py',
    descripcion: 'Clasificación general de informes patológicos',
  },
  {
    nombre: 'detec_spitz.py',
    descripcion: 'Detección y clasificación de tumores de Spitz',
  },
  {
    nombre: 'detec_spitz_chunked.py',
    descripcion: 'Detección de Spitz (procesamiento por fragmentos)',
  },
];

export default function SelectorScript({ scriptSeleccionado, onScriptChange }: SelectorScriptProps) {
  const [analisisPersonalizados, setAnalisisPersonalizados] = useState<AnalisisPersonalizado[]>([]);

  useEffect(() => {
    cargarAnalisisPersonalizados();
  }, []);

  const cargarAnalisisPersonalizados = async () => {
    const { data, error } = await supabase
      .from('analisis_personalizados')
      .select('id, nombre, descripcion')
      .eq('activo', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar análisis personalizados:', error);
      return;
    }

    setAnalisisPersonalizados(data || []);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Seleccionar Tipo de Análisis
      </label>

      <select
        value={scriptSeleccionado}
        onChange={(e) => onScriptChange(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">-- Seleccione un tipo de análisis --</option>

        <optgroup label="Análisis Predefinidos">
          {scriptsPredefinidos.map((script) => (
            <option key={script.nombre} value={script.nombre}>
              {script.descripcion}
            </option>
          ))}
        </optgroup>

        {analisisPersonalizados.length > 0 && (
          <optgroup label="Análisis Personalizados">
            {analisisPersonalizados.map((analisis) => (
              <option key={`custom_${analisis.id}`} value={`custom_${analisis.id}`}>
                ✨ {analisis.descripcion}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      <div className="space-y-2">
        <div className="border border-gray-100 rounded-lg p-3 bg-blue-50">
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-800">
              <p className="font-medium mb-1">Análisis predefinidos: {scriptsPredefinidos.length}</p>
            </div>
          </div>
        </div>

        {analisisPersonalizados.length > 0 && (
          <div className="border border-blue-100 rounded-lg p-3 bg-blue-50">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <p className="font-medium mb-1">
                  Análisis Personalizados: {analisisPersonalizados.length}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
