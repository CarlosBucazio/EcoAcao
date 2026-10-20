const { expo } = require('./app.json');

const googleMapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

// A chave só é necessária em builds próprios; o Expo Go já traz o Google Maps.
module.exports = {
  expo: {
    ...expo,
    ios: { ...expo.ios, config: { googleMapsApiKey: googleMapsKey } },
    android: { ...expo.android, config: { googleMaps: { apiKey: googleMapsKey } } },
  },
};
