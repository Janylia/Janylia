'use strict';
const products = [{id:'bread',name:'Signature Loaf and breads'}, {id:'pastries',name:'Pastries'}, {id:'cakes',name:'Celebration cakes'}];
function readSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled. */ }
}
let favorites = readSaved('northstar-favorites', []);
if (!Array.isArray(favorites)) favorites = [];
favorites = favorites.filter(id => products.some(p => p.id === id));
function renderFavorites() {
  const list = document.querySelector('#favorite-list');
  if (!list) return;
  list.replaceChildren();
  products.filter(p => favorites.includes(p.id)).forEach(p => {
    const li = document.createElement('li'); li.textContent = p.name; list.append(li);
  });
  document.querySelector('#favorite-status').textContent = favorites.length ? `${favorites.length} saved favorite(s).` : 'No favorites yet. Save a product to plan your next visit.';
  document.querySelectorAll('[data-favorite]').forEach(button => {
    const selected = favorites.includes(button.dataset.favorite);
    button.textContent = selected ? 'Remove favorite' : 'Save favorite';
    button.setAttribute('aria-pressed', String(selected));
  });
}
function toggleFavorite(id) {
  favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
  save('northstar-favorites', favorites); renderFavorites();
}
document.querySelectorAll('[data-favorite]').forEach(button => button.addEventListener('click', () => toggleFavorite(button.dataset.favorite)));
renderFavorites();
const form = document.querySelector('form');
if (form) {
  const request = document.querySelector('#request');
  const remembered = readSaved('northstar-request', '');
  if (['preorder','question'].includes(remembered)) request.value = remembered;
  request.addEventListener('change', () => save('northstar-request', request.value));
  const rules = [
    {id:'name', check:v=>v.trim().length>0, message:'Please enter your name.'},
    {id:'email', check:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), message:'Please enter a valid email address.'},
    {id:'request', check:v=>['preorder','question'].includes(v), message:'Please choose a request type.'},
    {id:'details', check:v=>v.trim().length>=5, message:'Please enter at least 5 characters.'}
  ];
  function validateField(rule) {
    const field = document.getElementById(rule.id);
    const valid = rule.check(field.value);
    document.getElementById(rule.id+'-error').textContent = valid ? '' : rule.message;
    field.setAttribute('aria-invalid', String(!valid)); return valid;
  }
  rules.forEach(rule => document.getElementById(rule.id).addEventListener('input', () => {
    if (document.getElementById(rule.id).hasAttribute('aria-invalid')) validateField(rule);
    document.querySelector('#form-status').textContent = '';
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = rules.filter(rule => !validateField(rule));
    document.querySelector('#form-status').textContent = invalid.length ? 'Please correct the highlighted fields.' : 'Your request is valid. This demonstration does not send orders.';
    if (invalid.length) document.getElementById(invalid[0].id).focus();
  });
}
