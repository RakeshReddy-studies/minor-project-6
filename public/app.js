const state = {
  posts: [],
  categories: [],
  activeCategory: "all",
  search: "",
  sort: "newest",
  page: 1,
  limit: 6,
  totalPages: 1,
  total: 0,
  activePost: null,
  deleteTarget: null
};

// DOM references
const postsGrid = document.getElementById("postsGrid");
const categoryChips = document.getElementById("categoryChips");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const statTotalPosts = document.getElementById("statTotalPosts");
const statTotalCategories = document.getElementById("statTotalCategories");
const paginationBar = document.getElementById("paginationBar");
const paginationInfo = document.getElementById("paginationInfo");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const serverStatus = document.getElementById("serverStatus");
const serverStatusText = document.getElementById("serverStatusText");

// Modals
const readModal = document.getElementById("readModal");
const formModal = document.getElementById("formModal");
const deleteModal = document.getElementById("deleteModal");
const postForm = document.getElementById("postForm");
const formErrorBox = document.getElementById("formErrorBox");

// API Explorer
const apiMethod = document.getElementById("apiMethod");
const apiPath = document.getElementById("apiPath");
const apiBodyGroup = document.getElementById("apiBodyGroup");
const apiRequestBody = document.getElementById("apiRequestBody");
const apiResponseOutput = document.getElementById("apiResponseOutput");
const apiStatusBadge = document.getElementById("apiStatusBadge");
const apiLatency = document.getElementById("apiLatency");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

async function checkHealth() {
  try {
    const res = await fetch("/health");
    if (!res.ok) throw new Error("Unhealthy");
    serverStatus.classList.add("online");
    serverStatus.classList.remove("offline");
    serverStatusText.textContent = "API Online";
  } catch {
    serverStatus.classList.add("offline");
    serverStatus.classList.remove("online");
    serverStatusText.textContent = "API Offline";
  }
}

async function loadPosts() {
  const params = new URLSearchParams({
    page: String(state.page),
    limit: String(state.limit),
    sort: state.sort
  });

  if (state.activeCategory !== "all") {
    params.set("category", state.activeCategory);
  }
  if (state.search.trim() !== "") {
    params.set("search", state.search.trim());
  }

  try {
    const res = await fetch(`/posts?${params.toString()}`);
    const payload = await res.json();

    if (!res.ok || !payload.success) {
      throw new Error(payload.error || "Failed to fetch posts.");
    }

    state.posts = payload.data;
    state.categories = payload.categories || [];
    state.total = payload.total;
    state.page = payload.page;
    state.totalPages = payload.totalPages;

    statTotalPosts.textContent = String(payload.total);
    statTotalCategories.textContent = String(state.categories.length);

    renderCategories();
    renderPosts();
    renderPagination();
  } catch (err) {
    postsGrid.innerHTML = `
      <div class="empty-state">
        <h3>Could not load blog posts</h3>
        <p>${escapeHtml(err.message)}</p>
      </div>
    `;
  }
}

function renderCategories() {
  const allChips = ["all", ...state.categories];
  categoryChips.innerHTML = allChips
    .map((cat) => {
      const label = cat === "all" ? "All Topics" : cat;
      const activeClass = state.activeCategory.toLowerCase() === cat.toLowerCase() ? "active" : "";
      return `<button class="chip ${activeClass}" data-category="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
    })
    .join("");
}

function renderPosts() {
  if (state.posts.length === 0) {
    postsGrid.innerHTML = `
      <div class="empty-state">
        <h3>No matching blog posts</h3>
        <p>Try clearing your search filter or publish a new post.</p>
        <button class="btn btn-primary" onclick="openCreateModal()">+ Write Post</button>
      </div>
    `;
    return;
  }

  postsGrid.innerHTML = state.posts
    .map(
      (post) => `
      <article class="post-card">
        <div>
          <div class="post-card-top">
            <span class="badge">${escapeHtml(post.category)}</span>
            <span class="id-tag">ID #${escapeHtml(post.id)}</span>
          </div>
          <h3 class="post-title" data-action="read" data-id="${escapeHtml(post.id)}">${escapeHtml(post.title)}</h3>
          <p class="post-excerpt">${escapeHtml(post.content)}</p>
        </div>

        <div>
          <div class="post-meta">
            <span>By <strong>${escapeHtml(post.author)}</strong></span>
            <span>${formatDate(post.createdAt)}</span>
          </div>
          <div class="post-actions">
            <button class="btn btn-secondary btn-sm" data-action="read" data-id="${escapeHtml(post.id)}">Read</button>
            <button class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(post.id)}">Edit</button>
            <button class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(post.id)}">Delete</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function renderPagination() {
  if (state.totalPages <= 1) {
    paginationBar.classList.add("hidden");
    return;
  }

  paginationBar.classList.remove("hidden");
  paginationInfo.textContent = `Page ${state.page} of ${state.totalPages} (${state.total} posts)`;
  prevPageBtn.disabled = state.page <= 1;
  nextPageBtn.disabled = state.page >= state.totalPages;
}

async function openReadModal(id) {
  try {
    const res = await fetch(`/posts/${encodeURIComponent(id)}`);
    const payload = await res.json();

    if (!res.ok || !payload.success) {
      showToast(payload.error || "Post not found.", "error");
      return;
    }

    const post = payload.data;
    state.activePost = post;

    document.getElementById("readCategory").textContent = post.category;
    document.getElementById("readId").textContent = `ID #${post.id}`;
    document.getElementById("readTitle").textContent = post.title;
    document.getElementById("readMeta").textContent =
      `By ${post.author} • Published ${formatDate(post.createdAt)} • Updated ${formatDate(post.updatedAt || post.createdAt)}`;
    document.getElementById("readContent").textContent = post.content;

    readModal.classList.remove("hidden");
  } catch (err) {
    showToast(`Failed to load post: ${err.message}`, "error");
  }
}

function openCreateModal() {
  document.getElementById("editingPostId").value = "";
  document.getElementById("formModalTitle").textContent = "Write New Blog Post";
  document.getElementById("submitFormBtn").textContent = "Publish Post";
  postForm.reset();
  hideFormErrors();
  formModal.classList.remove("hidden");
  document.getElementById("postTitle").focus();
}

window.openCreateModal = openCreateModal;

function openEditModal(post) {
  document.getElementById("editingPostId").value = post.id;
  document.getElementById("formModalTitle").textContent = `Edit Post #${post.id}`;
  document.getElementById("submitFormBtn").textContent = "Save Changes";

  document.getElementById("postTitle").value = post.title;
  document.getElementById("postAuthor").value = post.author;
  document.getElementById("postCategory").value = post.category;
  document.getElementById("postContent").value = post.content;

  hideFormErrors();
  formModal.classList.remove("hidden");
}

function openDeleteModal(post) {
  state.deleteTarget = post;
  document.getElementById("deletePostTitle").textContent = `"${post.title}"`;
  document.getElementById("deletePostId").textContent = post.id;
  deleteModal.classList.remove("hidden");
}

function hideFormErrors() {
  formErrorBox.classList.add("hidden");
  formErrorBox.innerHTML = "";
}

function showFormErrors(title, details = []) {
  const listHtml = details.length
    ? `<ul>${details.map((msg) => `<li>${escapeHtml(msg)}</li>`).join("")}</ul>`
    : "";
  formErrorBox.innerHTML = `<strong>${escapeHtml(title)}</strong>${listHtml}`;
  formErrorBox.classList.remove("hidden");
}

// Event Listeners
document.querySelectorAll(".nav-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");

    const view = tab.dataset.view;
    document.getElementById("blogView").classList.toggle("active", view === "blog");
    document.getElementById("apiView").classList.toggle("active", view === "api");
  });
});

document.getElementById("openCreateBtn").addEventListener("click", openCreateModal);

let searchTimer = null;
searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = e.target.value;
    state.page = 1;
    loadPosts();
  }, 220);
});

sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  state.page = 1;
  loadPosts();
});

categoryChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  state.activeCategory = chip.dataset.category;
  state.page = 1;
  loadPosts();
});

prevPageBtn.addEventListener("click", () => {
  if (state.page > 1) {
    state.page -= 1;
    loadPosts();
  }
});

nextPageBtn.addEventListener("click", () => {
  if (state.page < state.totalPages) {
    state.page += 1;
    loadPosts();
  }
});

postsGrid.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  const { action, id } = target.dataset;
  const post = state.posts.find((p) => String(p.id) === String(id));

  if (action === "read") {
    openReadModal(id);
  } else if (action === "edit" && post) {
    openEditModal(post);
  } else if (action === "delete" && post) {
    openDeleteModal(post);
  }
});

// Read Modal actions
document.getElementById("closeReadModal").addEventListener("click", () => {
  readModal.classList.add("hidden");
});

document.getElementById("readEditBtn").addEventListener("click", () => {
  if (!state.activePost) return;
  readModal.classList.add("hidden");
  openEditModal(state.activePost);
});

document.getElementById("readDeleteBtn").addEventListener("click", () => {
  if (!state.activePost) return;
  readModal.classList.add("hidden");
  openDeleteModal(state.activePost);
});

// Create / Edit Form submission
document.getElementById("closeFormModal").addEventListener("click", () => formModal.classList.add("hidden"));
document.getElementById("cancelFormBtn").addEventListener("click", () => formModal.classList.add("hidden"));

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideFormErrors();

  const editingId = document.getElementById("editingPostId").value.trim();
  const payload = {
    title: document.getElementById("postTitle").value,
    author: document.getElementById("postAuthor").value,
    category: document.getElementById("postCategory").value,
    content: document.getElementById("postContent").value
  };

  const isEdit = editingId !== "";
  const url = isEdit ? `/posts/${encodeURIComponent(editingId)}` : "/posts";
  const method = isEdit ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      showFormErrors(data.error || "Request failed", data.details || []);
      return;
    }

    formModal.classList.add("hidden");
    showToast(`${res.status} ${isEdit ? "Updated" : "Created"} — ${data.message}`, "success");
    await loadPosts();
  } catch (err) {
    showFormErrors(`Network error: ${err.message}`);
  }
});

// Delete Modal actions
document.getElementById("closeDeleteModal").addEventListener("click", () => deleteModal.classList.add("hidden"));
document.getElementById("cancelDeleteBtn").addEventListener("click", () => deleteModal.classList.add("hidden"));

document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
  if (!state.deleteTarget) return;
  const id = state.deleteTarget.id;

  try {
    const res = await fetch(`/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok || !data.success) {
      showToast(data.error || "Failed to delete post.", "error");
      return;
    }

    deleteModal.classList.add("hidden");
    showToast(`${res.status} Deleted — Post #${id} removed`, "success");
    state.deleteTarget = null;
    await loadPosts();
  } catch (err) {
    showToast(`Delete failed: ${err.message}`, "error");
  }
});

// Close modals on backdrop click or Escape key
[readModal, formModal, deleteModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    readModal.classList.add("hidden");
    formModal.classList.add("hidden");
    deleteModal.classList.add("hidden");
  }
});

// API Explorer Logic
const SAMPLE_BODIES = {
  POST: JSON.stringify(
    {
      title: "Exploring RESTful Status Codes",
      content: "Using clear HTTP status codes like 201 Created, 400 Bad Request, and 404 Not Found makes REST APIs predictable and easy to debug.",
      author: "Unlox Student",
      category: "Backend"
    },
    null,
    2
  ),
  PUT: JSON.stringify(
    {
      title: "Updated: Designing Clean RESTful APIs with Express.js",
      category: "Express.js"
    },
    null,
    2
  )
};

function syncApiBodyVisibility() {
  const method = apiMethod.value;
  const needsBody = method === "POST" || method === "PUT";
  apiBodyGroup.classList.toggle("hidden", !needsBody);
  if (needsBody && !apiRequestBody.value.trim()) {
    apiRequestBody.value = SAMPLE_BODIES[method];
  }
}

document.querySelectorAll(".endpoint-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".endpoint-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    apiMethod.value = btn.dataset.method;
    apiPath.value = btn.dataset.path;
    if (SAMPLE_BODIES[apiMethod.value]) {
      apiRequestBody.value = SAMPLE_BODIES[apiMethod.value];
    }
    syncApiBodyVisibility();
  });
});

apiMethod.addEventListener("change", syncApiBodyVisibility);

document.getElementById("sendApiBtn").addEventListener("click", async () => {
  const method = apiMethod.value;
  const path = apiPath.value.trim() || "/posts";
  const options = { method, headers: {} };

  if (method === "POST" || method === "PUT") {
    options.headers["Content-Type"] = "application/json";
    options.body = apiRequestBody.value;
  }

  const start = performance.now();
  try {
    const res = await fetch(path, options);
    const elapsed = Math.round(performance.now() - start);
    const text = await res.text();

    let formatted = text;
    try {
      formatted = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Keep plain text if non-JSON
    }

    apiStatusBadge.textContent = `${res.status} ${res.statusText}`;
    apiStatusBadge.classList.toggle("error", !res.ok);
    apiStatusBadge.classList.remove("hidden");
    apiLatency.textContent = `${elapsed} ms`;
    apiResponseOutput.textContent = formatted;

    // Refresh blog feed if a mutating request succeeded
    if (res.ok && method !== "GET") {
      loadPosts();
    }
  } catch (err) {
    apiStatusBadge.textContent = "Network Error";
    apiStatusBadge.classList.add("error");
    apiStatusBadge.classList.remove("hidden");
    apiLatency.textContent = "";
    apiResponseOutput.textContent = err.message;
  }
});

// Initial Boot
checkHealth();
loadPosts();
syncApiBodyVisibility();
