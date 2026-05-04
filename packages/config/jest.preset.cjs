/** Shared Jest preset for Node packages. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'json'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  transform: {
    '^.+\\.(t|j)sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }],
  },
  moduleNameMapper: {
    '^@siboni7/contracts$': '<rootDir>/../../packages/contracts/src',
    '^@siboni7/contracts/(.*)$': '<rootDir>/../../packages/contracts/src/$1',
  },
};
