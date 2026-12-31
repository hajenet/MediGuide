// 테스트용 APK를 만들거나(인자 없음) 연결된 폰에 설치하고 실행한다(--install).
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const APP = 'com.mediguide.app'
const android = path.resolve(import.meta.dirname, '../android')
const apk = path.join(android, 'app/build/outputs/apk/debug/app-debug.apk')
const run = (command, args, options) => {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.status !== 0) { console.error(result.error?.message ?? `실패: ${path.basename(command)}`); process.exit(result.status || 1) }
}

if (process.argv.includes('--install')) {
  const adb = process.env.ANDROID_HOME ? path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb') : 'adb'
  // -r은 앱 데이터를 남기고 덮어쓴다.
  run(adb, ['install', '-r', apk])
  run(adb, ['shell', 'am', 'start', '-n', `${APP}/.MainActivity`])
} else {
  const args = ['assembleDebug', '--no-daemon', '--console=plain', '-q']
  if (process.platform === 'win32') run(`.\\gradlew.bat ${args.join(' ')}`, [], { cwd: android, shell: true })
  else run('./gradlew', args, { cwd: android })
  console.log(apk)
}
