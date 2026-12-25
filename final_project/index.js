const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const crypto = require('crypto');

const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.locals.jwtSecret =
    process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

app.use(express.json());

app.use("/customer", session({
    secret: process.env.SESSION_SECRET ||
        crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// JWT authentication middleware
app.use("/customer/auth/*", function auth(req, res, next) {
    const token = req.session.authorization?.accessToken;

    if (!token) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            req.app.locals.jwtSecret
        );

        req.username = decoded.username;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token"
        });
    }
});

const PORT = 5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT, () => console.log("Server is running"));
