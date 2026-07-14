module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  testEnvironment: '<rootDir>/jest/testEnvironment.js',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/backend/'],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|react-native-.*)/)',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'App.tsx',
    '!src/**/index.ts',
    '!src/types/**',
    '!src/navigation/types.ts',
    '!src/testUtils/**',
  ],
  coveragePathIgnorePatterns: ['/node_modules/', '<rootDir>/backend/'],
  coverageThreshold: {
    global: {
      statements: 80,
      lines: 80,
      functions: 80,
      branches: 70,
    },
  },
};
