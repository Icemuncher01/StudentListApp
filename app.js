const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: false }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'RP738964$',
  database: 'c237_studentlistapp'
});

connection.connect(err => {
  if (err) {
    console.error('MySQL connection error:', err.message);
  } else {
    console.log('Connected to MySQL!');
  }
});

// Routes
app.get('/', (req, res) => {
  connection.query('SELECT * FROM student', (err, results) => {
    if (err) return res.send('Error retrieving students');
    res.render('index', { students: results });
  });
});

app.get('/student/:id', (req, res) => {
  connection.query('SELECT * FROM student WHERE studentId = ?', [req.params.id], (err, results) => {
    if (err) return res.send('Error retrieving student');
    res.render('student', { student: results[0] });
  });
});

app.get('/addStudent', (req, res) => {
  res.render('addStudent');
});

app.post('/addStudent', (req, res) => {
  const { name, dob, contact, image } = req.body;
  const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
  connection.query(sql, [name, dob, contact, image], err => {
    if (err) return res.send('Error adding student');
    res.redirect('/');
  });
});

// Start server
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
