import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getEventCategories } from '../../../utils/apiServices';
// import { getEventCategory } from '../../../utils/apiServices';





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
                                {item.category || 'No Category'}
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