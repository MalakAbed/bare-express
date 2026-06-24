const config = require( "../config" );

function cacheControlMiddleware ( req, res, next ) {
  if ( config.cache.maxAgeSeconds > 0 && req.method === "GET" ) {
    res.set( "Cache-Control", `public, max-age=${config.cache.maxAgeSeconds}` );
  } else {
    res.set( "Cache-Control", "no-store" );
  }

  next();
}

module.exports = cacheControlMiddleware;
