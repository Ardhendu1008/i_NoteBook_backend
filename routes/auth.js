const express = require('express');
const User = require('../models/User');
const router = express.Router();
const { body, validationResult } = require('express-validator'); //validator
const bcrypt = require('bcryptjs'); //password hashing and generate salt
const jwt = require('jsonwebtoken'); //jwt token for authentication
const fetchUser = require('../middleware/fetchUser');

//Rout-1: create a user using : Post "/api/auth/sign-up" , doesn't require auth
router.post('/sign-up', [
    body('name', 'Please enter a valid name').isLength({ min: 3 }),
    body('email', 'Please enter a valid email').isEmail(),
    body('password', 'Please use strong password').isLength({ min: 8 }),
], async (req, res) => {
    //validate req body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).send({ errors: errors.array() });
    }
    try {
        //check if the user is exists corresponding to this email
        let user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).json({ error: "Sorry a userwith this email alredy exsist" });
        }
        //generate salt and create secrate password
        const salt = await bcrypt.genSalt(10);
        const secPass = await bcrypt.hash(req.body.password, salt);
        //create user
        user = await User.create({
            name: req.body.name,
            email: req.body.email,
            password: secPass
        })
        const data = {
            user: {
                id: user.id
            }
        }
        //jwt token creation
        const authToken = jwt.sign(data, process.env.JWT_SECRET);
        res.json({ authToken });
    }
    catch (error) {
        console.log(error.message);
        return res.status(500).send("Some internal server error");
    }
})

//Rout-2: authenticate a user using : Post "/api/auth/sign-in" , doesn't require auth
router.post("/sign-in", [
    body('email', 'Please enter a valid email').isEmail(),
    body('password', 'Password can not be balnk').exists(),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).send({ errors: errors.array() });
    }
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "Please enter valid credentials" });
        }
        const passCompare = await bcrypt.compare(password, user.password); //compare the password with stored hash password
        if (!passCompare) {
            return res.status(400).json({ error: "Please enter valid credentials" });
        }
        const data = {
            user: {
                id: user.id
            }
        }

        const authToken = jwt.sign(data, process.env.JWT_SECRET);
        res.json({ authToken });
    }
    catch (error) {
        console.log(error.message);
        return res.status(500).send("Some internal server error");
    }
})

//Rout-3: fetch the details of a loged in user : Post "/api/auth/fetchuser" , require auth
router.post("/fetchuser", fetchUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.send(user);
    }
    catch (error) {
        console.log(error.message);
        return res.status(500).send("Some internal server error");
    }
})
module.exports = router;