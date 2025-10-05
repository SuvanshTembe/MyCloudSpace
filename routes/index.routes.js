const express = require("express");
const router = express.Router();
// ? multer
const upload = require("../config/multer.config");
// ?cloudinary
const {
  cloudinary,
  cloudinaryConnect,
} = require("../config/cloudinary.config");
// Call the connect function ONCE
cloudinaryConnect(); // <- This ensures credentials are set
// ? File system to delete file from server after uploading it to mediaserver
const fs = require("fs");

// ? file database model for file entry
const fileModel = require('../models/files.model')

const authMiddleWare = require('../middlewares/authe')







const uploadToCloudinary = async(req, res) =>{
  try {
    const filepath = req.file.path;

    const uploadResult = await cloudinary.uploader
      .upload(filepath, {
        folder: "drive_clone",
        resource_type: "auto", //allows image,video,pdf etc
      })
      .catch((error) => {
        console.log(error);
      });

    // res.send("Image Uploaded");
    //? 2. delete from local server
    fs.unlink(filepath, (err) => {
      if (err) {
        console.error("Error deleting local file:", err);
      } else {
        console.log("Local file deleted after upload.");
      }
    });

    return uploadResult;
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Upload failed" });
  }
}




router.get("/home",authMiddleWare, async(req, res) => {
  const userFiles = await fileModel.find({
    user:req.user.userId
  })
  console.log(userFiles);

  res.render("home",{
    files:userFiles,

  });
});


router.post("/upload",authMiddleWare, upload.single("file"), async (req, res) => {

  //  ? 1. Upload to cloudinary and delete from local server
  const uploadResult = await uploadToCloudinary(req, res)
  //  ? 3. Create a db entry
  // console.log(req.file)
  const newFile = await fileModel.create({
    path:req.file.path,
    originalName:req.file.originalname,
    user:req.user.userId,
    accessUrl:uploadResult.secure_url
  })
  res.json(newFile)
});

router.get("/download/:id",authMiddleWare,async(req,res)=>{
  const fileId = req.params.id;
  try{
    const file = await fileModel.findById(fileId);
    if(!file)
    {
      return res.status(404).json({ message: "File not found" });
    }
       // ? Make sure only the owner can access it
    if(req.user.userId != file.user.toString())
    {
      return res.status(403).json({ message: "Unauthorized access" });
    }
    // ?Redirect to Cloudinary secure URL
    return res.redirect(file.accessUrl);
  }
  catch(err){
    console.error("Download error:", err);
    return res.status(500).json({ message: "Download failed" });
  }

})
module.exports = router;
