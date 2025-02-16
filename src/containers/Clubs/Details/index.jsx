import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Card, CardMedia, CardContent, Grid } from '@mui/material';
import { getClubEvents } from '../../../utils/apiServices';



const ClubEvents = () => {
    const [events, setEvents] = useState([]);
    const navigate = useNavigate();
    const { clubId } = useParams();

    useEffect(() => {
        getClubEvents(clubId).then((res) => {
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
       <>
            <div style={{ height: '100%', overflow: 'auto' }}>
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

        </>

    );
};

export default ClubEvents;