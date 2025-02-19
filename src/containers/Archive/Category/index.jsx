import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getEventCategories } from '../../../utils/apiServices';
// import { getEventCategory } from '../../../utils/apiServices';
import { Box, Typography } from '@mui/material';

const Category = () => {
    const [category, setCategory] = useState(null);
    const { eventId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const videoUrl = location.state?.videoUrl;

    const fetchCategory = async () => {
        try {
            const response = await getEventCategories(eventId);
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

        if (eventId) {
            fetchCategory();
        }

        // Disable right-click
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Clean up
        return () => {
            document.removeEventListener('contextmenu', (e) => e.preventDefault());
            document.removeEventListener('keydown', () => {});
        };
    }, [eventId]);

    return (
        <div style={{ 
            userSelect: 'none',
            WebkitUserSelect: 'none',
            MozUserSelect: 'none',
            msUserSelect: 'none',
            padding: '24px',
            height: '100vh',
            overflowY: 'auto'
        }}>
            {!category || category.length === 0 ? (
                <Box sx={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px'
                }}>
                    <img 
                        src="https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/61501211958002-empty.jpeg"
                        alt="No data found"
                        style={{
                            width: '100%',
                            maxWidth: '400px',
                            height: 'auto',
                            marginBottom: '16px'
                        }}
                    />
                    <Typography variant="h5" align="center">
                        No data found
                    </Typography>
                </Box>
            ) : (
                <>
                    {location.state?.videoUrl && (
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
                            {location.state.videoUrl.includes('youtube') ? (
                                <iframe
                                    width="100%"
                                    height="600"
                                    src={location.state.videoUrl}
                                    title="YouTube video player"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    style={{
                                        display: 'block'
                                    }}
                                ></iframe>
                            ) : (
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
                                    <source src={location.state.videoUrl} type="video/mp4" />
                                    Your browser does not support the video tag.
                                </video>
                            )}
                        </div>
                    )}
                
                    {category?.success && Array.isArray(category.data) && (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '16px',
                            padding: '16px',
                            width: '100%',
                            maxWidth: '1200px',
                            margin: '0 auto'
                        }}>
                            {category.data.map((item) => (
                                <div 
                                    key={item.id}
                                    onClick={() => navigate(`/results/${item.id}`)}
                                    style={{
                                        border: '1px solid #e0e0e0',
                                        borderRadius: '12px',
                                        padding: '16px',
                                        backgroundColor: 'white',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        minHeight: '120px',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 6px 12px rgba(0,0,0,0.15)'
                                        }
                                    }}
                                >
                                    <h3 style={{ 
                                        fontSize: '1.2rem',
                                        fontWeight: '600',
                                        marginBottom: '12px',
                                        color: '#2c3e50',
                                        wordBreak: 'break-word'
                                    }}>
                                        {item.category || 'No Category'}
                                    </h3>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        flexWrap: 'wrap',
                                        gap: '8px',
                                        color: '#666'
                                    }}>
                                        {/* <span style={{
                                            backgroundColor: '#f0f2f5',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            Event ID: {item.event_id}
                                        </span> */}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Category;