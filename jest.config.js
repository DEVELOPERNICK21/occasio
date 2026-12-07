module.exports = {
  preset: '@react-native/jest-preset',
  // docs-site lib tests (plain TS, no DOM) run here too; skip its build output.
  testPathIgnorePatterns: ['/node_modules/', '/docs-site/.next/', '/functions/lib/'],
  moduleNameMapper: {
    '\\.(mp3|wav)$': '<rootDir>/jest.assetStub.js',
    // The ESM build is .mjs, which jest does not transform.
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
    // The app loads each icon from its own file (see src/shared/ui/icons/lucide.ts).
    '^lucide-react-native/icons/(.*)$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
  setupFiles: ['./jest.setup.js'],
  // A file's first screen render loads much of React Native and has taken 4.7 s with a cold cache on a
  // fast Mac, so the default 5 s fails on GitHub's slower runners.
  testTimeout: 20000,
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-native-firebase|@react-native-google-signin|@invertase|firebase|@firebase|react-native-.*|@react-navigation/.*|lucide-react-native)/)',
  ],
};
