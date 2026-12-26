const express = require("express");
const {  create_horse, get_horses, delete_user, update_user, delete_horse, update_horse, googleCloudFileUpload, generateSignedUrl, uploadVideo, get_all_users, update_user_role, remove_user, delete_user_update, check_user_session_pass, find_unlinked_user_by_name } = require("../controller/user.controller");
const UserRouter = express.Router();
const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  }
});

// Special upload config for videos
const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit for videos
  },
  fileFilter: (req, file, cb) => {
    // Only allow video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  }
});


UserRouter.delete('/delete_user',delete_user);
UserRouter.put('/update_user',update_user);
UserRouter.post('/create_horse',create_horse);
UserRouter.get('/get_horses',get_horses);
UserRouter.delete('/delete_horse',delete_horse);
UserRouter.put('/update_horse',update_horse);
UserRouter.get('/get_all_users',get_all_users);
UserRouter.get('/find_unlinked_user_by_name', find_unlinked_user_by_name);
UserRouter.patch('/update_user_role',update_user_role);
UserRouter.post('/upload_file', upload.any(), googleCloudFileUpload);
UserRouter.post('/generate_upload_url', generateSignedUrl);
UserRouter.post('/upload_video', videoUpload.single('video'), uploadVideo);
UserRouter.post('/remove_user',remove_user);
UserRouter.delete('/delete_user_update',delete_user_update);
UserRouter.post('/check_user_session_pass', check_user_session_pass);

module.exports = UserRouter;
