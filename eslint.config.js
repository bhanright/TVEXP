// Lints the TV app as ES2017, the newest JavaScript the webOS 5 engine
// (Chromium 68) fully supports. Syntax newer than that fails here.
module.exports = [
  {
    files: ['kids-home/**/*.js'],
    languageOptions: {
      ecmaVersion: 2017,
      sourceType: 'script',
      globals: {
        window: 'readonly', document: 'readonly', performance: 'readonly',
        setTimeout: 'readonly', clearTimeout: 'readonly',
        Sound: 'readonly', Luna: 'readonly'
      }
    },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { caughtErrors: 'none' }] }
  }
];
