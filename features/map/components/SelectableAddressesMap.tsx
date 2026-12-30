"use client";

import { LazyMapboxProvider } from "../core/LazyMapboxProvider";
import {
  type SelectableAddress,
  SelectableAddressesLayer,
} from "../layers/SelectableAddressesLayer";

interface Props {
  addresses: SelectableAddress[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  className?: string;
}

/** Mapa de seleção de endereços carregado sob demanda (isola o bundle do Mapbox). */
export function SelectableAddressesMap({
  addresses,
  selectedIds,
  onToggle,
  className = "h-72 w-full sm:h-80",
}: Props) {
  return (
    <LazyMapboxProvider className={className}>
      <SelectableAddressesLayer
        addresses={addresses}
        selectedIds={selectedIds}
        onToggle={onToggle}
      />
    </LazyMapboxProvider>
  );
}
