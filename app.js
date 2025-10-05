// ? require and calls
const express = require('express')
const app = express()
const userRouter = require("./routes/user.routes")
const dotenv= require('dotenv')
dotenv.config()
const connectToDB = require("./config/db")
connectToDB()
const cookieParser = require('cookie-parser')

const indexRouter = require('./routes/index.routes')

// ?? specify view engine
app.set('view engine',"ejs")
// ? routes
app.get("/",(req,res)=>{
    res.render("index")
})

// ? inbuilt middleware for reading req.body post
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.use("/user",userRouter)
app.use('/',indexRouter)

// ? specify listen port
app.listen(4000)
