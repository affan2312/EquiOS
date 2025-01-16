import { getClubs, createClub } from '../../Utils/apiServices';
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

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [open, setOpen] = useState(false);
  const [newClub, setNewClub] = useState({
    name: '',
    location: '',
    image: ''
  });

  useEffect(() => {
    getClubs().then((response) => {
      setClubs(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    const value = e.target.name === 'club_id' ? Number(e.target.value) : e.target.value;
    setNewClub({
      ...newClub,
      [e.target.name]: value
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createClub(newClub);
      setClubs([...clubs, response.data.data]);
      handleClose();
      setNewClub({
        event_name: '',
        start_date: null,
        end_date: null,
        start_time: null,
        end_time: null,
        event_video: null,
        club_id: ''
      });
    } catch (error) {
      console.error('Error creating club:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <div className="button-container">
        <Button 
          variant="contained"
          onClick={handleOpen}
        >
          Add New Club
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create New Club</DialogTitle>
        <DialogContent>
          <TextField
            name="name"
            label="Club Name"
            fullWidth
            margin="dense"
            value={newClub.name}
            onChange={handleChange}
          />
          <TextField
            name="location"
            label="Location"
            fullWidth
            margin="dense"
            value={newClub.location}
            onChange={handleChange}
          />
          <TextField
            name="image"
            label="Image URL"
            fullWidth
            margin="dense"
            value={newClub.image}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Club Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Location</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Image</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clubs.map((club) => (
              <TableRow
                key={club.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{club.id}</TableCell>
                <TableCell>{club.name}</TableCell>
                <TableCell>{club.location}</TableCell>
                <TableCell>{club.image}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Clubs;