import { useState, useEffect } from 'react';
import { AlertCircle, FileText, User, Building2, FlaskConical, Microscope, ActivitySquare } from 'lucide-react';

interface ResultadoEjecucion {
  stdout: string;
  stderr: string;
  exit_code: number;
}

interface VisualizadorResultadosProps {
  resultado: ResultadoEjecucion | null;
  scriptSeleccionado: string;
}

const renderValor = (valor: any): string => {
  if (valor === null || valor === undefined) return 'N/A';
  if (typeof valor === 'object') {
    if (Array.isArray(valor)) {
      return valor.length > 0 ? valor.join(', ') : 'N/A';
    }
    return JSON.stringify(valor, null, 2);
  }
  return String(valor);
};

export default function VisualizadorResultados({
  resultado,
  scriptSeleccionado,
}: VisualizadorResultadosProps) {
  const [pestanaActiva, setPestanaActiva] = useState<'json' | 'tabla'>('tabla');
  const [jsonParseado, setJsonParseado] = useState<any>(null);
  const [errorJson, setErrorJson] = useState<string>('');

  useEffect(() => {
    setPestanaActiva('tabla');
  }, [scriptSeleccionado]);

  useEffect(() => {
    if (resultado?.stdout) {
      try {
        const parsed = JSON.parse(resultado.stdout);
        setJsonParseado(parsed);
        setErrorJson('');
      } catch (error) {
        setJsonParseado(null);
        setErrorJson('El resultado no es un JSON válido');
      }
    } else {
      setJsonParseado(null);
      setErrorJson('');
    }
  }, [resultado]);

  if (!resultado) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
        Los resultados aparecerán aquí después de ejecutar un script
      </div>
    );
  }

  const renderTablaClasificacionPatologia = () => {
    const atributos = jsonParseado?.Atributos || {};

    return (
      <div className="space-y-6">
        {/* Información Administrativa */}
        {atributos.administrativo && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-blue-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Información Administrativa</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(atributos.administrativo).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Información del Paciente */}
        {atributos.paciente && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-green-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-gray-900">Información del Paciente</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(atributos.paciente).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Médico Remitente */}
        {atributos.remitente && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-purple-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">Médico Remitente</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(atributos.remitente).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Muestra */}
        {atributos.muestra && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-orange-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-orange-600" />
                <h3 className="font-semibold text-gray-900">Información de la Muestra</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(atributos.muestra).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Macroscopia */}
        {atributos.macroscopia && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Macroscopia</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{renderValor(atributos.macroscopia)}</p>
            </div>
          </div>
        )}

        {/* Microscopia */}
        {atributos.microscopia && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-teal-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Microscope className="w-5 h-5 text-teal-600" />
                <h3 className="font-semibold text-gray-900">Microscopia</h3>
              </div>
            </div>
            <div className="bg-white">
              {typeof atributos.microscopia === 'object' ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="divide-y divide-gray-200">
                    {Object.entries(atributos.microscopia).map(([key, value]) => (
                      <tr key={key} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                          {key.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="px-4 py-3">
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{renderValor(atributos.microscopia)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inmunohistoquímica */}
        {atributos.inmunohistoquimica && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-pink-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <ActivitySquare className="w-5 h-5 text-pink-600" />
                <h3 className="font-semibold text-gray-900">Inmunohistoquímica</h3>
              </div>
            </div>
            <div className="bg-white">
              {typeof atributos.inmunohistoquimica === 'object' ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="divide-y divide-gray-200">
                    {Object.entries(atributos.inmunohistoquimica).map(([key, value]) => (
                      <tr key={key} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-700 uppercase w-1/3">
                          {key}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="px-4 py-3">
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{renderValor(atributos.inmunohistoquimica)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Diagnóstico */}
        {atributos.diagnostico && (
          <div className="border border-red-200 rounded-lg overflow-hidden bg-red-50">
            <div className="bg-red-100 px-4 py-3 border-b border-red-200">
              <h3 className="font-bold text-gray-900 text-lg">Diagnóstico</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-base text-gray-900 font-medium whitespace-pre-wrap">{renderValor(atributos.diagnostico)}</p>
            </div>
          </div>
        )}

        {/* Recomendaciones */}
        {atributos.recomendaciones && renderValor(atributos.recomendaciones) !== 'N/A' && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-yellow-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Recomendaciones</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{renderValor(atributos.recomendaciones)}</p>
            </div>
          </div>
        )}

        {/* Patólogos */}
        {atributos.patologos && Array.isArray(atributos.patologos) && atributos.patologos.length > 0 && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Patólogos</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-sm text-gray-900">{atributos.patologos.join(', ')}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTablaDeteccionSpitz = () => {
    const clasificacion = jsonParseado?.clasificacion_spitz || {};

    return (
      <div className="space-y-6">
        {/* Tipo de Spitz */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="bg-blue-50 px-4 py-3 border-b border-gray-200">
            <h3 className="font-bold text-gray-900 text-lg">Clasificación</h3>
          </div>
          <div className="bg-white px-4 py-3">
            <span className={`inline-flex px-4 py-2 rounded-lg text-base font-semibold ${
              clasificacion.tipo_spitz === 'nevus_spitz'
                ? 'bg-green-100 text-green-800'
                : clasificacion.tipo_spitz === 'spitz_atipico'
                ? 'bg-yellow-100 text-yellow-800'
                : clasificacion.tipo_spitz === 'melanoma_tipo_spitz'
                ? 'bg-red-100 text-red-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {clasificacion.tipo_spitz?.replace(/_/g, ' ').toUpperCase() || 'No clasificado'}
            </span>
          </div>
        </div>

        {/* Localización */}
        {clasificacion.localizacion && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Localización</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-sm text-gray-900">{renderValor(clasificacion.localizacion)}</p>
            </div>
          </div>
        )}

        {/* Macroscopia */}
        {clasificacion.macroscopia && renderValor(clasificacion.macroscopia) !== 'N/A' && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Macroscopia</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{renderValor(clasificacion.macroscopia)}</p>
            </div>
          </div>
        )}

        {/* Microscopia */}
        {clasificacion.microscopia && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-teal-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Microscope className="w-5 h-5 text-teal-600" />
                <h3 className="font-semibold text-gray-900">Microscopia</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(clasificacion.microscopia).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Inmunohistoquímica */}
        {clasificacion.inmunohistoquimica && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-pink-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <ActivitySquare className="w-5 h-5 text-pink-600" />
                <h3 className="font-semibold text-gray-900">Inmunohistoquímica</h3>
              </div>
            </div>
            <div className="bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(clasificacion.inmunohistoquimica).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700 uppercase w-1/3">
                        {key}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{renderValor(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Mutaciones */}
        {clasificacion.mutaciones && Array.isArray(clasificacion.mutaciones) && clasificacion.mutaciones.length > 0 && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-purple-50 px-4 py-3 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Mutaciones Detectadas</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <div className="flex flex-wrap gap-2">
                {clasificacion.mutaciones.map((mutacion: string, index: number) => (
                  <span key={index} className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    {mutacion}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Diagnóstico Final */}
        {clasificacion.diagnostico_final && (
          <div className="border border-red-200 rounded-lg overflow-hidden bg-red-50">
            <div className="bg-red-100 px-4 py-3 border-b border-red-200">
              <h3 className="font-bold text-gray-900 text-lg">Diagnóstico Final</h3>
            </div>
            <div className="bg-white px-4 py-3">
              <p className="text-base text-gray-900 font-medium whitespace-pre-wrap">{renderValor(clasificacion.diagnostico_final)}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTablaFragmentada = () => {
    const resultados = jsonParseado?.resultados_por_fragmento || [];

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fragmento
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Clasificación
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {resultados.map((item: any, index: number) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900 max-w-md">
                  {item.fragmento_inicio}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span
                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      item.clasificacion === 'Spitz'
                        ? 'bg-blue-100 text-blue-800'
                        : item.clasificacion === 'No-Spitz'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {item.clasificacion}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Pestañas */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setPestanaActiva('tabla')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${
            pestanaActiva === 'tabla'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-gray-50 text-gray-600 hover:text-gray-900'
          }`}
        >
          Vista Organizada
        </button>
        <button
          onClick={() => setPestanaActiva('json')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${
            pestanaActiva === 'json'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-gray-50 text-gray-600 hover:text-gray-900'
          }`}
        >
          JSON Técnico
        </button>
      </div>

      {/* Errores stderr */}
      {resultado.stderr && (
        <div className="bg-red-50 border-b border-red-200 p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-900">Errores de Ejecución:</h4>
              <pre className="mt-2 text-sm text-red-800 whitespace-pre-wrap font-mono">
                {resultado.stderr}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Contenido */}
      <div className="p-6">
        {pestanaActiva === 'json' && (
          <div>
            {errorJson ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800">{errorJson}</p>
                <pre className="mt-4 text-sm text-gray-700 whitespace-pre-wrap font-mono">
                  {resultado.stdout}
                </pre>
              </div>
            ) : jsonParseado ? (
              <pre className="bg-gray-50 rounded-lg p-4 overflow-x-auto text-sm font-mono">
                {JSON.stringify(jsonParseado, null, 2)}
              </pre>
            ) : (
              <p className="text-gray-500">No hay datos para mostrar</p>
            )}
          </div>
        )}

        {pestanaActiva === 'tabla' && (
          <div>
            {jsonParseado ? (
              <>
                {scriptSeleccionado.includes('clasificacion_patologia') && renderTablaClasificacionPatologia()}
                {scriptSeleccionado.includes('detec_spitz') && !scriptSeleccionado.includes('chunked') && renderTablaDeteccionSpitz()}
                {scriptSeleccionado.includes('chunked') && renderTablaFragmentada()}
                {scriptSeleccionado.startsWith('custom_') && jsonParseado.resultado && (
                  <div className="space-y-4">
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {jsonParseado.nombre_analisis || 'Análisis Personalizado'}
                      </h3>
                      <p className="text-sm text-gray-600">{jsonParseado.descripcion}</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">Resultados del Análisis</h3>
                      </div>
                      <div className="bg-white">
                        {typeof jsonParseado.resultado === 'object' ? (
                          <table className="min-w-full divide-y divide-gray-200">
                            <tbody className="divide-y divide-gray-200">
                              {Object.entries(jsonParseado.resultado).map(([key, value]) => (
                                <tr key={key} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-medium text-gray-700 capitalize w-1/3">
                                    {key.replace(/_/g, ' ')}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-pre-wrap">
                                    {renderValor(value)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="px-4 py-3">
                            <p className="text-sm text-gray-900 whitespace-pre-wrap">
                              {renderValor(jsonParseado.resultado)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No hay datos para mostrar</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Información adicional */}
      <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 text-xs text-gray-600">
        <div className="flex items-center justify-between">
          <span>Estado: {resultado.exit_code === 0 ? 'Procesado exitosamente' : 'Error en procesamiento'}</span>
          {jsonParseado?.ModeloUsado && (
            <span>Modelo: {jsonParseado.ModeloUsado}</span>
          )}
          {jsonParseado?.modelo && (
            <span>Modelo: {jsonParseado.modelo}</span>
          )}
        </div>
      </div>
    </div>
  );
}
