const fs = require("fs/promises");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "posts.json");

// Serialize file writes to prevent race conditions on concurrent requests
let writeQueue = Promise.resolve();

/**
 * Ensures the JSON data store exists and reads all blog posts.
 * @returns {Promise<Array<Object>>}
 */
async function readPosts() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      await fs.writeFile(DATA_FILE, "[]\n", "utf8");
      return [];
    }
    throw err;
  }
}

/**
 * Persists the posts array to the JSON file atomically via a write queue.
 * @param {Array<Object>} posts
 * @returns {Promise<void>}
 */
function writePosts(posts) {
  const payload = JSON.stringify(posts, null, 2) + "\n";
  writeQueue = writeQueue.then(() => fs.writeFile(DATA_FILE, payload, "utf8"));
  return writeQueue;
}

/**
 * Computes the next sequential string ID based on existing posts.
 * @param {Array<Object>} posts
 * @returns {string}
 */
function generateNextId(posts) {
  const maxId = posts.reduce((max, post) => {
    const numericId = Number.parseInt(post.id, 10);
    return Number.isFinite(numericId) && numericId > max ? numericId : max;
  }, 0);
  return String(maxId + 1);
}

/**
 * Retrieves all blog posts.
 * @returns {Promise<Array<Object>>}
 */
async function getAllPosts() {
  return readPosts();
}

/**
 * Finds a single blog post by ID.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function getPostById(id) {
  const posts = await readPosts();
  return posts.find((post) => String(post.id) === String(id)) || null;
}

/**
 * Creates and persists a new blog post.
 * @param {{ title: string, content: string, author: string, category: string }} data
 * @returns {Promise<Object>}
 */
async function createPost({ title, content, author, category }) {
  const posts = await readPosts();
  const now = new Date().toISOString();

  const newPost = {
    id: generateNextId(posts),
    title,
    content,
    author,
    category,
    createdAt: now,
    updatedAt: now
  };

  posts.push(newPost);
  await writePosts(posts);
  return newPost;
}

/**
 * Updates an existing blog post by ID.
 * @param {string} id
 * @param {{ title?: string, content?: string, author?: string, category?: string }} updates
 * @returns {Promise<Object|null>}
 */
async function updatePost(id, updates) {
  const posts = await readPosts();
  const index = posts.findIndex((post) => String(post.id) === String(id));

  if (index === -1) {
    return null;
  }

  const existing = posts[index];
  const updatedPost = {
    ...existing,
    ...(updates.title !== undefined && { title: updates.title }),
    ...(updates.content !== undefined && { content: updates.content }),
    ...(updates.author !== undefined && { author: updates.author }),
    ...(updates.category !== undefined && { category: updates.category }),
    updatedAt: new Date().toISOString()
  };

  posts[index] = updatedPost;
  await writePosts(posts);
  return updatedPost;
}

/**
 * Deletes a blog post by ID.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function deletePost(id) {
  const posts = await readPosts();
  const index = posts.findIndex((post) => String(post.id) === String(id));

  if (index === -1) {
    return null;
  }

  const [deletedPost] = posts.splice(index, 1);
  await writePosts(posts);
  return deletedPost;
}

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};
