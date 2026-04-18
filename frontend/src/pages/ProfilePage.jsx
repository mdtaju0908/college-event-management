import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { toast } from 'react-hot-toast';
import { FaUser, FaEnvelope, FaUniversity, FaIdCard, FaBuilding, FaCamera } from 'react-icons/fa';

const ProfilePage = () => {
    const { user, updateUser } = useAuthStore(); // login used to update user in store
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        role: '',
        department: '',
        college: '',
        designation: '',
        bio: '',
        profileImage: ''
    });
    const [previewImage, setPreviewImage] = useState(null);

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/profile/me');
            const data = res.data.data;
            setProfileData({
                name: data.name || '',
                email: data.email || '',
                role: data.role || '',
                department: data.department || '',
                college: data.college || '',
                designation: data.designation || '',
                bio: data.bio || '',
                profileImage: data.profileImage || ''
            });
            setLoading(false);
        } catch (err) {
            toast.error('Failed to load profile');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPreviewImage(URL.createObjectURL(file));
            handleImageUpload(file);
        }
    };

    const handleImageUpload = async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        
        try {
            setUploading(true);
            const res = await api.post('/api/profile/upload-photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setProfileData(prev => ({ ...prev, profileImage: res.data.data }));
            
            // Update user in local storage/store if needed
            const updatedUser = { ...user, profileImage: res.data.data };
            // Ideally we should have a method to update user without full login, but re-login works for now or just ignore if store doesn't persist image
            
            toast.success('Profile photo updated');
            setUploading(false);
        } catch (err) {
            toast.error('Failed to upload image');
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/api/profile/update', profileData);
            setProfileData(res.data.data);
            setIsEditing(false);
            toast.success('Profile updated successfully');
            
            // Update global auth store
            updateUser(res.data.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        }
    };

    if (loading) return <div className="p-10 text-center">Loading profile...</div>;

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex justify-center">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white max-w-4xl w-full rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden"
            >
                {/* Header / Cover */}
                <div className="h-48 bg-gradient-to-r from-primary-600 to-indigo-600 relative">
                    <div className="absolute -bottom-16 left-8 md:left-12">
                        <div className="relative group">
                            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white bg-slate-200 overflow-hidden shadow-lg">
                                {(previewImage || profileData.profileImage) ? (
                                    <img 
                                        src={previewImage || profileData.profileImage} 
                                        alt="Profile" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-4xl text-slate-400">
                                        <FaUser />
                                    </div>
                                )}
                            </div>
                            {isEditing && (
                                <label className="absolute bottom-2 right-2 bg-slate-900 text-white p-3 rounded-full cursor-pointer hover:bg-slate-800 transition-colors shadow-lg">
                                    <FaCamera />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            )}
                            {uploading && (
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    Uploading...
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="pt-20 px-8 md:px-12 pb-12">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h1 className="text-3xl font-extrabold text-slate-900">{profileData.name}</h1>
                            <p className="text-slate-500 font-medium">{profileData.email}</p>
                            <span className="inline-block mt-2 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-bold uppercase tracking-wide">
                                {profileData.role}
                            </span>
                        </div>
                        {!isEditing ? (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:-translate-y-1"
                            >
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => setIsEditing(false)}
                                    className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleSubmit}
                                    className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg"
                                >
                                    Save Changes
                                </button>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Basic Info */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Academic Info</h3>
                            
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    <FaUniversity /> College
                                </label>
                                <input
                                    type="text"
                                    name="college"
                                    value={profileData.college}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="Enter college name"
                                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    <FaBuilding /> Department
                                </label>
                                <input
                                    type="text"
                                    name="department"
                                    value={profileData.department}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="e.g. Computer Science"
                                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    <FaIdCard /> {profileData.role === 'STUDENT' ? 'Year / Semester' : 'Designation'}
                                </label>
                                <input
                                    type="text"
                                    name="designation"
                                    value={profileData.designation}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder={profileData.role === 'STUDENT' ? "e.g. 3rd Year" : "e.g. Assistant Professor"}
                                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* Bio & Personal */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Personal Details</h3>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    <FaUser /> Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={profileData.name}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    <FaEnvelope /> Email Address
                                </label>
                                <input
                                    type="email"
                                    value={profileData.email}
                                    disabled
                                    className="w-full p-4 bg-slate-100 rounded-xl border-none font-bold text-slate-500 cursor-not-allowed"
                                />
                                <p className="text-[10px] text-slate-400 pl-1">Email cannot be changed.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    📝 Bio
                                </label>
                                <textarea
                                    name="bio"
                                    value={profileData.bio}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    rows="4"
                                    placeholder="Tell us a bit about yourself..."
                                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-medium text-slate-700 focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed resize-none"
                                ></textarea>
                            </div>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default ProfilePage;
