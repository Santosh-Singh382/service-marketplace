// MapView — interactive map with markers.
//
// Two rendering backends:
//  - Google Maps (JS API) when VITE_GOOGLE_MAPS_API_KEY is configured.
//  - Leaflet + OpenStreetMap as a free, key-less fallback (default).
//
// Markers accept a `tone` of 'service' | 'customer' | 'provider' | 'emergency'
// which maps to a coloured pin. `onClick(coords)` fires when the map is
// clicked/dragged-to (used by the location picker).

import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import * as L from 'leaflet'
import { loadGoogleMaps, hasGoogleMapsKey } from '../../services/googleMaps'
import { cn } from '../../utils'

const TONE_CLASS = {
  service: 'map-pin',
  customer: 'map-pin map-pin--customer',
  provider: 'map-pin map-pin--provider',
  emergency: 'map-pin map-pin--emergency',
}

const createLeafletIcon = (tone) =>
  L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="${TONE_CLASS[tone] ?? TONE_CLASS.service}"></span>`,
    iconSize: [24, 34],
    iconAnchor: [12, 34],
    popupAnchor: [0, -32],
  })

const LeafletMap = ({ center, markers = [], zoom = 13, onPick, className }) => {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, { scrollWheelZoom: false })
    map.setView([center?.lat ?? 20.5937, center?.lng ?? 78.9629], zoom)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)
    if (onPick) {
      map.on('click', (event) => onPick({ lat: event.latlng.lat, lng: event.latlng.lng }))
    }
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = []
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Recentre when the centre changes (e.g. after geocoding a search).
  useEffect(() => {
    if (mapRef.current && center?.lat != null) {
      mapRef.current.setView([center.lat, center.lng], center.zoom ?? mapRef.current.getZoom())
    }
  }, [center])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []
    markers.forEach((marker) => {
      if (marker?.lat == null || marker?.lng == null) return
      const leafletMarker = L.marker([marker.lat, marker.lng], {
        icon: createLeafletIcon(marker.tone),
      }).addTo(map)
      if (marker.title || marker.popup) {
        leafletMarker.bindPopup(
          `<strong>${marker.title ?? ''}</strong>${marker.popup ? `<br/><span>${marker.popup}</span>` : ''}`
        )
      }
      markersRef.current.push(leafletMarker)
    })
  }, [markers])

  return <div ref={containerRef} className={cn('z-0 h-full w-full', className)} />
}

const GoogleMapView = ({ center, markers = [], zoom = 13, onPick, className }) => {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const [gmaps, setGmaps] = useState(null)

  useEffect(() => {
    let mounted = true
    loadGoogleMaps()
      .then((maps) => {
        if (mounted) setGmaps(maps)
      })
      .catch(() => setGmaps('error'))
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!gmaps || gmaps === 'error' || !containerRef.current || mapRef.current) return
    const map = new gmaps.Map(containerRef.current, {
      center: { lat: center?.lat ?? 20.5937, lng: center?.lng ?? 78.9629 },
      zoom,
      mapTypeControl: false,
      fullscreenControl: false,
    })
    if (onPick) {
      map.addListener('click', (event) => onPick({ lat: event.latLng.lat(), lng: event.latLng.lng() }))
    }
    mapRef.current = map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gmaps])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !gmaps || gmaps === 'error') return
    map.setCenter({ lat: center?.lat ?? 20.5937, lng: center?.lng ?? 78.9629 })
  }, [center, gmaps])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !gmaps || gmaps === 'error') return
    markers.forEach((marker) => {
      if (marker?.lat == null || marker?.lng == null) return
      const m = new gmaps.Marker({
        position: { lat: marker.lat, lng: marker.lng },
        map,
        title: marker.title,
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: marker.tone === 'emergency' ? '#f43f5e' : marker.tone === 'customer' ? '#10b981' : marker.tone === 'provider' ? '#6366f1' : '#f59e0b',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
      })
      if (marker.popup) {
        gmaps.event.addListener(m, 'click', () => {
          const info = new gmaps.InfoWindow({ content: `<strong>${marker.title ?? ''}</strong><br/>${marker.popup}` })
          info.open(map, m)
        })
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, gmaps])

  return <div ref={containerRef} className={cn('z-0 h-full w-full', className)} />
}

/**
 * @param {{ center?: {lat, lng, zoom?}, markers?: Array, zoom?: number, onPick?: (coords)=>void, className?: string }} props
 */
const MapView = (props) => {
  if (hasGoogleMapsKey) return <GoogleMapView {...props} />
  return <LeafletMap {...props} />
}

export default MapView
