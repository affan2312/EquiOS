import { getRiders,createRider,uploadImage,updateRider, deleteRider, DeleteUser, deleteUserandUpdate } from "../../Utils/apiServices";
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
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Snackbar,
  Alert,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import './Riders.css';
import { useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { calculateAge } from "../../Utils/helper";

/** API may send boolean, 0/1, or string "true"/"false"; also support camelCase key. */
function parseSessionalPass(value) {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1') return true;
    if (v === 'false' || v === '0' || v === '') return false;
  }
  return false;
}

function getSessionalPassFromRider(rider) {
  if (!rider || typeof rider !== 'object') return false;
  const raw =
    rider.as_sessional_pass ??
    rider.as_session_pass ??
    rider.asSessionalPass;
  return parseSessionalPass(raw);
}

// createRider

const Riders = () => {
  const [riders, setRiders] = useState([]);
  const [filteredRiders, setFilteredRiders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [newRider, setNewRider] = useState({
    name: null,
    user_id: null,
    dob: null,
    user_type: 'Rider',
    email: null,
    profile_picture: null,
    as_sessional_pass: false
  });
  const [convertToRelation, setConvertToRelation] = useState(false);
  const [relatedRiderId, setRelatedRiderId] = useState('');
  const [migrateDialogOpen, setMigrateDialogOpen] = useState(false);
  const [migrateData, setMigrateData] = useState({
    IdtoDelete: '',
    IdtoUpdate: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    getRiders().then((response) => {
      const list = response?.data?.data ?? response?.data;
      const rows = Array.isArray(list) ? list : [];
      setRiders(rows);
      setFilteredRiders(rows);
    });
  }, []);

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = riders.filter(rider => 
      (rider.name?.toLowerCase() || '').includes(term) ||
      (rider.user_id?.toLowerCase() || '').includes(term) ||
      (rider.email?.toLowerCase() || '').includes(term)
    );
    
    setFilteredRiders(filtered);
  };

  const handleEdit = (rider) => {
    setIsEditing(true);
    setConvertToRelation(false);
    setRelatedRiderId('');
    setNewRider({
      ...rider,
      dob: rider.dob ? new Date(rider.dob) : null,
      as_sessional_pass: getSessionalPassFromRider(rider)
    });
    handleOpen();
  };

  const handleDelete = (riderId, deleteCompleteUser) => {
    DeleteUser({ id: riderId, deleteCompleteUser }).then(() => {
      // Fetch fresh riders data after deletion
      return getRiders();
    })
    .then((response) => {
      const list = response?.data?.data ?? response?.data;
      const rows = Array.isArray(list) ? list : [];
      setRiders(rows);
      setFilteredRiders(rows);
      setSnackbar({
        open: true,
        message: `Rider successfully deleted ${deleteCompleteUser ? 'with' : 'without'} records`,
        severity: 'success'
      });
    })
    .catch((error) => {
      console.error('Error deleting rider:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting rider',
        severity: 'error'
      });
    });
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setIsEditing(false);
    setConvertToRelation(false);
    setRelatedRiderId('');
    setNewRider({
      name: '',
      user_id: '',
      dob: null,
      user_type: 'Rider',
      email: '',
      profile_picture: '',
      as_sessional_pass: false
    });
  };

  const handleChange = (e) => {
    setNewRider({
      ...newRider,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    const formData = new FormData();
    formData.append('file', file);
    const response = await uploadImage(formData);
    setNewRider({
      ...newRider,
      profile_picture: response.data.file[0]
    });
  };

  const handleSubmit = async () => {
    try {
      const riderData = {
        id: newRider.id,
        name: newRider.name,
        user_id: newRider.user_id,
        dob: newRider.dob,
        user_type: convertToRelation ? 'Rider_Relation' : newRider.user_type,
        email: newRider.email,
        profile_picture: newRider.profile_picture,
        related_rider_id: convertToRelation && relatedRiderId ? relatedRiderId : null
      };

      if (
        isEditing &&
        newRider.user_type === 'Rider' &&
        !convertToRelation
      ) {
        riderData.as_sessional_pass = !!newRider.as_sessional_pass;
      }

      if (isEditing) {
        await updateRider(riderData);
      } else {
        await createRider(riderData);
      }
      
      const updatedRiders = await getRiders();
      const list = updatedRiders?.data?.data ?? updatedRiders?.data;
      const rows = Array.isArray(list) ? list : [];
      setRiders(rows);
      setFilteredRiders((prev) => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return rows;
        return rows.filter((r) =>
          (r.name?.toLowerCase() || '').includes(term) ||
          (r.user_id?.toLowerCase() || '').includes(term) ||
          (r.email?.toLowerCase() || '').includes(term)
        );
      });
      handleClose();
    } catch (error) {
      console.error('Error saving rider:', error);
    }
  };

  const handleNameClick = (riderId) => {
    navigate(`/riders/details/${riderId}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleMigrateOpen = () => setMigrateDialogOpen(true);
  const handleMigrateClose = () => {
    setMigrateDialogOpen(false);
    setMigrateData({ IdtoDelete: '', IdtoUpdate: '' });
  };

  const handleMigrateChange = (e) => {
    setMigrateData({
      ...migrateData,
      [e.target.name]: e.target.value
    });
  };

  const handleMigrateSubmit = async () => {
    try {
      await deleteUserandUpdate(migrateData);
      setSnackbar({
        open: true,
        message: 'User migration completed successfully',
        severity: 'success'
      });
      handleMigrateClose();
      
      // Refresh riders data
      const updatedRiders = await getRiders();
      const list = updatedRiders?.data?.data ?? updatedRiders?.data;
      const rows = Array.isArray(list) ? list : [];
      setRiders(rows);
      setFilteredRiders(rows);
    } catch (error) {
      console.error('Error migrating user:', error);
      setSnackbar({
        open: true,
        message: 'Error migrating user',
        severity: 'error'
      });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <TextField
          placeholder="Search riders..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={handleSearch}
          sx={{ width: '300px' }}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button 
            variant="outlined" 
            onClick={handleMigrateOpen}
            color="secondary"
          >
            Migrate User Result
          </Button>
          <Button 
            variant="contained" 
            onClick={handleOpen}
          >
            Add New Rider
          </Button>
        </div>
      </div>

      <Dialog open={migrateDialogOpen} onClose={handleMigrateClose}>
        <DialogTitle>Migrate User Result</DialogTitle>
        <DialogContent>
          <TextField
            name="IdtoDelete"
            label="ID to Delete"
            fullWidth
            margin="dense"
            value={migrateData.IdtoDelete}
            onChange={handleMigrateChange}
            placeholder="Enter ID to delete"
          />
          <TextField
            name="IdtoUpdate"
            label="ID to Migrate"
            fullWidth
            margin="dense"
            value={migrateData.IdtoUpdate}
            onChange={handleMigrateChange}
            placeholder="Enter ID to migrate"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleMigrateClose}>Cancel</Button>
          <Button 
            onClick={handleMigrateSubmit} 
            variant="contained"
            color="secondary"
          >
            Migrate
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{isEditing ? 'Edit Rider' : 'Create New Rider'}</DialogTitle>
        <DialogContent>
          {isEditing && (
            <FormControl fullWidth margin="dense">
              <InputLabel>Convert To</InputLabel>
              <Select
                value={convertToRelation ? 'relation' : 'rider'}
                onChange={(e) => setConvertToRelation(e.target.value === 'relation')}
                label="Convert To"
              >
                <MenuItem value="rider">Keep as Rider</MenuItem>
                <MenuItem value="relation">Convert to Rider Relation</MenuItem>
              </Select>
            </FormControl>
          )}

          {convertToRelation && (
            <FormControl fullWidth margin="dense">
              <InputLabel>Related Rider</InputLabel>
              <Select
                value={relatedRiderId}
                onChange={(e) => setRelatedRiderId(e.target.value)}
                label="Related Rider"
              >
                <MenuItem value="">None</MenuItem>
                {riders
                  .filter(r => r.user_type === 'Rider' && r.id !== newRider.id)
                  .map(rider => (
                    <MenuItem key={rider.id} value={rider.id}>
                      {rider.name} ({rider.user_id})
                    </MenuItem>
                  ))
                }
              </Select>
            </FormControl>
          )}

          {isEditing && newRider.user_type === 'Rider' && !convertToRelation && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={parseSessionalPass(newRider.as_sessional_pass)}
                  onChange={(e) =>
                    setNewRider({
                      ...newRider,
                      as_sessional_pass: e.target.checked
                    })
                  }
                />
              }
              label="Sessional pass"
              sx={{ mt: 1, display: 'block' }}
            />
          )}

          <TextField
            name="user_id"
            label="User ID"
            fullWidth
            margin="dense"
            value={newRider.user_id}
            onChange={handleChange}
          />
          <TextField
            name="dob"
            label="Date of Birth"
            type="date"
            fullWidth
            margin="dense"
            value={newRider.dob ? new Date(newRider.dob).toISOString().split('T')[0] : ''}
            onChange={(e) => {
              setNewRider({
                ...newRider,
                dob: new Date(e.target.value)
              });
            }}
            InputLabelProps={{
              shrink: true,
            }}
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
          <Button 
            onClick={handleSubmit} 
            variant="contained"
          >
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date of Birth</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Profile Picture</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
              {/* <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell> */}
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sessional pass</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRiders.map((rider) => (
              <TableRow 
                key={rider.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{rider.id}</TableCell>
                <TableCell>{rider.user_id}</TableCell>
                <TableCell>
                  <Button
                    onClick={() => handleNameClick(rider.id)}
                    sx={{ textTransform: 'none', textAlign: 'left' }}
                  >
                    {rider.name}
                  </Button>
                </TableCell>
                <TableCell>
                  {rider.dob ? calculateAge(rider.dob) : ''}
                </TableCell>
                <TableCell>
                  <img 
                    src={rider.profile_picture} 
                    alt="Profile" 
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                </TableCell>
                <TableCell>{rider.email}</TableCell>
                <TableCell>{rider.user_type}</TableCell>
                <TableCell>
                  {getSessionalPassFromRider(rider) ? 'Yes' : 'No'}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(rider)} color="primary">
                    <EditIcon />
                  </IconButton>
                  <Button 
                    variant="contained" 
                    color="error" 
                    size="small"
                    onClick={() => handleDelete(rider.id, true)}
                    sx={{ mr: 1 }}
                  >
                    With Records
                  </Button>
                  <Button 
                    variant="contained" 
                    color="warning" 
                    size="small"
                    onClick={() => handleDelete(rider.id, false)}
                  >
                    Without Records
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Riders;
