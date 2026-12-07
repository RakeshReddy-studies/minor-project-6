# Blog REST API with CRUD Operations & Web Interface

**Web Development – Week 06 Minor Project**

## Project Overview

This project is a full-stack **Blog Website & RESTful API** built with **Node.js** and **Express.js**. It implements complete CRUD (Create, Read, Update, Delete) operations for managing blog posts, adheres to RESTful HTTP conventions and status codes, persists data in JSON file storage (`data/posts.json`), and serves an interactive web frontend (`public/`) along with an integrated browser-based **API Explorer** and OpenAPI 3.0 specification (`/api-docs.json`).

### Key Concepts Demonstrated
- REST API Design & Express Routing (`routes/postRoutes.js`)
- Modular Architecture (Routes, Controllers, Middleware, Models, Data)
- CRUD Operations (`POST`, `GET`, `PUT`, `DELETE`)
- Input Validation & Meaningful Error Messages (`middleware/validatePost.js`)
- Centralized Error Handling & Request Logging (`middleware/errorHandler.js`, `middleware/logger.js`)
- JSON File Storage Persistence (`models/postModel.js`, `data/posts.json`)
- Search, Category Filtering, Sorting, and Pagination (`GET /posts`)
- Interactive Editorial Blog Website & Live API Playground (`public/`)

---

## Project Structure

```text
minor-project-6/
├── controllers/
│   └── postController.js      # Request handlers for all CRUD + filter/pagination logic
├── data/
│   └── posts.json             # Persistent JSON data store (pre-seeded with sample posts)
├── middleware/
│   ├── errorHandler.js        # 404 handler and centralized error-handling middleware
│   ├── logger.js              # HTTP request/response logger
│   └── validatePost.js        # Payload validation for POST and PUT requests
├── models/
│   └── postModel.js           # JSON file read/write model with serialized write queue
├── public/
│   ├── index.html             # Blog website & built-in API Explorer UI
│   ├── styles.css             # Responsive editorial styling
│   └── app.js                 # Frontend CRUD client & API playground logic
├── routes/
│   └── postRoutes.js          # Express router mapping /posts endpoints
├── app.js                     # Express app setup, middleware, static files, /api-docs.json
├── server.js                  # HTTP server entry point
├── package.json               # Project metadata, scripts, and dependencies
├── postman_collection.json    # Importable collection for Postman / Thunder Client / Insomnia
└── README.md                  # Documentation
```

---

## Technologies Used

- **Runtime:** Node.js (`>= 18.0.0`)
- **Framework:** Express.js (`^4.21.2`)
- **Storage:** Local JSON file storage (`fs/promises`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API)
- **API Spec:** OpenAPI 3.0 (`/api-docs.json`)

---

## API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/posts` | Create a new blog post | `201 Created` | `400 Bad Request` |
| `GET` | `/posts` | Retrieve all blog posts (supports `search`, `category`, `sort`, `page`, `limit`) | `200 OK` | `500 Internal Server Error` |
| `GET` | `/posts/:id` | Retrieve a single blog post by ID | `200 OK` | `404 Not Found` |
| `PUT` | `/posts/:id` | Update title, content, category, or author of a post | `200 OK` | `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/posts/:id` | Delete a blog post by ID | `200 OK` | `404 Not Found` |
| `GET` | `/health` | Check server health & uptime | `200 OK` | — |
| `GET` | `/api-docs.json` | Retrieve OpenAPI 3.0 JSON specification | `200 OK` | — |

### Post Object Schema

```json
{
  "id": "1",
  "title": "Designing Clean RESTful APIs with Express.js",
  "content": "Full blog post body...",
  "author": "Aarav Sharma",
  "category": "Backend",
  "createdAt": "2026-12-01T09:30:00.000Z",
  "updatedAt": "2026-12-01T09:30:00.000Z"
}
```

### Query Parameters for `GET /posts`

- `search` — Case-insensitive search across `title`, `content`, `author`, and `category`
- `category` — Filter by category name (e.g., `?category=Backend`)
- `sort` — `newest` (default) or `oldest`
- `page` & `limit` — Optional pagination (e.g., `?page=1&limit=6`)

---

## Installation Steps

1. **Ensure Node.js is installed** (v18 or higher):
   ```bash
   node -v
   npm -v
   ```
   If Node.js is not installed on Windows, install it from [nodejs.org](https://nodejs.org/) or via winget:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   Or run in watch mode during development:
   ```bash
   npm run dev
   ```

4. **Open the website in your browser:**
   Visit [http://localhost:3000](http://localhost:3000) to use the Blog Website and built-in **API Explorer**.

---

## Testing Instructions

You can test the API using the built-in **API Explorer** tab on the website, or with **Postman**, **Thunder Client**, **Insomnia**, or **curl**.

### Option 1: Import Collection (Postman / Thunder Client / Insomnia)
Import the included [`postman_collection.json`](./postman_collection.json) file into Postman, Thunder Client, or Insomnia to run all 5 CRUD requests and negative validation tests.

### Option 2: Test with `curl`

1. **Create a Blog Post (`POST /posts`):**
   ```bash
   curl -X POST http://localhost:3000/posts \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Getting Started with Express Routing",
       "content": "Express Router allows modular route handlers cleanly separated from app.js.",
       "author": "Ananya Iyer",
       "category": "Express.js"
     }'
   ```

2. **Get All Blog Posts (`GET /posts`):**
   ```bash
   curl http://localhost:3000/posts
   ```

3. **Get Single Blog Post (`GET /posts/:id`):**
   ```bash
   curl http://localhost:3000/posts/1
   ```

4. **Update a Blog Post (`PUT /posts/:id`):**
   ```bash
   curl -X PUT http://localhost:3000/posts/1 \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Designing Clean RESTful APIs (Updated)",
       "category": "Architecture"
     }'
   ```

5. **Delete a Blog Post (`DELETE /posts/:id`):**
   ```bash
   curl -X DELETE http://localhost:3000/posts/1
   ```

6. **Verify Error Handling (`400` and `404`):**
   - Send `POST /posts` with `{}` -> Expect `400 Bad Request` with validation details.
   - Send `GET /posts/9999` -> Expect `404 Not Found`.
