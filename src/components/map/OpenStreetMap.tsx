import { useMemo } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { MapPlace } from '../../types/navigation';
import { MARKER_COLORS, RIO_DE_JANEIRO_REGION } from './mapConstants';

function buildMapHtml(places: MapPlace[]) {
  const markers = places.map((place) => ({
    id: place.id,
    title: place.title,
    latitude: place.latitude,
    longitude: place.longitude,
    color: MARKER_COLORS[place.type],
  }));
  const markerJson = JSON.stringify(markers).replace(/</g, '\\u003c');

  return `<!doctype html><html><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>html,body,#map{height:100%;margin:0} .leaflet-control-attribution{font-size:10px}</style>
</head><body><div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map=L.map('map').setView([${RIO_DE_JANEIRO_REGION.latitude},${RIO_DE_JANEIRO_REGION.longitude}],12);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
(${markerJson}).forEach(function(place){
  var marker=L.circleMarker([place.latitude,place.longitude],{radius:9,color:'#fff',weight:2,fillColor:place.color,fillOpacity:1}).addTo(map);
  marker.on('click',function(){window.ReactNativeWebView.postMessage(place.id);});
});
</script></body></html>`;
}

export function OpenStreetMap({
  places,
  onSelect,
  style,
}: {
  places: MapPlace[];
  onSelect: (place: MapPlace) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const html = useMemo(() => buildMapHtml(places), [places]);

  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <WebView
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        scrollEnabled={false}
        onMessage={({ nativeEvent }) => {
          const place = places.find((item) => item.id === nativeEvent.data);
          if (place) onSelect(place);
        }}
        style={{ flex: 1 }}
      />
    </View>
  );
}