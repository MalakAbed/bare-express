class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {string} [code='INTERNAL_ERROR']
   * @param {boolean} [isOperational=true]
   */
  constructor ( message, statusCode = 500, code = "INTERNAL_ERROR", isOperational = true ) {
    super( message );
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    Error.captureStackTrace( this, this.constructor );
  }
}

module.exports = AppError;
