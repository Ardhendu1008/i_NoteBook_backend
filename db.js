const mongoose = require ('mongoose');
const env = require('dotenv');
env.config();

const mongoURI = process.env.URI;

const connectTomongo = async () =>{
    await mongoose.connect(mongoURI);
}

connectTomongo().then(()=>{console.log("connect to mongo successfully......")}).catch((err)=>{console.log(err)});

module.exports = connectTomongo;