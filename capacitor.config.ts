import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.matchao',
  appName: 'matchao',
  webDir: 'dist',
  backgroundColor: '#0a0d0b',
  loggingBehavior: 'none',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    // Icônes de la barre d'état en clair, adaptées au thème sombre.
    SystemBars: {
      style: 'DARK',
      insetsHandling: 'css',
    },
  },
  ios: {
    contentInset: 'never',
    limitsNavigationsToAppBoundDomains: false,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
