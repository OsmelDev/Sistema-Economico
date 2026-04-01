import { FC, useState } from "react";
import { ModalCleanRegistryConfirmacion } from "./ModalCleanRegistryConfirmacion";
import { BrushCleaning } from "lucide-react";

interface ButtonCleanRegistryProps {
  clean: () => void;
  title?: string;
  label?: string | null;
}

const ButtonCleanRegistry: FC<ButtonCleanRegistryProps> = ({
  clean,
  title,
  label = "Limpiar registro",
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const onConfirm = () => {
    clean();
    setIsOpen(false);
  };

  const onClose = () => {
    setIsOpen(false);
  };

  return (
    <div >
      <button
        onClick={() => setIsOpen(true)}
        title={title}
        className="bg-gradient-to-r from-red-400 to-red-600 text-white px-3 py-2 cursor-pointer rounded-xl font-semibold flex items-center gap-3 hover:shadow-md shadow-sm shadow-gray-600  transition"
      >
        <BrushCleaning size={20} />
        {label}
      </button>
      <ModalCleanRegistryConfirmacion
        onConfirm={onConfirm}
        isOpen={isOpen}
        onClose={onClose}
      />
    </div>
  );
};

export default ButtonCleanRegistry;
