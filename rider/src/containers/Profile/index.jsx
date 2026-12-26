import { useState, useEffect } from 'react';
import { TextField, Button, Box, Container, Paper, Typography } from '@mui/material';
import { updateUser, uploadImage } from "../../utils/apiServices";
import './Profile.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Profile = () => {
    const [userData, setUserData] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        dob: '',
        profile_picture: null,
        id:null
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const userRelation = JSON.parse(localStorage.getItem('user_relation') || 'null');
        
        // Use user_relation if it exists, otherwise use user data
        const initialData = userRelation || user;
        setUserData(initialData);
        setFormData({
            name: initialData.name || '',
            email: initialData.email || '',
            dob: initialData.dob || '',
            profile_picture: initialData.profile_picture || null,
            id:initialData.id || null
        });
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfilePictureUpdate = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('pdf', file);

        // If you want to verify the FormData content
        for (let pair of formData.entries()) {
            console.log('key',pair[0], 'value',pair[1]); // This will show the actual content of FormData
        }
        
        try {
            const response = await uploadImage(formData);
            setFormData(prev => ({
                ...prev,
                profile_picture: response.data.file[0]
            }));
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error('Failed to upload image');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateUser(formData);
            
            // Update both localStorage and state
            const updatedData = { ...userData, ...formData };
            localStorage.setItem('user', JSON.stringify(updatedData));
            setUserData(updatedData);
            // alert('Profile updated successfully!');
            toast.success('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Failed to update profile');
        }
    };

    if (!userData) {
        return <div>Loading...</div>;
    }

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <ToastContainer position='bottom-left'/>
            <Paper elevation={3} sx={{ p: 4 }}>
                <form onSubmit={handleSubmit} className="profile-form">
                    <Box className="profile-header">
                        <div className="profile-picture-container">
                            <img 
                                src={formData.profile_picture || userData?.profile_picture || 'https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/9793330689813593-default_image.avif'} 
                                alt="Profile" 
                                className="profile-picture"
                            />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePictureUpdate}
                                id="profile-picture-input"
                                style={{ display: 'none' }}
                            />
                            <Button
                                component="label"
                                htmlFor="profile-picture-input"
                                variant="contained"
                                sx={{ mt: 2, borderRadius: 28 }}
                            >
                                Update Picture
                            </Button>
                        </div>
                        <Box className="user-info" sx={{ flex: 1, ml: 4 }}>
                            <Typography variant="h5" sx={{ mb: 3 }}>Profile Information</Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                <TextField
                                    fullWidth
                                    label="Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    variant="outlined"
                                />
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    disabled
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    required
                                    variant="outlined"
                                />
                                <TextField
                                    fullWidth
                                    label="Date of Birth"
                                    name="dob"
                                    type="date"
                                    value={formData.dob}
                                    onChange={handleInputChange}
                                    required
                                    variant="outlined"
                                    InputLabelProps={{ shrink: true }}
                                />
                                <Button 
                                    type="submit" 
                                    variant="contained" 
                                    sx={{ 
                                        mt: 2,
                                        height: 48,
                                        fontSize: '1.1rem'
                                    }}
                                >
                                    Save Changes
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </form>
            </Paper>
        </Container>
    );
};

export default Profile;