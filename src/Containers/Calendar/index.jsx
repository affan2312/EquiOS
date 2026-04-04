import {  updateCalendar,deleteCalendar } from '../../Utils/apiServices';
import { useState, useEffect } from "react";
import {
  Table,
  TableBody, 
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent, 
  DialogActions,
  TextField
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { getCalendar, createCalendar } from '../../Utils/apiServices';
import ConfirmDialog from '../../Components/ConfirmDialog';

const Calendar = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    date: '',
    title: '',
    description: '',
    venue: ''
  });
  const [deleteCalendarConfirmOpen, setDeleteCalendarConfirmOpen] = useState(false);
  const [deleteCalendarLoading, setDeleteCalendarLoading] = useState(false);

  useEffect(() => {
    getCalendar().then((response) => {
      setEvents(response.data.data);
      setFilteredEvents(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleEditOpen = (event) => {
    setSelectedEvent(event);
    setEditOpen(true);
  };

  const handleEditClose = () => {
    setEditOpen(false);
    setSelectedEvent(null);
    setDeleteCalendarConfirmOpen(false);
  };

  const handleEditSubmit = async () => {
    try {
      const response = await updateCalendar(selectedEvent);
      if (response.data.success) {
        setEvents(events.map(event => 
          event.id === selectedEvent.id ? selectedEvent : event
        ));
        handleEditClose();
      }
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleEditChange = (e) => {
    setSelectedEvent({
      ...selectedEvent,
      [e.target.name]: e.target.value
    });
  };

  const handleChange = (e) => {
    setNewEvent({
      ...newEvent,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createCalendar(newEvent);
      setEvents([...events, response.data.data]);
      handleClose();
      setNewEvent({
        date: '',
        title: '',
        description: '',
        venue: ''
      });
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const openDeleteCalendarConfirm = () => {
    if (!selectedEvent?.id) return;
    setDeleteCalendarConfirmOpen(true);
  };

  const closeDeleteCalendarConfirm = () => {
    if (deleteCalendarLoading) return;
    setDeleteCalendarConfirmOpen(false);
  };

  const confirmDeleteCalendar = async () => {
    if (!selectedEvent?.id) return;
    setDeleteCalendarLoading(true);
    try {
      const response = await deleteCalendar(selectedEvent.id);
      if (response.data.success) {
        setEvents(events.filter(event => event.id !== selectedEvent.id));
        setDeleteCalendarConfirmOpen(false);
        handleEditClose();
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    } finally {
      setDeleteCalendarLoading(false);
    }
  };

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = events.filter(event => 
      event.title.toLowerCase().includes(term) ||
      event.description.toLowerCase().includes(term) ||
      event.venue.toLowerCase().includes(term) ||
      event.date.toLowerCase().includes(term)
    );
    
    setFilteredEvents(filtered);
  };

  return (
    <Box sx={{ p: 3 }}>
      <ConfirmDialog
        open={deleteCalendarConfirmOpen}
        title="Delete calendar event"
        message="Are you sure you want to delete this event? This action cannot be undone."
        confirmLabel="Delete"
        onCancel={closeDeleteCalendarConfirm}
        onConfirm={confirmDeleteCalendar}
        loading={deleteCalendarLoading}
      />
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <TextField
          placeholder="Search events..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={handleSearch}
          sx={{ width: '300px' }}
        />
        <Button 
          variant="contained"
          onClick={handleOpen}
        >
          Add New Event
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create New Event</DialogTitle>
        <DialogContent>
          <TextField
            name="date"
            label="Date"
            type="date"
            fullWidth
            margin="dense"
            value={newEvent.date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            name="title"
            label="Title"
            fullWidth
            margin="dense"
            value={newEvent.title}
            onChange={handleChange}
          />
          <TextField
            name="description"
            label="Description"
            fullWidth
            margin="dense"
            multiline
            rows={4}
            value={newEvent.description}
            onChange={handleChange}
          />
          <TextField
            name="venue"
            label="Venue"
            fullWidth
            margin="dense"
            value={newEvent.venue}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editOpen} onClose={handleEditClose}>
        <DialogTitle>Edit Event</DialogTitle>
        <DialogContent>
          <TextField
            name="date"
            label="Date"
            type="date"
            fullWidth
            margin="dense"
            value={selectedEvent?.date || ''}
            onChange={handleEditChange}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            name="title"
            label="Title"
            fullWidth
            margin="dense"
            value={selectedEvent?.title || ''}
            onChange={handleEditChange}
          />
          <TextField
            name="description"
            label="Description"
            fullWidth
            margin="dense"
            multiline
            rows={4}
            value={selectedEvent?.description || ''}
            onChange={handleEditChange}
          />
          <TextField
            name="venue"
            label="Venue"
            fullWidth
            margin="dense"
            value={selectedEvent?.venue || ''}
            onChange={handleEditChange}
          />
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={openDeleteCalendarConfirm} 
            variant="contained" 
            color="error"
          >
            Delete
          </Button>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Title</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Description</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Venue</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredEvents.map((event) => (
              <TableRow
                key={event.id}
                sx={{ 
                  '&:nth-of-type(odd)': { backgroundColor: 'action.hover' },
                  cursor: 'pointer'
                }}
                onClick={() => handleEditOpen(event)}
              >
                <TableCell>{event.id}</TableCell>
                <TableCell>{event.date}</TableCell>
                <TableCell>{event.title}</TableCell>
                <TableCell>{event.description}</TableCell>
                <TableCell>{event.venue}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Calendar;