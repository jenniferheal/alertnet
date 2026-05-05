// controllers/casesController.js
// Parses requests, calls the service, and returns JSON or rendered HTML.

const { fetchCases } = require("../services/casesService");

// GET /cases — JSON endpoint for testing or future frontend integration
async function getCasesJSON(req, res, next) {
  try {
    const page      = Math.max(1, parseInt(req.query.page) || 1);
    const nombre    = (req.query.nombre    || "").trim();
    const sexo      = (req.query.sexo      || "").trim(); // "1" = male, "2" = female
    const municipio = (req.query.municipio || "").trim(); // numeric ID from REPD catalog
    const ordenar   = req.query.ordenar === "asc" ? "fecha_desaparicion" : "-fecha_desaparicion";
    // const estatus = (req.query.estatus || "").trim(); // TODO: not supported by REPD API yet

    const result = await fetchCases({ page, nombre, sexo, municipio, ordenar });

    res.json({
      success:    true,
      total:      result.total,
      totalPages: result.totalPages,
      page,
      cases:      result.cases,
    });
  } catch (err) {
    next(err);
  }
}

// GET / — renders the main HTML page with filters applied
// On API failure, renders an empty state with an error banner instead of crashing
async function getCasesPage(req, res, next) {
  const nombre    = (req.query.nombre    || "").trim();
  const sexo      = (req.query.sexo      || "").trim(); // "1" = male, "2" = female
  const municipio = (req.query.municipio || "").trim(); // numeric ID from REPD catalog
  const edad      = (req.query.edad      || "").trim(); // exact age at disappearance
  const fecha     = (req.query.fecha     || "").trim(); // exact date YYYY-MM-DD
  const ordenar   = req.query.ordenar === "asc" ? "fecha_desaparicion" : "-fecha_desaparicion";
  // const estatus = (req.query.estatus || "").trim(); // TODO: not supported by REPD API yet

  try {
    const page   = Math.max(1, parseInt(req.query.page) || 1);
    const result = await fetchCases({ page, nombre, sexo, municipio, edad, fecha, ordenar });

    res.render("index", {
      cases:      result.cases,
      total:      result.total,
      totalPages: result.totalPages,
      page,
      nombre, sexo, municipio, edad, fecha,
      ordenar:  req.query.ordenar || "desc",
      // estatus, // TODO: not supported by REPD API yet
      apiError: false,
      errorMsg: "",
    });
  } catch (err) {
    res.render("index", {
      cases: [], total: 0, totalPages: 1, page: 1,
      nombre, sexo, municipio, edad, fecha,
      ordenar:  "desc",
      // estatus, // TODO: not supported by REPD API yet
      apiError: true,
      errorMsg: err.message,
    });
  }
}

module.exports = { getCasesJSON, getCasesPage };