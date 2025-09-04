import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize, KeyboardStyle } from '@capacitor/keyboard'; // Import KeyboardResize and KeyboardStyle

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'mbc-ams-app',
  webDir: 'www',
  plugins: {
    Keyboard: { // This is where you configure the Keyboard plugin
      resize: KeyboardResize.Body, // Configure how the app resizes when the keyboard appears
      style: KeyboardStyle.Default, // Set to dark or light if you need a specific keyboard theme
      resizeOnFullScreen: true // This is for Android workaround, but can be included for completeness if you target both platforms
    },
    StatusBar: {
      style: 'light',
      backgroundColor: '#000000',
      overlaysWebView: true,
      show: true
    }
  }
};

export default config;
