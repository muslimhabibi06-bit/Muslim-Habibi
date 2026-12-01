import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.base6972dcae305936a313eddb67.app',
  appName: 'Habibi Sanctuary',
  webDir: 'dist',
  backgroundColor: '#0b0614',
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    useLegacyBridge: false,
    backgroundColor: '#0b0614'
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_sanctuary',
      iconColor: '#10b981',
      presentationOptions: ['badge', 'sound', 'banner', 'list']
    },
    CapacitorHttp: {
      enabled: false
    }
  },
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation: [
      'ais-pre-wms7uvdvyzhfoypi56tzu5-1027205347352.europe-west2.run.app',
      'ais-dev-wms7uvdvyzhfoypi56tzu5-1027205347352.europe-west2.run.app',
      '*.run.app',
      'dulcet-taffy-dd152b.netlify.app'
    ]
  }
};

export default config;

