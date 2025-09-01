module.exports = {
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  extends: ["google"],
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
  rules: {
    "class-methods-use-this": "error",
  },
};
