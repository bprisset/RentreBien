const googleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    [
      'react-native-maps',
      googleMapsApiKey
        ? {
            androidGoogleMapsApiKey: googleMapsApiKey,
          }
        : {},
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'RentreBien utilise votre position pour vous situer sur la carte et calculer vos itinéraires.',
      },
    ],
  ],
});
