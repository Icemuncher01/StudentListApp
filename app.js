const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const multer = require('multer');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public'))); // serve images
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images'),
  filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'RP738964$',
  database: 'c237_studentlistapp'
});
connection.connect(err => {
  if (err) console.error('MySQL connection error:', err.message);
  else console.log('Connected to MySQL!');
});

// ROUTES

// Home - list all students
app.get('/', (req, res) => {
  connection.query('SELECT * FROM student', (err, results) => {
    if (err) return res.send('Error retrieving students');
    res.render('index', { students: results });
  });
});

// View one student
app.get('/student/:id', (req, res) => {
  connection.query('SELECT * FROM student WHERE studentId = ?', [req.params.id], (err, results) => {
    if (err) return res.send('Error retrieving student');
    if (results.length > 0) res.render('student', { student: results[0] });
    else res.send('Student not found');
  });
});

// Add student form
app.get('/addStudent', (req, res) => res.render('addStudent'));

// Add student action
app.post('/addStudent', upload.single('image'), (req, res) => {
  const { name, dob, contact } = req.body;
  const image = req.file ? req.file.filename : null;
  const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
  connection.query(sql, [name, dob, contact, image], err => {
    if (err) return res.send('Error adding student');
    res.redirect('/');
  });
});

// Edit student form
app.get('/editStudent/:id', (req, res) => {
  connection.query('SELECT * FROM student WHERE studentId = ?', [req.params.id], (err, results) => {
    if (err) return res.send('Error retrieving student');
    if (results.length > 0) res.render('editStudent', { student: results[0] });
    else res.send('Student not found');
  });
});

// Edit student action
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
  const { name, dob, contact, currentImage } = req.body;
  let image = currentImage;
  if (req.file) image = req.file.filename;
  const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';
  connection.query(sql, [name, dob, contact, image, req.params.id], err => {
    if (err) return res.send('Error updating student');
    res.redirect('/');
  });
});

// Delete student
app.get('/deleteStudent/:id', (req, res) => {
  connection.query('DELETE FROM student WHERE studentId = ?', [req.params.id], err => {
    if (err) return res.send('Error deleting student');
    res.redirect('/');
  });
});

// Start server
app.listen(3000, () => console.log('Server running at http://localhost:3000'));
