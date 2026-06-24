const config = require( "../config" );
const logger = require( "../services/Logger" );
const asyncHandler = require( "./asyncHandler" );
const { badRequest, internal } = require( "../errors" );

const validateApp = asyncHandler( async ( req, res, next ) => {
  if ( !config.eAuthUrl ) {
    throw internal( "E-Auth URL is not configured" );
  }

  const endpoint = "e_auth/validate/apps";
  const url = `${config.eAuthUrl}/${endpoint}?token=${encodeURIComponent( req.token )}`;

  let response;

  try {
    response = await fetch( url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${req.token}`
      }
    } );
  } catch ( error ) {
    logger.error( "eauth_request_failed", { error: error.message } );
    throw internal( "Failed to validate application token" );
  }

  let data;

  try {
    data = await response.json();
  } catch ( error ) {
    logger.error( "eauth_parse_failed", { error: error.message } );
    throw badRequest( "Invalid response from E-Auth service" );
  }

  if ( data && data.success === false ) {
    const message = data.data && data.data.message
      ? data.data.message
      : JSON.stringify( data );
    throw badRequest( message );
  }

  next();
} );

module.exports = { validateApp };
