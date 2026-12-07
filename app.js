const path = require("path");
const express = require("express");

const postRoutes = require("./routes/postRoutes");
const requestLogger = require("./middleware/logger");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Enable CORS for API testing clients and frontend requests
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Parse incoming JSON and URL-encoded request bodies
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Log all incoming HTTP requests
app.use(requestLogger);

// Serve the Blog Website frontend from /public
app.use(express.static(path.join(__dirname, "public")));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// OpenAPI 3.0 specification for Swagger / API docs consumers
app.get("/api-docs.json", (req, res) => {
  res.status(200).json({
    openapi: "3.0.3",
    info: {
      title: "Unlox Blog REST API",
      version: "1.0.0",
      description: "Week 06 Minor Project: Blog REST API with CRUD Operations using Node.js and Express.js"
    },
    servers: [{ url: "/" }],
    paths: {
      "/posts": {
        get: {
          summary: "Retrieve all blog posts",
          parameters: [
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "oldest"] } },
            { name: "page", in: "query", schema: { type: "integer" } },
            { name: "limit", in: "query", schema: { type: "integer" } }
          ],
          responses: { "200": { description: "JSON list of blog posts" } }
        },
        post: {
          summary: "Create a new blog post",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title", "content", "author", "category"],
                  properties: {
                    title: { type: "string" },
                    content: { type: "string" },
                    author: { type: "string" },
                    category: { type: "string" }
                  }
                }
              }
            }
          },
          responses: {
            "201": { description: "Post created" },
            "400": { description: "Validation failed" }
          }
        }
      },
      "/posts/{id}": {
        get: {
          summary: "Retrieve a specific blog post by ID",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "Single blog post" },
            "404": { description: "Post not found" }
          }
        },
        put: {
          summary: "Update an existing blog post",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "Post updated" },
            "400": { description: "Validation failed" },
            "404": { description: "Post not found" }
          }
        },
        delete: {
          summary: "Delete a blog post",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "Post deleted" },
            "404": { description: "Post not found" }
          }
        }
      }
    }
  });
});

// Mount Blog REST API routes
app.use("/posts", postRoutes);

// Catch-all 404 and centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
