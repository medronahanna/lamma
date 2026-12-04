import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/** Shows public venue pins only – never user locations. Tiles © OpenStreetMap contributors. */
export default function ActivityMap({ activities, selectedId, onSelect }) {
  const el = useRef(null); const map = useRef(null); const layer = useRef(null); const lastKey = useRef('');
  useEffect(() => {
    map.current = L.map(el.current).setView([28.0, 31.0], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 18 }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current.remove(); lastKey.current = ''; };
  }, []);
  useEffect(() => {
    layer.current.clearLayers();
    const pts = activities.filter((a) => a.mode === 'offline');
    pts.forEach((a) => L.marker([a.lat, a.lng], { title: a.title, icon: L.divIcon({ className: '', html: `<span class="pin-dot ${a.id === selectedId ? 'sel' : ''}"></span>`, iconSize: [22, 22], iconAnchor: [11, 22] }) })
      .on('click', () => onSelect(a.id)).addTo(layer.current));
    const key = pts.map((a) => a.id).join();
    if (pts.length && key !== lastKey.current) { map.current.fitBounds(pts.map((a) => [a.lat, a.lng]), { padding: [40, 40], maxZoom: 11 }); lastKey.current = key; }
  }, [activities, selectedId, onSelect]);
  return <div ref={el} className="map" role="application" aria-label="Map of activity venues" />;
}
