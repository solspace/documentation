// Docusaurus and webpack load the minifier with require() and await its result.
exports.minify = async (html, options) => {
  const { minify } = await import('html-minifier');
  return minify(html, options);
};
