const express = require( "express" );
const asyncHandler = require( "../../middleware/asyncHandler" );
const templateController = require( "../../controllers/templateController" );

const router = express.Router();

router.get( "/", asyncHandler( templateController.getRoot ) );

module.exports = router;
