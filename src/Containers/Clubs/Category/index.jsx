import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getEventCategory, createEventCategory } from '../../../Utils/apiServices';
import Modal from '../../../Components/Modal';
import Button from '../../../Components/Button';
import Snackbar from '../../../Components/Snackbar';

const Category = () => {
    const [category, setCategory] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState('');
    const [youtubeLink, setYoutubeLink] = useState('');
    const [showSnackbar, setShowSnackbar] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const videoUrl = location.state?.videoUrl;

    const fetchCategory = async () => {
        try {
            const response = await getEventCategory(id);
            console.log(response);
            setCategory(response.data);
        } catch (error) {
            console.error('Error fetching category:', error);
        }
    };

    useEffect(() => {
        // Prevent screen recording
        const preventRecording = () => {
            if (navigator.mediaDevices) {
                navigator.mediaDevices.getDisplayMedia = async () => {
                    throw new Error('Screen recording is not allowed');
                };
            }
            
            // Prevent screen capture
            document.addEventListener('keydown', (e) => {
                if (
                    (e.ctrlKey || e.metaKey) && 
                    (e.shiftKey) && 
                    (e.key === 'I' || e.key === 'i' || e.key === 'P' || e.key === 'p')
                ) {
                    e.preventDefault();
                }
            });
        };

        preventRecording();

        if (id) {
            fetchCategory();
        }

        // Disable right-click
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Clean up
        return () => {
            document.removeEventListener('contextmenu', (e) => e.preventDefault());
            document.removeEventListener('keydown', () => {});
        };
    }, [id]);

    const handleSubmit = async () => {
        try {
            const response = await createEventCategory({
                category: newCategory,
                event_id: id,
                video_url: youtubeLink
            });
            console.log(response);
            if (response.status === 200) {
                setIsModalOpen(false);
                setNewCategory('');
                setShowSnackbar(true);
                navigate(`/clubs/category/${id}`); // Adjust this path to your list view route
                setTimeout(() => {
                    setShowSnackbar(false);
                }, 3000);
            }
        } catch (error) {
            console.error('Error creating category:', error);
        }
    };

    return (
        <div style={{ 
            userSelect: 'none',
            WebkitUserSelect: 'none',
            MozUserSelect: 'none',
            msUserSelect: 'none',
            padding: '24px'
        }}>
            {videoUrl && (
                <div style={{ 
                    marginTop: '2rem',
                    marginBottom: '2rem',
                    marginLeft: '2rem',
                    marginRight: '2rem',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    backgroundColor: '#000'
                }}>
                    <video
                        autoPlay
                        loop
                        muted
                        style={{
                            width: '100%',
                            maxHeight: '600px',
                            objectFit: 'cover',
                            backgroundColor: '#000',
                            display: 'block'
                        }}
                    >
                        <source src={videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>
            )}
            
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <h1 style={{ fontSize: '2.5rem', margin: 0 }}>Category</h1>
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        startIcon={
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        }
                    >
                        Add Category
                    </Button>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Add New Category"
                actions={
                    <>
                        <Button 
                            variant="secondary" 
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="success" 
                            onClick={handleSubmit}
                        >
                            Save
                        </Button>
                    </>
                }
            >
                <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Enter category"
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '1rem'
                    }}
                />
                <input
                    type="text"
                    label="Youtube Video Link"
                    onChange={(e) => setYoutubeLink(e.target.value)}
                    placeholder="Enter Youtube Video Link"
                    fullWidth
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '1rem'
                    }}
                    // InputLabelProps={{ shrink: true }}
                />
            </Modal>

            <Snackbar
                message="Category created successfully!"
                isOpen={showSnackbar}
                type="success"
            />

            {category?.success && Array.isArray(category.data) && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '20px',
                    padding: '20px 0'
                }}>
                    {category.data.map((item) => (
                        <div 
                            key={item.id}
                            onClick={() => navigate(`/clubs/results/${item.id}`)}
                            style={{
                                border: '1px solid #e0e0e0',
                                borderRadius: '12px',
                                padding: '24px',
                                backgroundColor: 'white',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                cursor: 'pointer',
                                '&:hover': {
                                    transform: 'translateY(-5px)',
                                    boxShadow: '0 6px 12px rgba(0,0,0,0.15)'
                                }
                            }}
                        >
                            <h3 style={{ 
                                fontSize: '1.4rem', 
                                fontWeight: '600',
                                marginBottom: '16px',
                                color: '#2c3e50'
                            }}>
                                {item.category}
                            </h3>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: '#666'
                            }}>
                                <span style={{
                                    backgroundColor: '#f0f2f5',
                                    padding: '4px 12px',
                                    borderRadius: '20px',
                                    fontSize: '0.9rem'
                                }}>
                                    Event ID: {item.event_id}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Category;