const themeConfig = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
            pixel: ['"Pixelify Sans"', 'sans-serif'],
          }
        }
      }
    };

module.exports = {
  content: ['./index.html', './src/**/*.js'],
  ...themeConfig,
};
