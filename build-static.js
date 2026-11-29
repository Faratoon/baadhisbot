// Writes docs/ (static build for GitHub Pages): index.html + books.json
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "docs");
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(__dirname, "public", "index.html"), path.join(out, "index.html"));
fs.copyFileSync(path.join(__dirname, "books-data.json"), path.join(out, "books.json"));
fs.writeFileSync(path.join(out, ".nojekyll"), "");
const count = JSON.parse(fs.readFileSync(path.join(out, "books.json"), "utf8")).length;
console.log("docs/ ready — " + count + " buug");
