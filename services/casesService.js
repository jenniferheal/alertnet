// services/casesService.js
// Handles all communication with the REPD Jalisco API.
// Fetches raw data, normalizes it into a consistent shape, and returns it to the controller.

const fetch = require("node-fetch");

const REPD_API = process.env.REPD_API;

// Maps a raw API result object to the shape used by the app.
// Returns null if the record is empty so it can be filtered out.
function normalizeCase(raw) {
  if (!raw) return null;

  // Join clothing items into readable strings, skipping null/placeholder values
  const vestimenta = Array.isArray(raw.descripcion_vestimenta)
    ? raw.descripcion_vestimenta
        .map((v) => {
          const partes = [v.prenda, v.color, v.tipo, v.material, v.descripcion]
            .filter((x) => x && x !== "None" && x !== "null" && x !== null);
          return partes.join(" — ");
        })
        .filter(Boolean)
    : [];

  // Keep only marks/tattoos that have a real description
  const senas = Array.isArray(raw.descripcion_sena_particular)
    ? raw.descripcion_sena_particular.filter(
        (s) => s.descripcion && s.descripcion !== "None"
      )
    : [];

  return {
    id:                raw.id_cedula_busqueda                       || "",
    nombre:            raw.nombre_completo                          || "DESCONOCIDO",
    edad:              raw.edad_momento_desaparicion !== undefined
                         ? raw.edad_momento_desaparicion : null,    // 0 is a valid age
    sexo:              raw.sexo                                     || "NO ESPECIFICADO",
    genero:            raw.genero                                   || "NO ESPECIFICADO",
    complexion:        raw.complexion                               || null,
    estatura:          raw.estatura                                 || null,
    tez:               raw.tez                                      || null,
    cabello:           raw.cabello                                  || null,
    ojosColor:         raw.ojos_color                               || null,
    municipio:         raw.municipio                                || "NO ESPECIFICADO",
    estado:            raw.estado                                   || "JALISCO",
    colonia:           raw.colonia                                  || null,
    fechaDesaparicion: raw.fecha_desaparicion                       || null,
    estatus:           raw.estatus_persona_desaparecida             || "NO ESPECIFICADO",
    condicion:         raw.condicion_localizacion                   || "NO APLICA",
    foto:              raw.ruta_foto                                || null,
    nacionalidad:      raw.nacionalidad                             || null,
    autorizacion:      raw.autorizacion_informacion_publica         || "NO",
    senas,
    vestimenta,
  };
}

// Fetches a paginated, filtered list of cases from the REPD API.
// All filters map directly to supported API query params except estatus
// (see TODO below).
async function fetchCases({
  page      = 1,
  nombre    = "",
  sexo      = "",   // "1" = male, "2" = female
  municipio = "",   // numeric ID from the REPD municipality catalog
  edad      = "",   // exact age at time of disappearance
  fecha     = "",   // exact disappearance date (YYYY-MM-DD)
  ordenar   = "-fecha_desaparicion", // default: most recent first
} = {}) {
  const params = new URLSearchParams({ page: String(page), ordering: ordenar, limit: "10" });

  if (nombre)    params.set("nombre",                     nombre);
  if (sexo)      params.set("sexo",                      sexo);
  if (municipio) params.set("municipio",                 municipio);
  if (edad)      params.set("edad_momento_desaparicion", edad);
  if (fecha)     params.set("fecha_desaparicion",        fecha);
  // TODO: estatus filter not supported by the REPD API
  // if (estatus) params.set("estatus_persona_desaparecida", estatus);

  const url = `${REPD_API}?${params.toString()}`;

  const response = await fetch(url, {
    method: "GET",
    headers: { "Accept": "application/json" },
  });

  if (!response.ok) {
    throw new Error(`REPD API responded with status ${response.status}`);
  }

  const data  = await response.json();
  const cases = (data.results || []).map(normalizeCase).filter(Boolean);

  return {
    cases,
    total:      data.count       || 0,
    totalPages: data.total_pages || 1,
  };
}

module.exports = { fetchCases };