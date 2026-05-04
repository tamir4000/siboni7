module.exports = {
  root: true,
  ...require('@siboni7/config/eslint.preset.cjs'),
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
};
