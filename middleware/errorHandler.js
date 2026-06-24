const logger = require( "../services/Logger" );
const { AppError } = require( "../errors" );
const config = require( "../config" );

function notFoundHandler ( req, res, next ) {
  next( new AppError( `Route ${req.method} ${req.originalUrl} not found`, 404, "ROUTE_NOT_FOUND" ) );
}

function errorHandler ( error, req, res, next ) {
  if ( res.headersSent ) {
    return next( error );
  }

  const isOperational = error instanceof AppError && error.isOperational;
  const statusCode = error.statusCode || 500;
  const code = error.code || "INTERNAL_ERROR";

  const logPayload = {
    message: error.message,
    code,
    statusCode,
    stack: error.stack,
    path: req.originalUrl,
    method: req.method
  };

  if ( statusCode >= 500 ) {
    logger.error( "unhandled_error", logPayload );
  } else {
    logger.warn( "request_error", logPayload );
  }

  const response = {
    success: false,
    error: {
      message: isOperational || config.env !== "production"
        ? error.message
        : "Internal server error",
      code
    }
  };

  if ( config.env !== "production" && error.stack ) {
    response.error.stack = error.stack;
  }

  res.status( statusCode ).json( response );
}

module.exports = {
  notFoundHandler,
  errorHandler
};
