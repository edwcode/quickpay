'use strict';

// react-redux/immer/redux-persist ship ESM-only builds behind the "react-native"
// export condition RN's jest preset enables. Dropping it here forces plain
// CommonJS, which Jest can actually parse.
const NodeEnvironment = require('jest-environment-node').TestEnvironment;

module.exports = class CommonJsFriendlyEnvironment extends NodeEnvironment {
  customExportConditions = ['require'];
};
