# Loan Approval Analytics Dashboard 💼🏦

A beginner-friendly BFSI (Banking, Financial Services, and Insurance) full-stack project utilizing the **MERN** stack and **Python (Pandas)**. This system cleans loan application data via Python and displays statistics & analytics via an aesthetically pleasing React dashboard.

## 📁 Folder Structure

\`\`\`
loan-dashboard/
|-- backend/       # Node.js + Express + MongoDB logic
|-- frontend/      # React + Tailwind CSS + Recharts UI
|-- python/        # Python (Pandas) Data Processing script
|-- dataset/       # Sample generic CSV file with dummy application data
|-- README.md      # Setup Instructions
\`\`\`

---

## ⚙️ Tech Stack
- **Frontend**: React.js, Tailwind CSS, Recharts, Axios, Lucide React
- **Backend**: Node.js, Express.js, Multer (File Upload), CSV-Parser
- **Database**: MongoDB
- **Data Processing**: Python 3, Pandas, NumPy

---

## 🎯 Features
1. **Data Cleaning Pipeline**: Python receives raw CSV data, handles missing values, removes duplicates, handles negative outliers, and converts \`Y/N\` to \`Approved/Rejected\`.
2. **REST APIs**: Node.js APIs to upload data, execute python logic via child processes, save normalized data to DB, and fetch analytics.
3. **Analytics Dashboard**: Real-time stats on total applications, approvals, rejections, avg income & loan amounts using modern styling and robust charts.
4. **Ethics & Compliance Section**: Dedicated explanation highlighting privacy, fairness, and data retention rules inherent to BFSI applications.

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** (v16+)
- **Python** (v3.8+)
- **MongoDB** (running locally on port `27017`)

### 1. Python Environment Setup
Install the necessary python dependencies to ensure script runs smooth:
\`\`\`bash
cd loan-dashboard/python
pip install pandas numpy
\`\`\`

### 2. Backend Setup
\`\`\`bash
# From the loan-dashboard folder
cd backend

# Install Node modules
npm install

# Start the Backend Server (Runs on port 5000)
npm run dev
# OR
npm start
\`\`\`

### 3. Frontend Setup
Open a **new terminal tab**:
\`\`\`bash
# From the loan-dashboard folder
cd frontend

# Install Node modules
npm install

# Start the Frontend Vite Server
npm run dev
\`\`\`

### 4. Running the Complete App
- Open your browser to the URL Vite gives you (usually \`http://localhost:3000\` or \`http://localhost:5173\`).
- Ensure MongoDB is running locally.
- In the dashboard UI, click "Choose File" and select the sample file generated inside the \`dataset\` folder (\`loan_data.csv\`).
- Click **Upload & Process**. The Node.js server will automatically trigger Python in the background, update the database, and fresh metrics will render on your Dashboard.

---

## 💡 Running Data Processing Manually (Optional)
If you wish to test the Python script on runtime manually, use:
\`\`\`bash
cd loan-dashboard/python
python data_processing.py ../dataset/loan_data.csv ../dataset/cleaned_output.csv
\`\`\`

---

## ⚖️ Ethics & Compliance Notes (Included on Dashboard UI too)
- **Data Privacy**: No sensitive PII (Names, Passwords) are stored.
- **Fairness**: Decisions are assessed analytically across demographic metrics securely.
- **Regulations**: Follows basic generic patterns for securing applicant data at rest in MongoDB.
