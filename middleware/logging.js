const logger = require( "../services/Logger" );

function requestLoggingMiddleware ( req, res, next ) {
  const start = process.hrtime.bigint();

  res.on( "finish", () => {
    const durationMs = Number( process.hrtime.bigint() - start ) / 1e6;

    logger.info( "request_completed", {
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Math.round( durationMs ),
      ip: req.ip,
      userAgent: req.get( "user-agent" )
    } );
  } );

  next();
}

module.exports = requestLoggingMiddleware;
