const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken')
router.get("/test", (req, res) => {
  res.send("Testing Router");
});
router.get("/register", (req, res) => {
  res.render("register");
});
// ! Validating data using express validator middleware
router.post(
  "/register",
  body("email").trim().isEmail().isLength({ min: 13 }),
  body("password").trim().isLength({ min: 5 }),
  body("username").trim().isLength({ min: 3 }),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
        message: "Invalid data",
      });
    }
    // console.log(req.body);
    // res.send("Data sent");
    const { username, email, password } = req.body;
    const hashedPass = await bcrypt.hash(password, 10);
    const newUser = await userModel.create({
      username,
      email,
      password: hashedPass,
    });
    res.json(newUser);
  }
);
//? Login page
router.get("/login", (req, res) => {
  res.render("login");
});
router.post(
  "/login",
  body("username").trim().isLength({ min: 3 }),
  body("password").trim().isLength({ min: 5 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
        message: "Invalid data",
      });
    }
    //todo data validated
    // todo check username exist or not
    const { username, password } = req.body;
    const user = await userModel.findOne({ username: username });
    if (!user) {
      // means if user is null throw error
      return res.status(400).json({
        message: "Username or Password is Incorrect",
      });
    }
    // todo if yaha tak pohche check pass
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Username or Password is Incorrect",
      });
    }
    // ? agar sab thik raha to auth token generate kar do
    const token = jwt.sign({
      userId:user._id,
      email:user.email,
      username:user.username
    },process.env.JWT_SECRET)
    // res.json(token)
    // ?token share using cookie
    res.cookie('token',token)
    res.send("Logged IN")
  }
);

module.exports = router;
