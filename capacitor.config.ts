import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.masarif.expenses',
  appName: 'Masarif',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
