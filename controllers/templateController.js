const resUtil = require( "../middleware/response" );

async function getRoot ( req, res ) {
  res.status( 200 ).json( resUtil.sendSuccess( {
    message: "Hello from Express!"
  } ) );
}

module.exports = {
  getRoot
};
