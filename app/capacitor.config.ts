import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.mediguide.app',
  appName: 'MediGuide',
  webDir: 'dist',
  backgroundColor: '#0E5A52',
  // 화면 위쪽이 항상 밝으므로 휴대폰이 어두운 모드여도 상태 표시줄 글자를 어둡게 둔다.
  plugins: { SystemBars: { style: 'LIGHT' } },
}

export default config
