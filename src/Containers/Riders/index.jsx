import { getRiders,createRider,uploadImage } from "../../Utils/apiServices";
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
  IconButton,
} from '@mui/material';
import './Riders.css';
import { useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

// createRider

const Riders = () => {
  const [riders, setRiders] = useState([]);
  const [open, setOpen] = useState(false);
  const [newRider, setNewRider] = useState({
    name: '',
    user_id: '',
    age: '',
    user_type: 'Rider',
    email: '',
    profile_picture: ''
  });
  const navigate = useNavigate();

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

  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    const formData = new FormData();
    formData.append('pdf', file);
    const response = await uploadImage(formData);
    setNewRider({
      ...newRider,
      profile_picture: response.data.file[0]
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createRider(newRider);
      setRiders([...riders, response.data.data]);
      handleClose();
      setNewRider({
        name: '',
        user_id: '',
        age: '',
        user_type: 'Rider',
        email: '',
        profile_picture: ''
      });
    } catch (error) {
      console.error('Error creating rider:', error);
    }
  };

  const handleNameClick = (riderId) => {
    navigate(`/riders/details/${riderId}`);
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
            name="user_id"
            label="User ID"
            fullWidth
            margin="dense"
            value={newRider.user_id}
            onChange={handleChange}
          />
          <TextField
            name="age"
            label="Age"
            type="number"
            fullWidth
            margin="dense"
            value={newRider.age}
            onChange={handleChange}
          />
          <TextField
            name="name"
            label="Name"
            fullWidth
            margin="dense"
            value={newRider.name}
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
            name="profile_picture"
            label="Profile Picture URL"
            fullWidth
            margin="dense"
            type="file"
            onChange={handleImageChange}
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
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Age</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Profile Picture</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {riders.map((rider) => (
              <TableRow 
                key={rider.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{rider.id}</TableCell>
                <TableCell>
                  <Button
                    onClick={() => handleNameClick(rider.id)}
                    sx={{ textTransform: 'none', textAlign: 'left' }}
                  >
                    {rider.name}
                  </Button>
                </TableCell>
                <TableCell>{rider.age}</TableCell>
                <TableCell>
                  <img 
                    src={rider.profile_picture} 
                    alt="Profile" 
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                </TableCell>
                <TableCell>{rider.email}</TableCell>
                <TableCell>{rider.user_type}</TableCell>
                {/* <TableCell>
                  <IconButton onClick={() => handleEdit(rider)} color="primary">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(rider.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell> */}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Riders;
