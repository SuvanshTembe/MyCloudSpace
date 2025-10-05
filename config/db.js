const mongoose = require("mongoose");

const connectToDB = () => {
  mongoose.connect(process.env.MongoDB_URI).then(() => {
    console.log("Connection Succesful");
  });
};
module.exports = connectToDB;
