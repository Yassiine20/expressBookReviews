const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");

const regd_users = express.Router();

let users = [];

// Check whether the username already exists
const isValid = (username) => {
    return users.some(user => user.username === username);
};

// Validate username and password
const authenticatedUser = (username, password) => {
    return users.some(user =>
        user.username === username &&
        user.password === password
    );
};

// Task 7: Login as a registered user
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    const accessToken = jwt.sign(
        { username },
        req.app.locals.jwtSecret,
        { expiresIn: '1h' }
    );

    req.session.regenerate((error) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to create session"
            });
        }

        req.session.authorization = {
            accessToken,
            username
        };

        req.session.save((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Unable to save session"
                });
            }

            return res.status(200).json({
                message: "User successfully logged in"
            });
        });
    });
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.username;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (typeof review !== 'string' || !review.trim()) {
        return res.status(400).json({
            message: "Review is required"
        });
    }

    Object.defineProperty(books[isbn].reviews, username, {
        value: review,
        writable: true,
        enumerable: true,
        configurable: true
    });

    return res.status(200).json({
        message: "Review successfully added or modified",
        reviews: books[isbn].reviews
    });
});

// Task 9: Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.username;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (!Object.hasOwn(books[isbn].reviews, username)) {
        return res.status(404).json({
            message: "No review found for this user"
        });
    }

    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: "Review successfully deleted",
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
