import User from '../models/User.js';
import { uploadImage } from '../config/cloudinary.js';
import fs from 'fs';

// @desc    Get current user profile
// @route   GET /api/profile/me
// @access  Private
export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/profile/update
// @access  Private
export const updateProfile = async (req, res) => {
    try {
        const { name, department, college, designation, bio } = req.body;

        const user = await User.findById(req.user.id);

        if (user) {
            user.name = name || user.name;
            user.department = department || user.department;
            user.college = college || user.college;
            user.designation = designation || user.designation;
            user.bio = bio || user.bio;

            const updatedUser = await user.save();
            res.status(200).json({ success: true, data: updatedUser });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Upload profile photo
// @route   POST /api/profile/upload-photo
// @access  Private
export const uploadProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a file' });
        }

        const imageUrl = await uploadImage(req.file.path);
        
        // Remove file from local uploads folder after upload to Cloudinary
        fs.unlinkSync(req.file.path);

        const user = await User.findById(req.user.id);
        user.profileImage = imageUrl;
        await user.save();

        res.status(200).json({ success: true, data: imageUrl });
    } catch (err) {
        // Clean up local file if upload fails
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ success: false, message: err.message });
    }
};
