const mongoose = require('mongoose')
const user = require('./user.model')


const fileSchema = new mongoose.Schema({
    path:{
        type:String,
        required:[true,"Path is Required"],
    },
    originalName:{
        type:String,
        required:[true,"Orignal Name is Required"],

    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"User is Required"],

    },
    accessUrl:{
        type:String,
        required:true
    }

});
    const file = mongoose.model('file',fileSchema)

    module.exports = file