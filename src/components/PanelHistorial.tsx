import { useEffect, useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { supabase, HistorialEjecucion } from '../lib/supabase';

interface PanelHistorialProps {
  onSeleccionarItem: (item: HistorialEjecucion) => void;
  itemSeleccionadoId: string | null;
}

export default function PanelHistorial({ onSeleccionarItem, itemSeleccionadoId }: PanelHistorialProps) {
  const [historial, setHistorial] = useState<HistorialEjecucion[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarHistorial = async () => {
    try {
      const { data, error } = await supabase
        .from('historial_ejecuciones')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHistorial(data || []);
    } catch (error) {
      console.error('Error al cargar historial:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, []);

  const limpiarHistorial = async () => {
    if (!confirm('¿Está seguro de eliminar todo el historial?')) {
      return;
    }

    try {
      const { error } = await supabase.from('historial_ejecuciones').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) throw error;

      setHistorial([]);
      alert('Historial eliminado exitosamente');
    } catch (error) {
      console.error('Error al limpiar historial:', error);
      alert('Error al limpiar el historial');
    }
  };

  const formatearFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Historial de Ejecuciones
        </h2>
        {historial.length > 0 && (
          <button
            onClick={limpiarHistorial}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Limpiar historial"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {cargando ? (
          <div className="text-center text-gray-500 py-8">Cargando historial...</div>
        ) : historial.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No hay ejecuciones previas</p>
            <p className="text-sm mt-2">Los resultados aparecerán aquí después de ejecutar scripts</p>
          </div>
        ) : (
          historial.map((item) => (
            <button
              key={item.id}
              onClick={() => onSeleccionarItem(item)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                itemSeleccionadoId === item.id
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.nombre_script}</p>
                  <p className="text-xs text-gray-500 mt-1">{formatearFecha(item.created_at)}</p>
                  <p className="text-xs text-gray-600 mt-2 line-clamp-2">{item.preview_entrada}</p>
                </div>
                {item.codigo_salida !== 0 && (
                  <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">Error</span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
