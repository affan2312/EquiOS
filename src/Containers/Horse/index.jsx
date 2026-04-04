import { getHourse, createHourse,deleteHourse, updateHourse } from "../../Utils/apiServices";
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
import Snackbar from "../../Components/Snackbar";
import { useNavigate } from 'react-router-dom';
import { calculateAge } from "../../Utils/helper";
import ConfirmDialog from "../../Components/ConfirmDialog";

const Horse = () => {
  const navigate = useNavigate();
  const [horses, setHorses] = useState([]);
  const [filteredHorses, setFilteredHorses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    message: '',
    isOpen: false,
    type: 'success'
  });
  const [newHorse, setNewHorse] = useState({
    name: '',
    breed: '',
    dob: '',
    horse_id: '',
    gender: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [selectedHorse, setSelectedHorse] = useState(null);
  const [deleteHorseId, setDeleteHorseId] = useState(null);
  const [deleteHorseDialogOpen, setDeleteHorseDialogOpen] = useState(false);
  const [deleteHorseLoading, setDeleteHorseLoading] = useState(false);

  useEffect(() => {
    getHourse().then((response) => {
      setHorses(response.data.data);
      setFilteredHorses(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = horses.filter(horse => 
      (horse.name?.toLowerCase() || '').includes(term) ||
      (horse.breed?.toLowerCase() || '').includes(term) ||
      (horse.horse_id?.toLowerCase() || '').includes(term) ||
      (horse.gender?.toLowerCase() || '').includes(term)
    );
    
    setFilteredHorses(filtered);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setNewHorse({
      ...newHorse,
      [e.target.name]: value
    });
  };


  const handleGenderChange = (e) => {
    setNewHorse({
      ...newHorse,
      gender: e.target.value
    });
  };

  const handleEdit = (horse) => {
    setSelectedHorse(horse);
    setNewHorse(horse);
    setIsEditing(true);
    setOpen(true);
  };

  const openDeleteHorseConfirm = (id) => {
    setDeleteHorseId(id);
    setDeleteHorseDialogOpen(true);
  };

  const closeDeleteHorseConfirm = () => {
    if (deleteHorseLoading) return;
    setDeleteHorseDialogOpen(false);
    setDeleteHorseId(null);
  };

  const confirmDeleteHorse = async () => {
    if (deleteHorseId == null) return;
    setDeleteHorseLoading(true);
    try {
      const deletePayload = { id: deleteHorseId };
      const response = await deleteHourse(deletePayload);
      if (response.status === 200) {
        setSnackbar({
          message: 'Horse deleted successfully',
          isOpen: true,
          type: 'success'
        });
        setHorses(horses.filter(horse => horse.id !== deleteHorseId));
        setDeleteHorseDialogOpen(false);
        setDeleteHorseId(null);
      }
    } catch (error) {
      setSnackbar({
        message: 'Error deleting horse',
        isOpen: true,
        type: 'error'
      });
      console.error('Error deleting horse:', error);
    } finally {
      setDeleteHorseLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const payload = Object.entries(newHorse).reduce((acc, [key, value]) => {
        if (value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});

      if (isEditing) {
        const response = await updateHourse(selectedHorse.id, payload);
        if (response.data.success) {
          const refreshResponse = await getHourse();
          setHorses(refreshResponse.data.data);
          
          setSnackbar({
            message: 'Horse updated successfully',
            isOpen: true,
            type: 'success'
          });
          setIsEditing(false);
        }
      } else {
        const response = await createHourse(payload);
        if (response.status === 200) {
          setHorses(prevHorses => [...prevHorses, response.data.data]);
          setSnackbar({
            message: 'Horse created successfully',
            isOpen: true,
            type: 'success'
          });
        }
      }
      handleClose();
      setNewHorse({
        name: '',
        breed: '',
        dob: '',
        horse_id: '',
        gender: ''
      });
    } catch (error) {
      setSnackbar({
        message: 'Error saving horse',
        isOpen: true,
        type: 'error'
      });
      console.error('Error saving horse:', error);
    }
  };

  const handleNameClick = (horseId) => {
    navigate(`/horse/details/${horseId}`);
  };

  return (
    <Box sx={{ p: 3 }}>
      <ConfirmDialog
        open={deleteHorseDialogOpen}
        title="Delete horse"
        message="Are you sure you want to delete this horse? This action cannot be undone."
        confirmLabel="Delete"
        onCancel={closeDeleteHorseConfirm}
        onConfirm={confirmDeleteHorse}
        loading={deleteHorseLoading}
      />
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <TextField
          placeholder="Search horses..."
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
          Add New Horse
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{isEditing ? 'Edit Horse' : 'Create New Horse'}</DialogTitle>
        <DialogContent>
          <TextField
            name="name"
            label="Name"
            fullWidth
            margin="dense"
            value={newHorse.name}
            onChange={handleChange}
          />
          <TextField
            name="breed"
            label="Breed"
            fullWidth
            margin="dense"
            value={newHorse.breed}
            onChange={handleChange}
          />
          <TextField
            name="dob"
            label="Date of Birth"
            type="date"
            fullWidth
            margin="dense"
            value={newHorse.dob}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
          />
          <TextField
            name="horse_id"
            label="Horse ID"
            fullWidth
            margin="dense"
            value={newHorse.horse_id}
            onChange={handleChange}
          />
          <TextField
            select
            name="gender"
            label="Gender"
            fullWidth
            margin="dense"
            value={newHorse.gender}
            onChange={handleGenderChange}
            SelectProps={{
              native: true,
            }}
          >
            <option value="">Select Gender</option>
            <option value="stallion">Stallion</option>
            <option value="gelded">Gelded</option>
            <option value="mare">Mare</option>
          </TextField>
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
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Horse ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Breed</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Age</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Gender</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredHorses.map((horse) => (
              <TableRow 
                key={horse.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{horse.id}</TableCell>
                <TableCell>{horse.horse_id}</TableCell>
                <TableCell>
                  <Button
                    onClick={() => handleNameClick(horse.id)}
                    sx={{ textTransform: 'none', textAlign: 'left' }}
                  >
                    {horse.name}
                  </Button>
                </TableCell>
                <TableCell>{horse.breed}</TableCell>
                <TableCell>
                  {calculateAge(horse.dob)}
                </TableCell>
                <TableCell>{horse.gender}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(horse)} color="primary">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => openDeleteHorseConfirm(horse.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Snackbar 
        message={snackbar.message}
        isOpen={snackbar.isOpen}
        type={snackbar.type}
      />
    </Box>
  );
};

export default Horse;