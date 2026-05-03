//connect with database
const connectTomongo = require('./db');
const cors = require('cors');
connectTomongo();

// Register all models here at startup
require('./models/NotesBackup');
require('./models/Notes');
require('./models/User');


const express = require('express');
const app = express();
app.use(cors());

//environment variable setup ### for use env file install dotenv npm package
const env = require('dotenv');
env.config();

app.use(express.json()); //use to access req.body

const port = process.env.PORT; //accessing the value from env file

//Available routes
app.use('/api/auth',require("./routes/auth"));
app.use('/api/notes',require("./routes/notes"));
app.use('/api/bin',require("./routes/bin"));


//server listen to the port 5000
app.listen(port,()=>{
    console.log("Server running.....");
})