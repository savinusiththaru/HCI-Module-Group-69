const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');
const port = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/designs', require('./routes/designRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// Basic health check
app.get('/', (req, res) => res.send('API is running...'));

app.listen(port, () => console.log(`Server started on port ${port}`));
