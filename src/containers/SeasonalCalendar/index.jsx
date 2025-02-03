import { Box } from '@mui/material';
import React, { useState } from 'react';

const SeasonalCalendar = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  return (
    <Box sx={{ maxWidth: 540, margin: 'auto' }}>
     
    </Box>
  );
};

export default SeasonalCalendar;