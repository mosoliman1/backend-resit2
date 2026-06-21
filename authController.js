const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../db');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
};

const signUp = (req, res) => {
  const { name, email, password } = req.body;
  const role = 'user';

  if (!name || !email || !password) {
    return res.status(400).send('Please provide name, email, and password.');
  }

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error hashing password.');
    }

    const query = `INSERT INTO USER (NAME, EMAIL, PASSWORD) VALUES (?, ?, ?)`;

    db.run(query, [name, email, hashedPassword], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).send('Email already exists.');
        }
        console.error(err);
        return res.status(500).send('Database error.');
      }

      const token = signToken(this.lastID, role);
      return res.status(201).json({
        status: 'success',
        message: 'Registration successful',
        token,
      });
    });
  });
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send('Please provide email and password.');
  }

  db.get(`SELECT * FROM USER WHERE EMAIL = ?`, [email], (err, userRow) => {
    if (err) return res.status(500).send('Database error');

    if (userRow) {
      bcrypt.compare(password, userRow.PASSWORD, (err, isMatch) => {
        if (err) return res.status(500).send('Error verifying password.');
        if (!isMatch) return res.status(401).send('Invalid credentials');

        const token = signToken(userRow.ID, 'user');
        return res.status(200).json({
          message: 'Login successful',
          user: { id: userRow.ID, email: userRow.EMAIL, role: 'user' },
          token,
        });
      });
    } else {
      db.get(`SELECT * FROM ADMIN WHERE EMAIL = ?`, [email], (err, adminRow) => {
        if (err) return res.status(500).send('Database error');
        if (!adminRow) return res.status(401).send('Invalid credentials');

        bcrypt.compare(password, adminRow.PASSWORD, (err, isMatch) => {
          if (err) return res.status(500).send('Error verifying password.');
          if (!isMatch) return res.status(401).send('Invalid credentials');

          const token = signToken(adminRow.ID, 'admin');
          return res.status(200).json({
            message: 'Admin login successful',
            user: { id: adminRow.ID, email: adminRow.EMAIL, role: 'admin' },
            token,
          });
        });
      });
    }
  });
};

const verifyToken = (req, res, next) => { // we will change from header to cookie.
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(403).send('Access denied: Token missing or malformed');
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).send('Invalid or expired token');
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  });
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).send('Access denied: Admins only');
    }
    next();
  });
};

module.exports = { signUp, login, verifyToken, verifyAdmin };