import { FC } from "react";

interface ModalConfirmacionExportacionProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void
}
export const ModalCleanRegistryConfirmacion: FC<
  ModalConfirmacionExportacionProps
> = ({ isOpen, onClose, onConfirm }) => {

  if (!isOpen) return null;

  return (
    <div className=" bg-white/10 w-[125%] backdrop-blur-sm h-screen flex items-center justify-center top-0 absolute z-50 -left-67">
      <div className=" bg-gray-100 border border-gray-300 rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          <h2 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            ¿Esta seguro que desea eliminar el registro?
          </h2>

          <div className=" p-2 text-center bg-red-500/60 flex items-center justify-center border border-red-700 rounded-lg">
            <p className="text-white text-md font-semibold mb-2">
              Estos datos no se recuperaran
            </p>
          </div>
        </div>

        <div className=" px-6 py-4  rounded-b-xl">
          <div className="flex gap-3 justify-between">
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
              Limpiar
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
