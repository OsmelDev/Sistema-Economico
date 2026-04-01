import { Search } from "lucide-react";
import { Dispatch, FC, SetStateAction } from "react";
import { Input } from "../../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { OrderStatus } from "../../../lib/types";

interface FiltersCompoentProps {
  setSearchTerm: Dispatch<SetStateAction<string>>;
  searchTerm: string;
  setStatusFilter: Dispatch<SetStateAction<string>>;
  statusFilter: string;
  statusLabels: Record<OrderStatus, string>;
}

const FiltersCompoent: FC<FiltersCompoentProps> = ({
  setSearchTerm,
  searchTerm,
  setStatusFilter,
  statusFilter,
  statusLabels,
}) => {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o telefono..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="Filtrar estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos</SelectItem>
          {(Object.keys(statusLabels) as OrderStatus[]).map((s) => (
            <SelectItem key={s} value={s}>
              {statusLabels[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default FiltersCompoent;
