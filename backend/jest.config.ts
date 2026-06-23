import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  clearMocks: true,
  collectCoverageFrom: [
    'controllers/**/*.ts',
    'middleware/**/*.ts',
    'models/**/*.ts',
    '!**/node_modules/**',
  ],
  coverageDirectory: 'coverage',
  setupFiles: ['dotenv/config'],
};

export default config;
