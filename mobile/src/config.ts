// API origin for the mobile app.
//
// Local development (default): the API running on this computer.
//   - Android emulator / web: http://localhost:4000
//   - Physical phone on the same Wi-Fi: use the computer's LAN IP,
//     e.g. http://192.168.1.20:4000
//
// Hosted API: set EXPO_PUBLIC_API_URL in mobile/.env (see mobile/.env.example)
// to the public HTTPS URL, e.g. https://stop-the-bullying-api.onrender.com
// No code change is needed — restart Expo after setting it.
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
