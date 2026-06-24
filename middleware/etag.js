const crypto = require( "crypto" );

function etagMiddleware ( req, res, next ) {
  res.json = ( body ) => {
    const payload = JSON.stringify( body );
    const etag = `"${crypto.createHash( "sha1" ).update( payload ).digest( "hex" )}"`;

    res.set( "ETag", etag );

    if ( req.headers[ "if-none-match" ] === etag ) {
      return res.status( 304 ).end();
    }

    res.set( "Content-Type", "application/json; charset=utf-8" );
    return res.send( payload );
  };

  next();
}

module.exports = etagMiddleware;
