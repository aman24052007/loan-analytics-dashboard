const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Import Auth Components
const User = require('./models/User');
const verifyToken = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = path.join(__dirname, 'uploads');
// Ensure uploads folder exists
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}

// Set up Multer for file uploads with absolute path
const upload = multer({ dest: uploadDir });

const JWT_SECRET = 'your_super_secret_key_123';

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/loanDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

// Mongoose Schemas
const loanSchema = new mongoose.Schema({
    Loan_ID: String,
    ApplicantIncome: Number,
    LoanAmount: Number,
    Loan_Status: String
});
const Loan = mongoose.model('Loan', loanSchema);

const CleaningStatSchema = new mongoose.Schema({
    totalUploaded: Number,
    recordsAfterCleaning: Number,
    duplicatesRemoved: Number
});
const CleaningStat = mongoose.model('CleaningStat', CleaningStatSchema);


// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// POST /auth/register
app.post('/auth/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!(email && password)) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const oldUser = await User.findOne({ email: email.toLowerCase() });
        if (oldUser) {
            return res.status(409).json({ error: 'User already exists. Please login.' });
        }

        // Hash password with bcrypt
        const encryptedPassword = await bcrypt.hash(password, 10);
        
        const user = await User.create({
            email: email.toLowerCase(),
            password: encryptedPassword,
        });

        res.status(201).json({ message: 'User created successfully', email: user.email });
    } catch (err) {
        console.error("Registration Error:", err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// POST /auth/login
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!(email && password)) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        // Verify user exists and password is correct
        if (user && (await bcrypt.compare(password, user.password))) {
            const token = jwt.sign(
                { user_id: user._id, email },
                JWT_SECRET,
                { expiresIn: '2h' }
            );

            return res.status(200).json({ token, email });
        }
        res.status(400).json({ error: 'Invalid Credentials' });
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ error: 'Login failed' });
    }
});


// ==========================================
// CORE API ENDPOINTS
// ==========================================

// 1. Upload CSV, trigger Python, store in MongoDB (Remains Public)
app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputCsv = req.file.path;
    const outputCsv = path.join(__dirname, 'uploads', `cleaned_${req.file.filename}.csv`);
    const pythonScript = path.join(__dirname, '../python/data_processing.py');

    const command = `python "${pythonScript}" "${inputCsv}" "${outputCsv}"`;
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Python Execution Error: ${error.message}\nStderr: ${stderr}`);
            return res.status(500).json({ error: 'Data processing failed', details: stderr || error.message });
        }

        let cleaningStats = { totalUploaded: 0, recordsAfterCleaning: 0, duplicatesRemoved: 0 };
        try {
            const statsMatch = stdout.match(/__STATS__(.*?)__STATS__/);
            if (statsMatch && statsMatch[1]) {
                cleaningStats = JSON.parse(statsMatch[1]);
            }
        } catch (e) {
            console.error("Error parsing stats");
        }

        const results = [];
        fs.createReadStream(outputCsv)
            .pipe(csv())
            .on('data', (data) => {
                results.push({
                    Loan_ID: data.Loan_ID,
                    ApplicantIncome: parseFloat(data.ApplicantIncome) || 0,
                    LoanAmount: parseFloat(data.LoanAmount) || 0,
                    Loan_Status: data.Loan_Status
                });
            })
            .on('end', async () => {
                try {
                    await Loan.deleteMany({});
                    await Loan.insertMany(results);
                    
                    await CleaningStat.deleteMany({});
                    await CleaningStat.create(cleaningStats);

                    fs.unlinkSync(inputCsv);
                    fs.unlinkSync(outputCsv);
                    
                    res.json({ 
                        message: 'Data processed and saved successfully', 
                        recordsProcessed: results.length,
                        totalBefore: cleaningStats.totalUploaded,
                        totalAfter: cleaningStats.recordsAfterCleaning,
                        duplicatesRemoved: cleaningStats.duplicatesRemoved
                    });
                } catch (dbError) {
                    console.error("DB Save Error:", dbError);
                    res.status(500).json({ error: 'Database save failed', details: dbError.message });
                }
            });
    });
});

// 2. Get Statistics (Protected with verifyToken middleware)
app.get('/api/stats', verifyToken, async (req, res) => {
    try {
        const totalApplications = await Loan.countDocuments();
        const approved = await Loan.countDocuments({ Loan_Status: 'Approved' });
        const rejected = await Loan.countDocuments({ Loan_Status: 'Rejected' });

        const aggregation = await Loan.aggregate([
            {
                $group: {
                    _id: null,
                    avgIncome: { $avg: "$ApplicantIncome" },
                    avgLoanAmount: { $avg: "$LoanAmount" }
                }
            }
        ]);

        const avgIncome = aggregation.length > 0 ? aggregation[0].avgIncome : 0;
        const avgLoanAmount = aggregation.length > 0 ? aggregation[0].avgLoanAmount : 0;

        res.json({
            totalApplications,
            approved,
            rejected,
            avgIncome,
            avgLoanAmount
        });
    } catch (error) {
        console.error("Stats Error:", error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// 3. Get Data for Charts
app.get('/api/data', async (req, res) => {
    try {
        const data = await Loan.find({});
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch data', details: error.message });
    }
});

// 4. Get Cleaning Stats
app.get('/api/cleaning-stats', async (req, res) => {
    try {
        const stat = await CleaningStat.findOne();
        res.json(stat || { totalUploaded: 0, recordsAfterCleaning: 0, duplicatesRemoved: 0 });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch cleaning stats', details: error.message });
    }
});

// 5. Download Cleaned Data
app.get('/download', async (req, res) => {
    try {
        const data = await Loan.find({}).lean();
        if (data.length === 0) {
            return res.status(404).json({ error: 'No data available to download' });
        }
        
        // Convert JSON to CSV manually
        const headers = ['Loan_ID', 'ApplicantIncome', 'LoanAmount', 'Loan_Status'];
        const csvRows = [];
        csvRows.push(headers.join(','));
        
        for (const row of data) {
            const values = headers.map(header => {
                const val = row[header];
                return val !== undefined && val !== null ? val : '';
            });
            csvRows.push(values.join(','));
        }
        
        const csvString = csvRows.join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="cleaned_data.csv"');
        res.status(200).send(csvString);
    } catch (error) {
        console.error("Download Error:", error);
        res.status(500).json({ error: 'Failed to generate CSV download' });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
