module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: 'test',
  testRegex: '.*\\.e2e-spec\\.ts$',
  moduleFileExtensions: ['ts', 'js', 'json'],
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/../tsconfig.json' }],
  },
  moduleNameMapper: {
    '^@siboni7/contracts$': '<rootDir>/../../../packages/contracts/src',
    '^@siboni7/contracts/(.*)$': '<rootDir>/../../../packages/contracts/src/$1',
  },
};
