import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Card, CardMedia, CardContent, Grid, Accordion, AccordionSummary, AccordionDetails, TextField } from '@mui/material';
import { getClubEvents } from '../../../utils/apiServices';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BackButton from '../../../components/BackButton';
import SearchIcon from '@mui/icons-material/Search';

const ClubEvents = () => {
    const [events, setEvents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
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

    const groupEventsByDate = () => {
        const grouped = events.reduce((groups, event) => {
            const date = new Date(event.event_date);
            const dateStr = date.toLocaleDateString('default', { 
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            
            if (!groups[dateStr]) {
                groups[dateStr] = [];
            }
            groups[dateStr].push(event);
            return groups;
        }, {});

        // Sort dates from newest to oldest
        return Object.fromEntries(
            Object.entries(grouped).sort((a, b) => 
                new Date(b[0]) - new Date(a[0])
            )
        );
    };

    const getFilteredEvents = () => {
        return events.filter(event => 
            event.event_name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    };

    return (
        <>
            <BackButton />
            <div style={{ height: '100%', overflow: 'auto', padding: '16px' }}>
                <Typography variant="h4" sx={{ mb: 4 }}>Archive</Typography>
                
                <Box sx={{ 
                    mb: 3,
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'white',
                    zIndex: 1000,
                    padding: '16px 0'
                }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Search events..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                        }}
                    />
                </Box>

                {getFilteredEvents().length === 0 ? (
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
                    <Box sx={{ maxWidth: '1200px', margin: '0 auto' }}>
                        {Object.entries(groupEventsByDate(getFilteredEvents())).map(([dateStr, dateEvents]) => (
                            <Accordion key={dateStr} defaultExpanded sx={{ mb: 2 }}>
                                <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    sx={{ 
                                        backgroundColor: 'primary.main',
                                        color: 'primary.contrastText',
                                        '&:hover': { backgroundColor: 'primary.dark' }
                                    }}
                                >
                                    <Typography variant="h6">{dateStr}</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Grid container spacing={3}>
                                        {dateEvents.map((event) => (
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
                                </AccordionDetails>
                            </Accordion>
                        ))}
                    </Box>
                )}
            </div>
        </>
    );
};

export default ClubEvents;