const { randomUUID } = require( "crypto" );
const { runWithRequestContext } = require( "../context/requestContext" );

const REQUEST_ID_HEADER = "x-request-id";
const CORRELATION_ID_HEADER = "x-correlation-id";

function requestIdMiddleware ( req, res, next ) {
  const requestId = req.headers[ REQUEST_ID_HEADER ] || randomUUID();
  const correlationId = req.headers[ CORRELATION_ID_HEADER ] || requestId;

  req.id = requestId;
  req.correlationId = correlationId;

  res.setHeader( REQUEST_ID_HEADER, requestId );
  res.setHeader( CORRELATION_ID_HEADER, correlationId );

  const store = {
    requestId,
    correlationId,
    method: req.method,
    path: req.originalUrl
  };

  runWithRequestContext( store, () => next() );
}

module.exports = requestIdMiddleware;
