# ALERTNET — Jalisco Missing Persons Viewer

A web application that fetches and displays missing persons reports from Jalisco, Mexico using the [REPD (Registro Estatal de Personas Desaparecidas)](https://repd.jalisco.gob.mx/api/v1/version_publica/) public API.

Built as a portfolio project to demonstrate real-world API integration, server-side rendering, and clean backend architecture with Node.js.

---

## Features

- Live data from the official Jalisco government API
- Search by full name
- Filter by sex, municipality, age, and disappearance date
- Sort by most recent or oldest first
- Paginated results with filter persistence across pages
- Collapsible card sections (physical description, clothing, identifying marks)
- Responsive dark UI — desktop, tablet, and mobile
- Rate limiting to protect the external API
- Error handling — shows an error banner instead of crashing

---

## Tech Stack

- **Backend:** Node.js, Express
- **Templating:** EJS
- **Styling:** Vanilla CSS with CSS variables
- **Data source:** [REPD Jalisco public API](https://repd.jalisco.gob.mx/api/v1/version_publica/repd-version-publica-cedulas-busqueda/)
- **Security:** express-rate-limit, dotenv

---

## Project Structure
alertnet/
├── server.js                 # Entry point
├── routes/
│   └── cases.js              # Route definitions
├── controllers/
│   └── casesController.js    # Request handling
├── services/
│   └── casesService.js       # API calls and data normalization
├── views/
│   ├── index.ejs             # Main page
│   └── error.ejs             # Error page
└── public/
└── css/
└── style.css         # All styles

---

## Getting Started

### Prerequisites
- Node.js v18 or higher
- npm

### Installation

```bash
git clone https://github.com/jenniferheal/alertnet.git
cd alertnet
npm install
```

### Environment variables

Create a `.env` file in the root of the project:
PORT=3000
REPD_API=https://repd.jalisco.gob.mx/api/v1/version_publica/repd-version-publica-cedulas-busqueda/

### Run locally

```bash
npm run dev     # development (nodemon)
npm start       # production
```

Open [http://localhost:3000](http://localhost:3000)

---

## API

The app exposes two endpoints:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Main HTML page with filters and case grid |
| GET | `/cases` | JSON response — useful for testing or integrations |

### Supported query parameters

| Param | Type | Description |
|-------|------|-------------|
| `nombre` | string | Search by full name |
| `sexo` | `1` / `2` | `1` = male, `2` = female |
| `municipio` | number | Municipality ID from the REPD catalog |
| `edad` | number | Exact age at time of disappearance |
| `fecha` | YYYY-MM-DD | Exact disappearance date |
| `ordenar` | `desc` / `asc` | Sort order (default: `desc`) |
| `page` | number | Page number (default: `1`) |

---

## Known Limitations

- The API returns 10 records per page and does not support a `page_size` parameter
- Status filter (`estatus_persona_desaparecida`) is not supported by the REPD API and is currently disabled
- Photos are hosted on the REPD servers — some may be unavailable

---

## Data Source

All data is sourced from the official Jalisco government registry:
- [REPD Jalisco — Public Registry](https://version-publica-repd.jalisco.gob.mx) — public-facing portal where citizens can browse all records
- [REPD Jalisco — API](https://repd.jalisco.gob.mx/api/v1/version_publica/repd-version-publica-cedulas-busqueda/) — the REST API this app consumes directly
- [Estamos Buscando](https://estamosbuscando.jalisco.gob.mx) — official Jalisco government portal with resources, statistics, and guidance on missing persons cases


---

## License

MIT