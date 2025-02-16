import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ContentContainer, PageWrapper } from '../../components/GlobalContainer';
import { Box, Typography, Card, CardMedia, CardContent, Grid } from '@mui/material';
import { getPastEvents } from '../../utils/apiServices';

const Archive = () => {
    const [events, setEvents] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        getPastEvents().then((res) => {
            setEvents(res?.data?.data || []);
        });
    }, []);

    const handleCardClick = (eventId) => {
        const event = events.find(e => e.id === eventId);
        navigate(`/archive/${eventId}`, {
            state: { videoUrl: event.event_video }
        });
    };

    return (
        <div style={{ height: '100%', overflow: 'auto' }}>
            <div >
                <Typography variant="h4" sx={{ mb: 4 }}>Archive</Typography>
                <Grid container spacing={3}>
                    {events.map((event) => (
                        <Grid item xs={12} sm={6} md={4} key={event.id}>
                            <Card 
                                sx={{ 
                                    height: '100%', 
                                    cursor: 'pointer',
                                    '&:hover': {
                                        transform: 'scale(1.02)',
                                        transition: 'transform 0.2s ease-in-out'
                                    }
                                }}
                                onClick={() => handleCardClick(event.id)}
                            >
                                {event.image && (
                                    <CardMedia
                                        component="img"
                                        height="200"
                                        image={event.image}
                                        alt={event.event_name}
                                        sx={{ objectFit: 'cover' }}
                                    />
                                )}
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {event.event_name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {new Date(event.event_date).toLocaleDateString()}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </div> 
        </div>
    );
};

export default Archive;