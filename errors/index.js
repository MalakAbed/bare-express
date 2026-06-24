const AppError = require( "./AppError" );

function badRequest ( message, code = "BAD_REQUEST" ) {
  return new AppError( message, 400, code );
}

function unauthorized ( message = "Unauthorized", code = "UNAUTHORIZED" ) {
  return new AppError( message, 401, code );
}

function forbidden ( message = "Forbidden", code = "FORBIDDEN" ) {
  return new AppError( message, 403, code );
}

function notFound ( message = "Resource not found", code = "NOT_FOUND" ) {
  return new AppError( message, 404, code );
}

function conflict ( message, code = "CONFLICT" ) {
  return new AppError( message, 409, code );
}

function tooManyRequests ( message = "Too many requests", code = "RATE_LIMITED" ) {
  return new AppError( message, 429, code );
}

function internal ( message = "Internal server error", code = "INTERNAL_ERROR" ) {
  return new AppError( message, 500, code );
}

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  tooManyRequests,
  internal
};
