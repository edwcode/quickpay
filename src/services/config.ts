import { Platform } from 'react-native';

// Android emulators can't reach the host machine's `localhost`, they need the
// special 10.0.2.2 alias. On a physical device replace this with your
// machine's LAN IP (see README).
export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:3000',
  default: 'http://localhost:3000',
});
