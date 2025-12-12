import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, FileText, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AnalisisPersonalizado {
  id: string;
  nombre: string;
  descripcion: string;
  prompt: string;
  estructura_campos: any;
  activo: boolean;
  created_at: string;
}

export default function GestorAnalisis() {
  const [analisis, setAnalisis] = useState<AnalisisPersonalizado[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string>('');
  const [confirmarEliminar, setConfirmarEliminar] = useState<{ id: string; nombre: string } | null>(null);

  const [formulario, setFormulario] = useState({
    nombre: '',
    descripcion: '',
    prompt: '',
  });

  useEffect(() => {
    cargarAnalisis();
  }, []);

  const cargarAnalisis = async () => {
    const { data, error } = await supabase
      .from('analisis_personalizados')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar análisis:', error);
      return;
    }

    setAnalisis(data || []);
  };

  const limpiarFormulario = () => {
    setFormulario({
      nombre: '',
      descripcion: '',
      prompt: '',
    });
    setEditando(null);
    setError('');
  };

  const abrirModal = (analisisExistente?: AnalisisPersonalizado) => {
    if (analisisExistente) {
      setFormulario({
        nombre: analisisExistente.nombre,
        descripcion: analisisExistente.descripcion,
        prompt: analisisExistente.prompt,
      });
      setEditando(analisisExistente.id);
    } else {
      limpiarFormulario();
    }
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    limpiarFormulario();
  };

  const guardarAnalisis = async () => {
    if (!formulario.nombre || !formulario.descripcion) {
      setError('Nombre y descripción son requeridos');
      return;
    }

    if (!formulario.prompt) {
      setError('El prompt es requerido');
      return;
    }

    setError('');
    setCargando(true);

    try {
      const datosAnalisis = {
        nombre: formulario.nombre,
        descripcion: formulario.descripcion,
        prompt: formulario.prompt,
      };

      if (editando) {
        const { error } = await supabase
          .from('analisis_personalizados')
          .update({
            ...datosAnalisis,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editando);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('analisis_personalizados')
          .insert({
            ...datosAnalisis,
            activo: true,
          });

        if (error) throw error;
      }

      await cargarAnalisis();
      cerrarModal();
    } catch (error) {
      console.error('Error al guardar análisis:', error);
      setError('Error al guardar el análisis. Por favor, intente nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  const confirmarEliminarAnalisis = (id: string, nombre: string) => {
    setConfirmarEliminar({ id, nombre });
  };

  const eliminarAnalisis = async () => {
    if (!confirmarEliminar) return;

    const { error } = await supabase
      .from('analisis_personalizados')
      .delete()
      .eq('id', confirmarEliminar.id);

    if (error) {
      console.error('Error al eliminar análisis:', error);
      setError('Error al eliminar el análisis');
    } else {
      await cargarAnalisis();
    }

    setConfirmarEliminar(null);
  };

  const toggleActivo = async (id: string, activoActual: boolean) => {
    const { error } = await supabase
      .from('analisis_personalizados')
      .update({ activo: !activoActual })
      .eq('id', id);

    if (error) {
      console.error('Error al actualizar estado:', error);
      return;
    }

    await cargarAnalisis();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Gestión de Análisis</h2>
          <p className="text-sm text-gray-600 mt-1">
            Configura nuevos tipos de análisis personalizados
          </p>
        </div>
        <button
          onClick={() => abrirModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Análisis
        </button>
      </div>

      <div className="space-y-3">
        {analisis.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No hay análisis personalizados configurados</p>
            <p className="text-sm mt-1">Crea tu primer análisis personalizado</p>
          </div>
        ) : (
          analisis.map((item) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">{item.nombre}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${item.activo
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}
                    >
                      {item.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{item.descripcion}</p>
                  <details className="mt-2">
                    <summary className="text-xs text-blue-600 cursor-pointer hover:text-blue-700">
                      Ver prompt configurado
                    </summary>
                    <pre className="mt-2 text-xs bg-gray-50 p-3 rounded border border-gray-200 overflow-x-auto">
                      {item.prompt}
                    </pre>
                  </details>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => toggleActivo(item.id, item.activo)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                    title={item.activo ? 'Desactivar' : 'Activar'}
                  >
                    <div className={`w-2 h-2 rounded-full ${item.activo ? 'bg-green-500' : 'bg-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => abrirModal(item)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => confirmarEliminarAnalisis(item.id, item.nombre)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">
                {editando ? 'Editar Análisis' : 'Nuevo Análisis'}
              </h3>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Análisis
                </label>
                <input
                  type="text"
                  value={formulario.nombre}
                  onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                  placeholder="ej: analisis_melanoma"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Identificador único (sin espacios, usar guiones bajos)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <input
                  type="text"
                  value={formulario.descripcion}
                  onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                  placeholder="ej: Análisis de melanoma con clasificación ABC"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Descripción que verá el usuario
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prompt para el Modelo AI
                </label>
                <textarea
                  value={formulario.prompt}
                  onChange={(e) => setFormulario({ ...formulario, prompt: e.target.value })}
                  placeholder="Eres un experto en patología. Analiza el siguiente informe y extrae..."
                  rows={12}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Define cómo el AI debe analizar el texto. Incluye el formato de salida JSON que esperas.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Consejo:</strong> En tu prompt, especifica claramente la estructura JSON que
                  quieres recibir. Por ejemplo: "Devuelve un JSON con los campos: tipo, localizacion, diagnostico..."
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={cerrarModal}
                disabled={cargando}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancelar
              </button>
              <button
                onClick={guardarAnalisis}
                disabled={cargando}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:bg-gray-400"
              >
                <Save className="w-4 h-4" />
                {cargando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmarEliminar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Confirmar Eliminación
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                ¿Está seguro de que desea eliminar el análisis <strong>"{confirmarEliminar.nombre}"</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setConfirmarEliminar(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={eliminarAnalisis}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
