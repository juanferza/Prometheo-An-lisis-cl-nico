import { useState } from 'react';
import { Play, Loader2, Settings, Search, Database } from 'lucide-react';
import SeccionEntrada from './components/SeccionEntrada';
import SelectorScript from './components/SelectorScript';
import SelectorModelo from './components/SelectorModelo';
import VisualizadorResultados from './components/VisualizadorResultados';
import PanelHistorial from './components/PanelHistorial';
import GestorAnalisis from './components/GestorAnalisis';
import { supabase, HistorialEjecucion } from './lib/supabase';
import { middlewareApi } from './lib/middlewareApi';

import logoAthenea from './assets/logo.png';

interface ResultadoEjecucion {
  stdout: string;
  stderr: string;
  exit_code: number;
}

function App() {
  const [textoEntrada, setTextoEntrada] = useState('');
  const [scriptSeleccionado, setScriptSeleccionado] = useState('');
  const [modeloSeleccionado, setModeloSeleccionado] = useState('gemini-2.0-flash-exp');
  const [resultado, setResultado] = useState<ResultadoEjecucion | null>(null);
  const [ejecutando, setEjecutando] = useState(false);
  const [itemSeleccionadoId, setItemSeleccionadoId] = useState<string | null>(null);
  const [mostrarGestor, setMostrarGestor] = useState(false);

  // Estados para búsqueda
  const currentYear = new Date().getFullYear();
  const [busquedaYear, setBusquedaYear] = useState(currentYear);
  const [busquedaId, setBusquedaId] = useState('');
  const [buscando, setBuscando] = useState(false);

  const years = Array.from({ length: currentYear - 2023 + 1 }, (_, i) => 2023 + i).reverse();

  const puedeEjecutar = textoEntrada.trim() !== '' && scriptSeleccionado !== '' && !ejecutando;

  const handleBuscarInforme = async () => {
    if (!busquedaId.trim()) return;

    setBuscando(true);
    setResultado(null);
    setItemSeleccionadoId(null);

    try {
      const response = await middlewareApi.searchInforme(busquedaId, busquedaYear);

      if (response.success && response.data && response.data.length > 0) {
        const item = response.data[0]; // Tomamos el primer resultado

        // Mapear respuesta a la estructura de VisualizadorResultados
        const mappedData = {
          Atributos: {
            administrativo: {
              numero_solicitud: item.NUMEROSOLICITUD,
              consecutivo: item.CONSECUTIVO,
              fecha: item.FECHA,
              sede: item.SEDE,
              servicio: item.SERVICIO,
              medico_remitente: item.MEDICO,
              empresa: item.EMPRESA
            },
            paciente: {
              nombre: item.NOMBRE,
              identificacion: item.IDENTIFICACION,
              edad: item.EDAD,
              sexo: item.SEXO,
              telefono: item.TELEFONO
            },
            muestra: {
              especimen: item.ESPECIMEN,
              origen: item.ORIGEN,
              tipo_muestra: item.TIPOMUESTRA
            },
            macroscopia: item.DESCRIPCIONMACRO,
            microscopia: item.DESCRIPCIONMICRO,
            diagnostico: item.DESCDIAGNOSTICO || item.DIAGNOSTICO,
            inmunohistoquimica: item.ANEXO, // Usando campo ANEXO para esto según el ejemplo
            responsables: {
              macro: item.RESPONSMACRO,
              micro: item.RESPONSMICRO,
              validacion: item.USUARIO
            }
          },
          ModeloUsado: 'Middleware Athenea (Base de Datos)'
        };

        setResultado({
          stdout: JSON.stringify(mappedData, null, 2),
          stderr: '',
          exit_code: 0
        });

        // Usamos un script "simulado" para que el visualizador use la vista de tabla estándar
        setScriptSeleccionado('clasificacion_patologia.py');

      } else {
        alert(response.error || 'No se encontraron resultados para los criterios especificados.');
      }
    } catch (error) {
      console.error('Error en búsqueda:', error);
      alert('Ocurrió un error al buscar el informe.');
    } finally {
      setBuscando(false);
    }
  };

  const ejecutarScript = async () => {
    if (!puedeEjecutar) return;

    setEjecutando(true);
    setResultado(null);
    setItemSeleccionadoId(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      let functionUrl: string;
      let requestBody: any;

      if (scriptSeleccionado.startsWith('custom_')) {
        const analisisId = scriptSeleccionado.replace('custom_', '');
        functionUrl = `${supabaseUrl}/functions/v1/analisis-personalizado`;

        requestBody = {
          input_text: textoEntrada,
          analisis_id: analisisId,
          model: modeloSeleccionado,
        };
      } else {
        const scriptMap: Record<string, string> = {
          'clasificacion_patologia.py': 'clasificacion-patologia',
          'detec_spitz.py': 'deteccion-spitz',
          'detec_spitz_chunked.py': 'deteccion-spitz',
        };

        const functionName = scriptMap[scriptSeleccionado];
        if (!functionName) {
          throw new Error('Script no soportado');
        }

        functionUrl = `${supabaseUrl}/functions/v1/${functionName}`;
        requestBody = {
          input_text: textoEntrada,
          model: modeloSeleccionado,
        };
      }

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      const resultadoFormateado = {
        stdout: JSON.stringify(data, null, 2),
        stderr: '',
        exit_code: response.ok ? 0 : 1,
      };

      setResultado(resultadoFormateado);

      if (response.ok) {
        const preview = textoEntrada.substring(0, 50).replace(/\n/g, ' ');

        const { error } = await supabase.from('historial_ejecuciones').insert({
          nombre_script: scriptSeleccionado,
          texto_entrada: textoEntrada,
          resultado_stdout: data,
          resultado_stderr: '',
          codigo_salida: 0,
          preview_entrada: preview,
        });

        if (error) {
          console.error('Error al guardar en historial:', error);
        }
      }
    } catch (error) {
      console.error('Error al ejecutar script:', error);
      alert('Error al procesar el informe. Por favor, intente nuevamente.');
      setResultado({
        stdout: '',
        stderr: error instanceof Error ? error.message : 'Error desconocido',
        exit_code: 1,
      });
    } finally {
      setEjecutando(false);
    }
  };

  const cargarDesdeHistorial = (item: HistorialEjecucion) => {
    setTextoEntrada(item.texto_entrada);
    setScriptSeleccionado(item.nombre_script);
    setResultado({
      stdout: JSON.stringify(item.resultado_stdout, null, 2),
      stderr: item.resultado_stderr,
      exit_code: item.codigo_salida,
    });
    setItemSeleccionadoId(item.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-[#317abb] border-b border-blue-600 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logoAthenea} alt="Athenea Logo" className="h-12 w-auto object-contain" />
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Prometheo Analítica clínica
                </h1>
                <p className="text-sm text-blue-100 mt-1">
                  Procesamiento automatizado de informes con inteligencia artificial
                </p>
              </div>
            </div>
            <button
              onClick={() => setMostrarGestor(!mostrarGestor)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${mostrarGestor
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              <Settings className="w-5 h-5" />
              {mostrarGestor ? 'Ver Dashboard' : 'Gestionar Análisis'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {mostrarGestor ? (
          <GestorAnalisis />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {/* Sección de Búsqueda */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Database className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Consultar Informe (Middleware)</h2>
                </div>
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="w-full md:w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Año
                    </label>
                    <select
                      value={busquedaYear}
                      onChange={(e) => setBusquedaYear(Number(e.target.value))}
                      className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                      {years.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-full md:w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Número de Solicitud
                    </label>
                    <input
                      type="text"
                      value={busquedaId}
                      onChange={(e) => setBusquedaId(e.target.value)}
                      placeholder="Ej: 4"
                      className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="w-full md:w-1/4">
                    <button
                      onClick={handleBuscarInforme}
                      disabled={buscando || !busquedaId}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${buscando || !busquedaId
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                      {buscando ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4" />
                      )}
                      Buscar
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Análisis con IA (Entrada Manual)</h2>
                </div>
                <SeccionEntrada textoEntrada={textoEntrada} onTextoChange={setTextoEntrada} />
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <SelectorScript
                    scriptSeleccionado={scriptSeleccionado}
                    onScriptChange={setScriptSeleccionado}
                  />

                  <SelectorModelo
                    modeloSeleccionado={modeloSeleccionado}
                    onModeloChange={setModeloSeleccionado}
                  />

                  <div className="flex items-end">
                    <button
                      onClick={ejecutarScript}
                      disabled={!puedeEjecutar}
                      className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${puedeEjecutar
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      {ejecutando ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Procesando informe...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5" />
                          Ejecutar Análisis
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <VisualizadorResultados resultado={resultado} scriptSeleccionado={scriptSeleccionado} />
            </div>

            <div className="lg:col-span-1">
              <PanelHistorial
                onSeleccionarItem={cargarDesdeHistorial}
                itemSeleccionadoId={itemSeleccionadoId}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-4 mt-8">
        <p className="text-center text-sm text-gray-500">
          Sistema de análisis patológico con IA • Procesamiento seguro y confidencial
        </p>
      </footer>
    </div>
  );
}

export default App;
