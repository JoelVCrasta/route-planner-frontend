"use client"

import {
  MapContainer,
  TileLayer,
  Popup,
  Marker,
  ZoomControl,
  Polyline,
  useMap,
} from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import Search from "./Search"
import { useEffect, useState } from "react"
import { Node } from "@/utils/types"

const ICON = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const MapBox = () => {
  const [route, setRoute] = useState<Node[] | null>(null)

  const startNode = route && route.length > 0 ? route[0] : null
  const endNode = route && route.length > 0 ? route[route.length - 1] : null

  const polylinePositions = route
    ? route.map((node) => [node.lat, node.lon] as [number, number])
    : []

  return (
    <section className="h-full w-full relative">
      <div className="absolute top-3 left-3 z-1000">
        <Search setRoute={setRoute} />
      </div>

      <MapContainer
        center={[12.87, 74.88]}
        zoomControl={false}
        zoom={14}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ZoomControl position="topright" />

        {route && (
          <>
            <Polyline
              positions={polylinePositions}
              pathOptions={{ color: "#3b82f6", weight: 5, opacity: 0.7 }}
            />

            {startNode && (
              <Marker position={[startNode.lat, startNode.lon]} icon={ICON}>
                <Popup>Start: {startNode.id}</Popup>
              </Marker>
            )}

            {endNode && (
              <Marker position={[endNode.lat, endNode.lon]} icon={ICON}>
                <Popup>Destination: {endNode.id}</Popup>
              </Marker>
            )}
          </>
        )}

        {route && <MapFocus positions={polylinePositions} />}
      </MapContainer>
    </section>
  )
}

const MapFocus = ({ positions }: { positions: [number, number][] }) => {
  const map = useMap()

  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions)
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [positions, map])

  return null
}

export default MapBox
