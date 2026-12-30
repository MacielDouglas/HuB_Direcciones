"use client";

import dynamic from "next/dynamic";

const AddressViewMapDynamic = dynamic(
  () => import("./AddressViewMap").then((m) => m.AddressViewMap),
  {
    ssr: false,
    loading: () => <div className="h-96 w-full animate-pulse bg-muted" aria-hidden="true" />,
  },
);

interface Props {
  latitude: number;
  longitude: number;
  className?: string;
  mapClassName?: string;
}

/** Carrega o mapa de rota sob demanda, fora do bundle inicial da página. */
export function LazyAddressViewMap(props: Props) {
  return <AddressViewMapDynamic {...props} />;
}
