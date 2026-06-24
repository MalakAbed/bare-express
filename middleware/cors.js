const cors = require( "cors" );
const config = require( "../config" );

const corsMiddleware = cors( {
  origin ( origin, callback ) {
    if ( !origin ) {
      return callback( null, true );
    }

    if ( config.cors.origins.includes( origin ) || config.cors.origins.includes( "*" ) ) {
      return callback( null, true );
    }

    return callback( new Error( `Origin ${origin} not allowed by CORS` ) );
  },
  credentials: config.cors.credentials,
  methods: [ "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS" ],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "X-Access-Token",
    "X-Request-Id",
    "X-Correlation-Id",
    "X-Tenant-Id"
  ],
  exposedHeaders: [ "X-Request-Id", "X-Correlation-Id", "ETag" ]
} );

module.exports = corsMiddleware;
