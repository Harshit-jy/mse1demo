const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

    


// user schema
// Each employee must contain:
// Employee ID (Auto generated or custom unique)
// Full Name
// Email (Unique)
// Phone Number
// Department (HR, IT, Finance, Marketing, etc.)
// Designation
// Salary
// Date of Joining
// Employment Type (Full-time / Part-time / Contract)
// Status (Active / Inactive)

const employeeSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        unique: true,
        required: true
    },
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    department: {
        type: String,
        enum: ['HR', 'IT', 'Finance', 'Marketing'],
        required: true
    },
    designation: {
        type: String,
        required: true
    },
    salary: {
        type: Number,
        required: true
    },
    dateOfJoining: {
        type: Date,
        required: true
    },
    employmentType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contract'],
        required: true
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, { timestamps: true });

const Employee = mongoose.model('Employee', employeeSchema);

// Required validations
// POST route to create a new employee
app.post('/employees', async (req, res) => {
    try {
        const { employeeId, fullName, email, phoneNumber, department, designation, salary, dateOfJoining, employmentType, status } = req.body;

        // Validate required fields
        if (!employeeId || !fullName || !email || !phoneNumber || !department || !designation || !salary || !dateOfJoining || !employmentType) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Validate phone number
        if (!/^\d{10}$/.test(phoneNumber.replace(/\D/g, ''))) {
            return res.status(400).json({ error: 'Phone number must be valid' });
        }

        // Validate salary
        if (salary <= 0) {
            return res.status(400).json({ error: 'Salary must be greater than 0' });
        }

        const employee = new Employee(req.body);
        await employee.save();
        res.status(201).json(employee);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// GET route to retrieve all employees
app.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET	/employees/search?name=xyz
app.get('/employees/search', async (req, res) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query = { fullName: { $regex: name, $options: 'i' } };
        }
        const employees = await Employee.find(query);
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET route to retrieve a single employee by employeeId
app.get('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findOne({ employeeId: req.params.id });
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json(employee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }   
});

// PUT route to update an employee by employeeId
app.put('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findOneAndUpdate({ employeeId: req.params.id }, req.body, { new: true, runValidators: true });
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }   
        res.json(employee);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }   
});

// DELETE route to delete an employee by employeeId
app.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findOneAndDelete({ employeeId: req.params.id });   
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }   
        res.json({ message: 'Employee deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }   
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});