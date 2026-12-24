const { getDefaultConfig } = require('expo/metro-config');
const { coach } = require('./src/services/coachServer.cjs');
const config = getDefaultConfig(__dirname);
const previous = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const original = previous ? previous(middleware, server) : middleware;
  return (req, res, next) => (req.url === '/__kalefit/coach' ? coach(req, res) : original(req, res, next));
};
module.exports = config;
