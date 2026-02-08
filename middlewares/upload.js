const multer = require('multer');
const path = require('path');
const APIError = require('../helpers/APIError');

const PROFILE_ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const PROFILE_MAX_SIZE = 2 * 1024 * 1024; 


const POST_ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const POST_MAX_SIZE = 5 * 1024 * 1024; 

const storage = multer.memoryStorage();

const profilePictureUpload = multer(
{
  storage,
  limits: { fileSize: PROFILE_MAX_SIZE },
  fileFilter: (req, file, cb) => 
  {
    if (!PROFILE_ALLOWED_TYPES.includes(file.mimetype)) 
      return cb(new APIError('Only JPG and PNG images are allowed for profile picture', 400));
    
    cb(null, true);
  },
}).single('profilePicture');

const postImagesUpload = multer(
{
  storage,
  limits: { fileSize: POST_MAX_SIZE, files: 5 },
  fileFilter: (req, file, cb) => 
  {
    if (!POST_ALLOWED_TYPES.includes(file.mimetype)) 
      return cb(new APIError('Only JPG, PNG and WebP images are allowed for post images', 400));
    
    cb(null, true);
  },
}).array('images', 5);

module.exports = { profilePictureUpload, postImagesUpload};
