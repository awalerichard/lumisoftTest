module.exports = async () => {
  const react = (await import('@vitejs/plugin-react')).default;
  const path = await import('path');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.default.resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 3000,
      proxy: {
        '/api': 'http://localhost:4000',
      },
    },
  };
};
