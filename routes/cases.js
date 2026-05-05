// routes/cases.js
// Defines all application routes and maps them to their controllers.

const express = require("express");
const router  = express.Router();
const { getCasesJSON, getCasesPage } = require("../controllers/casesController");

// Main HTML page — renders the case grid with filters
router.get("/", getCasesPage);

// JSON endpoint — useful for testing with curl or future API integrations
router.get("/cases", getCasesJSON);

module.exports = router;