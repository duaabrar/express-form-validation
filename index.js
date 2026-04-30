const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose'); 
const path = require('path');

const app = express();


mongoose.connect('mongodb://127.0.0.1:27017/myformdb')
    .then(() => console.log('Connected to MongoDB...'))
    .catch(err => console.error('Could not connect to MongoDB:', err));


const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: { type: String, required: true }, 
    age: Number,
    usercity: String,
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const validateForm = [
    body('username')
        .trim()
        .notEmpty().withMessage('Mandatory')
        .isLength({ min: 3 }).withMessage('Name should be at least 3 characters'),

    body('email')
        .trim()
        .custom(value => {
            const emailRegex = /^[a-z0-9._]+@gmail\.com$/;
            if (!value.match(emailRegex)) {
                throw new Error('Email format is not valid (just @gmail.com is allowed)');
            }
            return true;
        }),

    body('password')
        .custom(value => {
            const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!value.match(strongPassword)) {
                throw new Error('Password should be Uppercase, Lowercase, Number or Special character');
            }
            return true;
        }),

    body('age')
        .notEmpty().withMessage('Age must be filled')
        .isInt({ min: 18, max: 100 }).withMessage('Age should be between 18-100'),

    body('usercity')
        .notEmpty().withMessage('To select city is compulsory')
];

app.get('/', (req, res) => {
    res.render('forms', { errors: [], oldData: {} });
});


app.post('/submit', validateForm, async (req, res) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.render('forms', { 
            errors: errors.array(), 
            oldData: req.body 
        });
    }

    try {
  
        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: req.body.password, 
            age: req.body.age,
            usercity: req.body.usercity
        });

      
        await newUser.save();
        
        res.send('<h1>Data successfully saved to MongoDB!</h1><a href="/">Go Back</a>');
    } catch (error) {
        console.log(error);
        res.status(500).send('An error occurred while saving data.');
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));