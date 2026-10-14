import { createElement, useMemo } from 'react';
import { View } from 'react-native';
import { MapPlace } from '../../types/navigation';
import { MARKER_COLORS, RIO_DE_JANEIRO_REGION } from './mapConstants';

function toMarkerData(places: MapPlace[]) {
  return places.map((p) => ({
    lat: p.latitude,
    lng: p.longitude,
    title: p.title,
    description: p.description,
    color: MARKER_COLORS[p.type],
  }));
}

// Evita fechar a tag <script> via dados
const toJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

function buildHtml(places: MapPlace[]) {
  const json = toJson(toMarkerData(places));
  return `<!doctype html><html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0}</style></head><body><div id="map"></div><script>
var map=L.map('map').setView([${RIO_DE_JANEIRO_REGION.latitude},${RIO_DE_JANEIRO_REGION.longitude}],12);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
var places=${json};
places.forEach(function(p){
  var m=L.circleMarker([p.lat,p.lng],{radius:9,color:'#fff',weight:2,fillColor:p.color,fillOpacity:1}).addTo(map);
  var box=document.createElement('div');
  var b=document.createElement('b');b.textContent=p.title;
  var d=document.createElement('div');d.textContent=p.description||'';
  box.appendChild(b);box.appendChild(d);m.bindPopup(box);
});
</script></body></html>`;
}

export function WebMap({ places }: { places: MapPlace[] }) {
  const html = useMemo(() => buildHtml(places), [places]);
  return (
    <View style={{ height: 420, marginHorizontal: 22, marginTop: 12, borderRadius: 18, overflow: 'hidden' }}>
      {createElement('iframe', {
        srcDoc: html,
        title: 'Mapa',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}
