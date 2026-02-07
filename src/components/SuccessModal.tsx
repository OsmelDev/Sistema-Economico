import { FC } from "react";

interface SuccessModalProps{
isOpen:boolean
onClose:()=>void
}

export const SuccessModal:FC<SuccessModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
  
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
          <div className="p-8">
            <div className="text-center">
              {/* Icono de éxito */}
              <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">✅</span>
              </div>
              
              {/* Título */}
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                ¡Excel Exportado Exitosamente!
              </h2>
              
              {/* Mensaje */}
              <p className="text-gray-600 mb-8">
                El archivo se guardó con fórmulas automáticas.
              </p>
              
              {/* Instrucciones importantes */}
              <div className="text-left p-5 bg-blue-50 rounded-lg border border-blue-200 mb-8">
                <h3 className="font-semibold text-blue-800 mb-3 text-lg flex items-center gap-2">
                  <span>📋</span>
                  Pasos importantes al abrir:
                </h3>
                <ol className="list-decimal pl-6 space-y-3 text-blue-700">
                  <li>
                    <strong>Abrir el archivo en Excel</strong>
                    <p className="text-sm text-blue-600 mt-1">Si ves una barra amarilla, haz clic en "Habilitar edición"</p>
                  </li>
                  <li>
                    <strong>Actualizar fórmulas</strong>
                    <p className="text-sm text-blue-600 mt-1">Ve a <code>Fórmulas → Calcular hoja</code> o presiona <kbd className="px-2 py-1 bg-gray-100 rounded text-sm">F9</kbd></p>
                  </li>
                  <li>
                    <strong>Verificar resultados</strong>
                    <p className="text-sm text-blue-600 mt-1">Las columnas D, F, H deben mostrar fórmulas activas</p>
                  </li>
                  <li>
                    <strong>Si hay problemas</strong>
                    <p className="text-sm text-blue-600 mt-1">Guarda el archivo y vuélvelo a abrir</p>
                  </li>
                </ol>
              </div>
              
              {/* Información del archivo */}
              <div className="text-left p-4 bg-green-50 rounded-lg border border-green-200 mb-8">
                <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                  <span>📁</span>
                  Información del archivo:
                </h4>
                <ul className="space-y-2 text-green-700">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span><strong>Hoja 1:</strong> Datos con fórmulas automáticas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span><strong>Columnas C, E, G:</strong> Fórmulas como texto (para referencia)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    <span><strong>Columnas D, F, H:</strong> Fórmulas Excel activas</span>
                  </li>
                </ul>
              </div>
              
              {/* Botón de cierre */}
              <button
                onClick={onClose}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition font-semibold text-lg shadow-lg hover:shadow-xl w-full"
              >
                ¡Entendido, continuar!
              </button>
              
              {/* Nota adicional */}
              <p className="text-sm text-gray-500 mt-6">
                💡 <em>Puedes encontrar el archivo en tu carpeta de descargas o donde lo hayas guardado.</em>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };