import 'dotenv/config';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.js'],
    setupFiles: ['./src/tests/setup.js'],
    fileParallelism: false,
    testTimeout: 15000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL,
      JWT_SECRET: 'secret_de_test',
      CLIENT_URL: 'http://localhost:5173',
      ORGANIZER_INVITE_CODE: 'invite-test',
    },
  },
});