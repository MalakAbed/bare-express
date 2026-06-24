const express = require( "express" );
const config = require( "../../config" );
const resUtil = require( "../../middleware/response" );

const router = express.Router();

router.get( "/", ( req, res ) => {
  res.status( 200 ).json( resUtil.sendSuccess( {
    status: "ok",
    uptime: process.uptime(),
    environment: config.env,
    timestamp: new Date().toISOString()
  } ) );
} );

module.exports = router;
