const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE = 'http://localhost:5000';

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Username and password required" });
  if (isValid(username)) return res.status(409).json({ message: "User already exists" });
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

public_users.get('/books-data', (req, res) => res.status(200).json(books));

public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${BASE}/books-data`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

public_users.get('/isbn/:isbn', async (req, res) => {
  try {
    const response = await axios.get(`${BASE}/books-data`);
    const book = response.data[req.params.isbn];
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json(book);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching book" });
  }
});

public_users.get('/author/:author', async (req, res) => {
  try {
    const response = await axios.get(`${BASE}/books-data`);
    const result = Object.entries(response.data)
      .filter(([id, b]) => b.author.toLowerCase() === req.params.author.toLowerCase())
      .map(([id, b]) => ({ isbn: id, ...b }));
    if (!result.length) return res.status(404).json({ message: "No books by this author" });
    return res.status(200).json({ booksbyauthor: result });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

public_users.get('/title/:title', async (req, res) => {
  try {
    const response = await axios.get(`${BASE}/books-data`);
    const result = Object.entries(response.data)
      .filter(([id, b]) => b.title.toLowerCase() === req.params.title.toLowerCase())
      .map(([id, b]) => ({ isbn: id, ...b }));
    if (!result.length) return res.status(404).json({ message: "No books with this title" });
    return res.status(200).json({ booksbytitle: result });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
