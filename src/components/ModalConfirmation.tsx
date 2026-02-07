import  { FC } from 'react';

interface ModalConfirmacionExportacionProps{
  isOpen: boolean
  onClose:()=> void
  onConfirm:() => Promise<void>
}
export const ModalConfirmacionExportacion:FC<ModalConfirmacionExportacionProps> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-300/20 backdrop-blur-md bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">⚠️</span>
            Advertencia sobre Fórmulas
          </h2>
          
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 font-semibold mb-2">
              Excel podría eliminar fórmulas automáticamente por seguridad.
            </p>
          </div>
          
          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-2">Si esto pasa, prueba:</h3>
            <ol className="list-decimal pl-5 space-y-1 text-gray-600">
              <li>Click en <strong>"Habilitar edición"</strong> (barra amarilla superior)</li>
              <li>Ir a <strong>Fórmulas → Calcular hoja (F9)</strong></li>
              <li><strong>Guardar y volver a abrir</strong> el archivo</li>
              <li>Alternativa: Copiar fórmulas manualmente desde las columnas de referencia</li>
            </ol>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 rounded-b-xl">
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition font-semibold"
            >
              Exportar de todos modos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};