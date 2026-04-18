import express from 'express';
import { protect } from '../middleware/auth.js';
import { getMyProfile, updateProfile, uploadProfilePhoto } from '../controllers/profileController.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Multer config for temporary local storage
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 5000000 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|webp/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb('Error: Images Only!');
        }
    }
});

router.use(protect);

router.get('/me', getMyProfile);
router.put('/update', updateProfile);
router.post('/upload-photo', upload.single('image'), uploadProfilePhoto);

export default router;
