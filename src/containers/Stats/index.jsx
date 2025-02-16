import React, { useState } from 'react';
import { ContentContainer, PageWrapper } from '../../components/GlobalContainer';
import { Box, Tabs, Tab, useTheme, useMediaQuery } from '@mui/material';
import HorseStats from './HorseStats';
import RiderStats from './RiderStats';

const Stats = () => {
    const [value, setValue] = useState(0);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const tabs = [
        { label: 'Horse Stats', component: <HorseStats /> },
        { label: 'Rider Stats', component: <RiderStats /> }
    ];

    return (
        <Box>
            <Box sx={{ 
                width: '100%',
                mb: 2,
                ...(isMobile && {
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'white',
                    zIndex: 1000,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                })
            }}>
                <Tabs 
                    value={value} 
                    onChange={handleChange}
                    variant={isMobile ? "fullWidth" : "standard"}
                    sx={{
                        '& .MuiTab-root': {
                            fontSize: isMobile ? '14px' : '16px',
                            padding: isMobile ? '10px' : '12px 16px',
                        }
                    }}
                >
                    <Tab label="Horse Stats" />
                    <Tab label="Rider Stats" />
                </Tabs>
            </Box>
            {tabs[value].component}
        </Box>
    );
};

export default Stats;