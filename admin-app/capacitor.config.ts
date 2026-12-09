import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.web.carikerjaan.admin',
  appName: 'CK Admin',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      'carikerjaanwebid-e84fc.firebaseapp.com',
      'accounts.google.com',
      'apis.google.com',
      'res.cloudinary.com',
      'carikerjaan.web.id',
    ],
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#082B65',
  },
};

export default config;
