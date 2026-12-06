
const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  // Ignore generated and dependency files
  {
    ignores: [
      "node_modules/**",
      "uploads/**",
      "coverage/**"
    ]
  },

  // Recommended JavaScript rules
  js.configs.recommended,

  // Backend and Jest tests
  {
    files: [
      "server.js",
      "tests/**/*.js",
      "*.config.js",
      "eslint.config.js"
    ],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",

      globals: {
        ...globals.node,
        ...globals.jest
      }
    }
  },

  // Frontend JavaScript
  {
    files: ["public/**/*.js"],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",

      globals: {
        ...globals.browser
      }
    }
  }
];
