const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password.trim()
    ) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "Username already exists"
        });
    }

    users.push({ username, password });

    return res.status(201).json({
        message: "User successfully registered"
    });
});

// Task 1: Get all books
public_users.get('/', function (req, res) {
    return res.status(200)
        .type('application/json')
        .send(JSON.stringify(books, null, 2));
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    return res.status(200).json(books[isbn]);
});

// Task 3: Get books based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();

    const results = Object.values(books).filter(book =>
        book.author.toLowerCase() === author
    );

    return res.status(200).json(results);
});

// Task 4: Get books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();

    const results = Object.values(books).filter(book =>
        book.title.toLowerCase() === title
    );

    return res.status(200).json(results);
});

// Task 5: Get book reviews
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    const reviews = books[isbn].reviews;

    if (Object.keys(reviews).length === 0) {
        return res.status(200).json({
            message: "No reviews found for this book."
        });
    }

    return res.status(200).json(reviews);
});

// Tasks 10-13: Asynchronous operations using Axios

const BASE_URL = "http://localhost:5000";

// Task 10: Get all books using async/await
const getAllBooks = async () => {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
};

// Task 11: Search by ISBN using Promises
const getBooksByISBN = (isbn) => {
    return axios
        .get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
        .then(response => response.data);
};

// Task 12: Search by author using async/await
const getBooksByAuthor = async (author) => {
    const response = await axios.get(
        `${BASE_URL}/author/${encodeURIComponent(author)}`
    );

    return response.data;
};

// Task 13: Search by title using async/await
const getBooksByTitle = async (title) => {
    const response = await axios.get(
        `${BASE_URL}/title/${encodeURIComponent(title)}`
    );

    return response.data;
};

// Export routes and asynchronous functions
module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBooksByISBN = getBooksByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
