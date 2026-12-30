"use client";

import type mapboxgl from "mapbox-gl";
import { createContext, useContext } from "react";

export type MapContextType = {
  map: mapboxgl.Map | null;
  isLoaded: boolean;
};

export const MapContext = createContext<MapContextType>({
  map: null,
  isLoaded: false,
});

export function useMapInstance() {
  return useContext(MapContext);
}
