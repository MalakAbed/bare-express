/**
 * Creates a validation middleware from a predicate function.
 * @param {Function} predicate
 * @param {string} message
 * @param {number} [statusCode=400]
 */
function validate ( predicate, message, statusCode = 400 ) {
  return ( req, res, next ) => {
    try {
      if ( predicate( req ) ) {
        return next();
      }

      const { AppError } = require( "../errors" );
      return next( new AppError( message, statusCode, "VALIDATION_ERROR" ) );
    } catch ( error ) {
      return next( error );
    }
  };
}

module.exports = validate;
