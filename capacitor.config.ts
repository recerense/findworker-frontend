import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'in.findworker.app',
  appName: 'FindWorker',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
  ios: { contentInset: 'automatic' },
}

export default config
