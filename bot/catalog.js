const fs = require('fs');
const path = require('path');

const catalogPath = path.join(__dirname, 'catalog.json');
let catalog = null;

function load() {
  if (catalog) return catalog;
  const raw = fs.readFileSync(catalogPath, 'utf-8');
  catalog = JSON.parse(raw);
  return catalog;
}

function getCategories() {
  return load().categories;
}

function getProductsByCategory(categoryId) {
  return load().products.filter((p) => p.categoryId === categoryId);
}

function getProduct(productId) {
  return load().products.find((p) => p.id === productId) || null;
}

module.exports = { getCategories, getProductsByCategory, getProduct };
