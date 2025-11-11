const express = require('express');
const app = express();
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
require('dotenv/config');
const cors = require('cors');

app.use(cors());
app.use(bodyParser.json());

const authRoute = require('./routes/auth');
const postsRoute = require('./routes/posts');

app.use('/auth', authRoute);
app.use('/api/posts', postsRoute);

app.get('/', (req,res)=> res.json({ message: 'Hello, this is Piazza API.' }));
app.get('/health', (req,res)=> res.json({ ok: true }));

const PORT = process.env.PORT || 8080;
mongoose.connect(process.env.MONGO_URI)
  .then(()=>{
    console.log('Connected to MongoDB');
    app.listen(PORT, ()=> console.log(`Server running on port ${PORT}...`));
  })
  .catch(err=> console.log('Connection error:', err));
