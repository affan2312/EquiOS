import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ContentContainer, PageWrapper } from '../../components/GlobalContainer';
import { Box, Typography, Card, CardMedia, CardContent, Grid, Accordion, AccordionSummary, AccordionDetails, TextField, InputAdornment } from '@mui/material';
import { getPastEvents } from '../../utils/apiServices';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';

const Archive = () => {
    const [events, setEvents] = useState([]);
    const [categorizedEvents, setCategorizedEvents] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        getPastEvents().then((res) => {
            const eventData = res?.data?.data || [];
            setEvents(eventData);
            
            // Categorize events by exact date
            const categorized = eventData.reduce((acc, event) => {
                const date = new Date(event.event_date);
                const dateStr = date.toLocaleDateString('default', { 
                    day: 'numeric',
                    month: 'long', 
                    year: 'numeric' 
                });
                
                if (!acc[dateStr]) {
                    acc[dateStr] = [];
                }
                acc[dateStr].push(event);
                return acc;
            }, {});
            
            // Sort dates in descending order
            const sortedCategorized = Object.fromEntries(
                Object.entries(categorized).sort((a, b) => 
                    new Date(b[0]) - new Date(a[0])
                )
            );
            
            setCategorizedEvents(sortedCategorized);
        });
    }, []);

    // Add search filter function
    const filteredEvents = Object.entries(categorizedEvents).reduce((acc, [date, dateEvents]) => {
        const filteredDateEvents = dateEvents.filter(event =>
            event.event_name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        
        if (filteredDateEvents.length > 0) {
            acc[date] = filteredDateEvents;
        }
        return acc;
    }, {});

    const handleCardClick = (eventId) => {
        const event = events.find(e => e.id === eventId);
        navigate(`/archive/${eventId}`, {
            state: { videoUrl: event.event_video }
        });
    };

    return (
        <div style={{ height: '100%', overflow: 'auto', padding: '16px' }}>
            <Typography variant="h4" sx={{ mb: 4 }}>Archive</Typography>
            
            {/* Add search bar */}
            <Box sx={{ 
                width: '100%',
                mb: 3,
                position: 'sticky',
                top: 0,
                backgroundColor: 'white',
                zIndex: 1000,
                paddingY: 2
            }}>
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Search events..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        maxWidth: '600px',
                        margin: '0 auto',
                        display: 'block',
                        backgroundColor: 'white',
                    }}
                />
            </Box>

            {Object.keys(filteredEvents).length === 0 ? (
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
                    {Object.entries(filteredEvents).map(([date, dateEvents]) => (
                        <Accordion key={date} defaultExpanded sx={{ mb: 2 }}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{ 
                                    backgroundColor: 'primary.main',
                                    color: 'primary.contrastText',
                                    '&:hover': { backgroundColor: 'primary.dark' }
                                }}
                            >
                                <Typography variant="h6">{date}</Typography>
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
    );
};

export default Archive;