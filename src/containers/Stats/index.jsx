import React, { useState } from 'react';
import { ContentContainer, PageWrapper } from '../../components/GlobalContainer';
import { Box, Tabs, Tab } from '@mui/material';
import HorseStats from './HorseStats';
import RiderStats from './RiderStats';

const Stats = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const tabs = [
        { label: 'Horse Stats', component: <HorseStats /> },
        { label: 'Rider Stats', component: <RiderStats /> }
    ];

    return (
        <Box>
            <Tabs value={value} onChange={handleChange}>
                <Tab label="Horse Stats" />
                <Tab label="Rider Stats" />
            </Tabs>
            {tabs[value].component}
        </Box>
    );
};

export default Stats;