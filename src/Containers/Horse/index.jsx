import { getHourse, createHourse } from "../../Utils/apiServices";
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

const Horse = () => {
  const [horses, setHorses] = useState([]);
  const [open, setOpen] = useState(false);
  const [newHorse, setNewHorse] = useState({
    name: '',
    breed: '',
    age: '',
    gender: true
  });

  useEffect(() => {
    getHourse().then((response) => {
      setHorses(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    const value = e.target.name === 'age' ? Number(e.target.value) : e.target.value;
    setNewHorse({
      ...newHorse,
      [e.target.name]: value
    });
  };

  const handleGenderChange = (e) => {
    setNewHorse({
      ...newHorse,
      gender: e.target.value === 'true'
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createHourse(newHorse);
      setHorses([...horses, response.data.data]);
      handleClose();
      setNewHorse({
        name: '',
        breed: '',
        age: '',
        gender: true
      });
    } catch (error) {
      console.error('Error creating horse:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <div className="button-container">
        <Button 
          variant="contained" 
          onClick={handleOpen}
        >
          Add New Horse
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create New Horse</DialogTitle>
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
            name="age"
            label="Age"
            type="number"
            fullWidth
            margin="dense"
            value={newHorse.age}
            onChange={handleChange}
          />
          <TextField
            select
            name="gender"
            label="Gender"
            fullWidth
            margin="dense"
            value={newHorse.gender.toString()}
            onChange={handleGenderChange}
            SelectProps={{
              native: true,
            }}
          >
            <option value="true">Male</option>
            <option value="false">Female</option>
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
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Breed</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Age</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Gender</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {horses.map((horse) => (
              <TableRow 
                key={horse.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{horse.id}</TableCell>
                <TableCell>{horse.name}</TableCell>
                <TableCell>{horse.breed}</TableCell>
                <TableCell>{horse.age}</TableCell>
                <TableCell>{horse.gender ? 'Male' : 'Female'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Horse;