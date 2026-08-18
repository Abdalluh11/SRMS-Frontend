

const PROXY_CONFIG = {
  '/Api/v1/**': {
    target: 'http://localhost:5172',
    changeOrigin: true,
    secure: false,
    logLevel: 'debug',

  },
};

module.exports = PROXY_CONFIG;
