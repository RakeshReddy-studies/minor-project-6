const postModel = require("../models/postModel");

/**
 * GET /posts
 * Retrieves all blog posts with optional search, category filtering, sorting, and pagination.
 */
async function getAllPosts(req, res, next) {
  try {
    const allPosts = await postModel.getAllPosts();
    const { search, category, sort = "newest", page, limit } = req.query;

    // Collect distinct categories for UI filter chips
    const categories = [...new Set(allPosts.map((post) => post.category))].sort((a, b) =>
      a.localeCompare(b)
    );

    let filtered = [...allPosts];

    if (category && category.toLowerCase() !== "all") {
      const normalizedCategory = category.trim().toLowerCase();
      filtered = filtered.filter(
        (post) => post.category.trim().toLowerCase() === normalizedCategory
      );
    }

    if (search && search.trim() !== "") {
      const term = search.trim().toLowerCase();
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(term) ||
          post.content.toLowerCase().includes(term) ||
          post.author.toLowerCase().includes(term) ||
          post.category.toLowerCase().includes(term)
      );
    }

    // Sort by createdAt timestamp
    filtered.sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sort === "oldest" ? timeA - timeB : timeB - timeA;
    });

    const total = filtered.length;

    // Apply pagination only when page or limit query params are provided
    let paginatedData = filtered;
    let currentPage = 1;
    let pageLimit = total || 1;
    let totalPages = 1;

    if (page !== undefined || limit !== undefined) {
      currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
      pageLimit = Math.max(1, Math.min(50, Number.parseInt(limit, 10) || 6));
      totalPages = Math.max(1, Math.ceil(total / pageLimit));
      if (currentPage > totalPages) {
        currentPage = totalPages;
      }
      const startIndex = (currentPage - 1) * pageLimit;
      paginatedData = filtered.slice(startIndex, startIndex + pageLimit);
    }

    res.status(200).json({
      success: true,
      count: paginatedData.length,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages,
      categories,
      data: paginatedData
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /posts/:id
 * Retrieves a single blog post by ID.
 */
async function getPostById(req, res, next) {
  try {
    const post = await postModel.getPostById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /posts
 * Creates a new blog post using validated payload.
 */
async function createPost(req, res, next) {
  try {
    const newPost = await postModel.createPost(req.validatedBody);

    res.status(201).json({
      success: true,
      message: "Blog post created successfully.",
      data: newPost
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /posts/:id
 * Updates an existing blog post by ID.
 */
async function updatePost(req, res, next) {
  try {
    const updatedPost = await postModel.updatePost(req.params.id, req.validatedBody);

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog post updated successfully.",
      data: updatedPost
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /posts/:id
 * Deletes a blog post by ID.
 */
async function deletePost(req, res, next) {
  try {
    const deletedPost = await postModel.deletePost(req.params.id);

    if (!deletedPost) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog post deleted successfully.",
      data: deletedPost
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};
