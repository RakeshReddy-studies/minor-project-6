const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\nBlog Website & REST API running at http://localhost:${PORT}`);
  console.log(`REST Endpoints:`);
  console.log(`  GET    http://localhost:${PORT}/posts`);
  console.log(`  GET    http://localhost:${PORT}/posts/:id`);
  console.log(`  POST   http://localhost:${PORT}/posts`);
  console.log(`  PUT    http://localhost:${PORT}/posts/:id`);
  console.log(`  DELETE http://localhost:${PORT}/posts/:id`);
  console.log(`  GET    http://localhost:${PORT}/api-docs.json\n`);
});
