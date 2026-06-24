const express = require( "express" );
const compression = require( "compression" );
const path = require( "path" );

const config = require( "./config" );
const routes = require( "./routes" );
const requestIdMiddleware = require( "./middleware/requestId" );
const requestLoggingMiddleware = require( "./middleware/logging" );
const securityMiddleware = require( "./middleware/security" );
const corsMiddleware = require( "./middleware/cors" );
const httpsEnforcementMiddleware = require( "./middleware/httpsEnforcement" );
const cacheControlMiddleware = require( "./middleware/cache" );
const etagMiddleware = require( "./middleware/etag" );
const {
  ipRateLimiter,
  userRateLimiter,
  tenantRateLimiter
} = require( "./middleware/rateLimit" );
const { notFoundHandler, errorHandler } = require( "./middleware/errorHandler" );

function createApp () {
  const app = express();

  if ( config.trustProxy ) {
    app.set( "trust proxy", 1 );
  }

  app.disable( "x-powered-by" );

  app.use( requestIdMiddleware );
  app.use( httpsEnforcementMiddleware );
  app.use( securityMiddleware );
  app.use( corsMiddleware );
  app.use( compression() );
  app.use( express.json( { limit: config.bodyLimit } ) );
  app.use( express.urlencoded( { extended: false, limit: config.bodyLimit } ) );
  app.use( requestLoggingMiddleware );
  app.use( cacheControlMiddleware );
  app.use( etagMiddleware );

  app.use( ipRateLimiter );
  app.use( userRateLimiter );
  app.use( tenantRateLimiter );

  app.use( express.static( path.join( __dirname, "uploads" ) ) );

  routes( app );

  app.use( notFoundHandler );
  app.use( errorHandler );

  return app;
}

module.exports = createApp;
