const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'health_pravaha',
    port: 3308
});

db.connect(err => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        return;
    }
    console.log('✅ Connected to MySQL database');
});

// API route

// appointment adding method from front-end

app.post('/appointments', (req, res) => {
    console.log('Received appointment:', req.body);
    const { name, phone, location, conditions, time } = req.body;

    const sql = `INSERT INTO appointments (name, phone, location, conditions, time) VALUES (?, ?, ?, ?, ?)`;
    db.query(sql, [name, phone, location, conditions, time], (err, result) => {
        if (err) {
            console.error('Insert error:', err);
            return res.status(500).send('Error saving appointment');
        }
        res.send('✅ Appointment saved successfully');
    });
});

// old appointments api sending 

app.post('/old_appointments', (req, res) => {
    console.log('Received data:', req.body);

    const { name, phone, location, conditions, time } = req.body;

    if (!name || !phone || !location || !conditions || !time) {
        console.error("Missing data in request body");
        return res.status(400).json({ error: "Bad request: Missing fields" });
    }

    const sql = `INSERT INTO old_appointments (name, phone, location, \`condition\`, time) VALUES (?, ?, ?, ?, ?)`;

    console.log("Executing SQL:", sql);
    console.log("With values:", [name, phone, location, conditions, time]);

    db.query(sql, [name, phone, location, conditions, time], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({
                error: 'Error saving old appointment',
                details: err.message,
                sqlError: err.sqlMessage
            });
        }
        console.log("Insert successful:", result);
        res.json({ message: '✅ Appointment saved successfully' });
    });
});

// patient api set up 

app.get('/patients', (req, res) => {
    const query = `SELECT * FROM patients`;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching data:', err);
            return res.status(500).json({ error: 'Server error' });
        }

        const formattedResults = results.map(patient => ({
            ...patient,
            admissionDate: patient.admissionDate.toISOString().split('T')[0]
        }));

        res.json(formattedResults);
    });
});

// delete patient 

app.delete('/patients/:id', (req, res) => {
    const { id } = req.params;

    const sql = `DELETE FROM patients WHERE id = ?`;

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log('Error deleting patient:', err);
            return res.status(500).json({ error: 'server error' });
        }

        if (result.affectedRows === 0) {
            return res.status(400).json({ message: 'patient not found' });
        }

        res.json({ message: '✅ Patient deleted successfully' });
    });
});

// add patient api setup 

app.post('/patients', (req, res) => {
    console.log("received patient info : ", req.body);
    const { patientName, treatment, gender, age, email, mobile, admissionDate, doctorAssigned, address } = req.body;

    const sql = `INSERT INTO patients ( patientName, treatment, gender, age, email, mobile, admissionDate, doctorAssigned, address ) VALUES (?,?,?,?,?,?,?,?,?)`;
    db.query(sql, [ patientName, treatment, gender, age, email, mobile, admissionDate, doctorAssigned, address ], (err,result) => {
        if(err) {
            console.log('there is error',err);
            return res.status(500).send('error saving patient');
        }

        res.send('✅ Patient added successfully');
    });
});

// bill api setup 

app.get('/bill', (req, res) => {
    const query = `SELECT * FROM bill`;

    db.query(query, (err, results) => {
        if (err) {
            console.log("there is error in calling bill data !");
            return res.status(500).json({ error: "Database error" });
        }

        res.json(results);
    });
});

// Start the server

app.listen(3001, () => {
    console.log('🚀 Server running on http://localhost:3001');
});


