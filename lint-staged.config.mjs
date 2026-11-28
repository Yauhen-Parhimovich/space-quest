/** @type {import('lint-staged').Configuration} */
export default {
  '*.{ts,mts,cts,js,mjs,cjs,vue}': ['oxlint --deny-warnings --fix'],
  '*.{ts,vue}': ['eslint --cache --max-warnings=0 --fix'],
  '*.vue': ['stylelint --cache --fix'],
  '*.css': ['stylelint --cache --fix'],
  '*': ['prettier --write --ignore-unknown'],
};
