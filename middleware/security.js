const helmet = require( "helmet" );
const config = require( "../config" );

const securityMiddleware = helmet( {
  contentSecurityPolicy: config.env === "production" ? undefined : false,
  crossOriginEmbedderPolicy: false
} );

module.exports = securityMiddleware;
