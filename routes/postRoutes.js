const express = require("express");
const postController = require("../controllers/postController");
const { validateCreatePost, validateUpdatePost } = require("../middleware/validatePost");

const router = express.Router();

// GET /posts - Retrieve all blog posts (supports search, category, sort, pagination)
router.get("/", postController.getAllPosts);

// GET /posts/:id - Retrieve a single blog post by ID
router.get("/:id", postController.getPostById);

// POST /posts - Create a new blog post
router.post("/", validateCreatePost, postController.createPost);

// PUT /posts/:id - Update an existing blog post by ID
router.put("/:id", validateUpdatePost, postController.updatePost);

// DELETE /posts/:id - Delete a blog post by ID
router.delete("/:id", postController.deletePost);

module.exports = router;
