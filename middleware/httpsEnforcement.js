const config = require( "../config" );

function httpsEnforcementMiddleware ( req, res, next ) {
  if ( config.env !== "production" ) {
    return next();
  }

  const isSecure = req.secure || req.headers[ "x-forwarded-proto" ] === "https";

  if ( !isSecure ) {
    return res.redirect( 301, `https://${req.headers.host}${req.originalUrl}` );
  }

  return next();
}

module.exports = httpsEnforcementMiddleware;
