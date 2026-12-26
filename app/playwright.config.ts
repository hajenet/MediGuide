import { defineConfig } from '@playwright/test'
// 설치된 Chrome을 쓴다. 먼저 npm run build를 실행한다
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: 3, timeout: 20_000,
  use: { baseURL: 'http://localhost:4183', channel: 'chrome', locale: 'ko-KR', viewport: { width: 1280, height: 860 } },
  webServer: { command: 'npx vite preview --port 4183 --strictPort', url: 'http://localhost:4183', reuseExistingServer: false },
})
