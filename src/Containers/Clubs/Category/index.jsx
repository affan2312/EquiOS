import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getEventCategory, createEventCategory } from '../../../Utils/apiServices';

const Category = () => {
    const [category, setCategory] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState('');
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
                event_id: id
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
        <div 
            style={{ 
                userSelect: 'none',  // Prevent text selection
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',
                msUserSelect: 'none'
            }}
        >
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
                    <h1 style={{ fontSize: '2.5rem' }}>Category</h1>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 2px 4px rgba(0,123,255,0.2)',
                            ':hover': {
                                backgroundColor: '#0056b3',
                                transform: 'translateY(-1px)',
                                boxShadow: '0 4px 8px rgba(0,123,255,0.3)'
                            }
                        }}
                    >
                        <svg 
                            width="20" 
                            height="20" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                        >
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Add Category
                    </button>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        width: '400px'
                    }}>
                        <h2>Add New Category</h2>
                        <input
                            type="text"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            placeholder="Enter category"
                            style={{
                                width: '100%',
                                padding: '8px',
                                marginTop: '10px',
                                marginBottom: '20px',
                                borderRadius: '4px',
                                border: '1px solid #ddd'
                            }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{
                                    padding: '8px 16px',
                                    backgroundColor: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                style={{
                                    padding: '8px 16px',
                                    backgroundColor: '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Snackbar */}
            {showSnackbar && (
                <div style={{
                    position: 'fixed',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#28a745',
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                    zIndex: 1000
                }}>
                    Category created successfully!
                </div>
            )}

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