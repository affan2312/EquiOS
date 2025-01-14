import { getRiders,createRider } from "../../Utils/apiServices";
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
  TextField,
} from '@mui/material';
import './Riders.css';

// createRider

const Riders = () => {
  const [riders, setRiders] = useState([]);
  const [open, setOpen] = useState(false);
  const [newRider, setNewRider] = useState({
    username: '',
    password: '',
    user_type: 'Rider',
    email: '',
    phone_number: '',
    profile_picture: ''
  });

  useEffect(() => {
    getRiders().then((response) => {
      setRiders(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    setNewRider({
      ...newRider,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createRider(newRider);
      setRiders([...riders, response.data.data]);
      handleClose();
      setNewRider({
        username: '',
        password: '',
        user_type: 'Rider',
        email: '',
        phone_number: '',
        profile_picture: ''
      });
    } catch (error) {
      console.error('Error creating rider:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <div className="button-container">
        <Button 
          variant="contained" 
          onClick={handleOpen}
        >
          Add New Rider
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create New Rider</DialogTitle>
        <DialogContent>
          <TextField
            name="username"
            label="Username"
            fullWidth
            margin="dense"
            value={newRider.username}
            onChange={handleChange}
          />
          <TextField
            name="password"
            label="Password"
            type="password"
            fullWidth
            margin="dense"
            value={newRider.password}
            onChange={handleChange}
          />
          <TextField
            name="email"
            label="Email"
            fullWidth
            margin="dense"
            value={newRider.email}
            onChange={handleChange}
          />
          <TextField
            name="phone_number"
            label="Phone Number"
            fullWidth
            margin="dense"
            value={newRider.phone_number}
            onChange={handleChange}
          />
          <TextField
            name="profile_picture"
            label="Profile Picture URL"
            fullWidth
            margin="dense"
            value={newRider.profile_picture}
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
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Username</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Phone Number</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {riders.map((rider) => (
              <TableRow 
                key={rider.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{rider.id}</TableCell>
                <TableCell>{rider.username}</TableCell>
                <TableCell>{rider.email}</TableCell>
                <TableCell>{rider.user_type}</TableCell>
                <TableCell>{rider.phone_number || 'N/A'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Riders;
