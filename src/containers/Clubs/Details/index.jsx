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
                {events.length > 0 ? (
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
                ) : (
                    <>
                        <Box
                            display="flex"
                            flexDirection="column"
                            justifyContent="center"
                            alignItems="center"
                            minHeight="50vh"
                            px={2}
                        >
                            <img
                                src="https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/16431617495742135-8102458.webp"
                                alt="No events available"
                                style={{ 
                                    maxWidth: '250px',
                                    width: '100%',
                                    height: 'auto',
                                    marginBottom: '16px'
                                }}
                            />
                            <Typography 
                                variant="h5" 
                                align="center"
                                sx={{
                                    fontSize: { xs: '1.25rem', sm: '1.5rem' }
                                }}
                            >
                                No events available
                            </Typography>
                        </Box>
                    </>
                )}
            </div>
        </>
    );
};

export default ClubEvents;