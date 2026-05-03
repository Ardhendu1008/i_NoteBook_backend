const jwt = require('jsonwebtoken');
const env = require('dotenv');
env.config();

const fetchUser = (req, res, next) => {

    //get the user from the JWT token and add the user Id
    const token = req.header('auth-token');
    if (!token) {
        return res.status(401).send({ error: "please authinticate with a valid token" });
    }

    try {
        const data = jwt.verify(token, process.env.JWT_SECRET);
        req.user = data.user;
        next();
    }
    catch (error) {
        return res.status(401).send({ error: "please authinticate with a valid token" });
    }
}

module.exports = fetchUser;