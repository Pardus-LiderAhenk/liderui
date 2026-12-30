module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.vue$': '@vue/vue3-jest',
    '^.+\\.js$': 'babel-jest'
  },
  moduleFileExtensions: ['js', 'json', 'vue'],
  moduleNameMapper: {
    '\\.(png|jpe?g|gif|svg|ico|css|scss)$': '<rootDir>/tests/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1'
  }
}
