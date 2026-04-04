import { getClubs, createClub, uploadImage, updateClub,deleteClub } from '../../Utils/apiServices';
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
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import ConfirmDialog from '../../Components/ConfirmDialog';

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [filteredClubs, setFilteredClubs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [newClub, setNewClub] = useState({
    name: '',
    location: '',
    image: '',
    id: '',
    website: '',
    email: '',
    about: '',
    champion_available: false
  });
  const [editingClub, setEditingClub] = useState(null);
  const [deleteClubId, setDeleteClubId] = useState(null);
  const [deleteClubDialogOpen, setDeleteClubDialogOpen] = useState(false);
  const [deleteClubLoading, setDeleteClubLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getClubs().then((response) => {
      setClubs(response.data.data);
      setFilteredClubs(response.data.data);
    });
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const response = await uploadImage(formData);
        if (editingClub) {
          setEditingClub({
            ...editingClub,
            image: response.data.file[0]
          });
        } else {
          setNewClub({
            ...newClub,
            image: response.data.file[0]
          });
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    }
  };

  const handleChange = (e) => {
    const value = e.target.name === 'club_id' ? Number(e.target.value) : 
                  e.target.name === 'champion_available' ? e.target.checked : 
                  e.target.value;
    setNewClub({
      ...newClub,
      [e.target.name]: value
    });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        name: newClub.name,
        location: newClub.location,
        image: newClub.image,
        website: newClub.website,
        email: newClub.email,
        about: newClub.about,
        champion_available: newClub.champion_available
      };
      const response = await createClub(payload);
      setClubs([...clubs, response.data.data]);
      handleClose();
      setNewClub({
        name: '',
        location: '',
        image: '',
        website: '',
        email: '',
        about: '',
        champion_available: false
      });
    } catch (error) {
      console.error('Error creating club:', error);
    }
  };

  const handleClubClick = (clubId,champion_available) => {
    navigate(`/clubs/${clubId}/${champion_available}`);
  };

  const handleEditClick = (club) => {
    setEditingClub({
      id: club.id,
      name: club.name,
      location: club.location,
      image: club.image || '',
      website: club.website || '',
      email: club.email || '',
      about: club.about || '',
      champion_available: club.champion_available || club.campion_available || false,
      isEditing: true
    });
  };

  const handleEditChange = (e) => {
    console.log(e.target.name,'12');
    const value = e.target.name === 'champion_available' ? e.target.checked : e.target.value;
    setEditingClub({
      ...editingClub,
      [e.target.name]: value
    });
  };

  const handleEditCancel = () => {
    setEditingClub(null);
  };

  const handleEditSubmit = async (clubId) => {
    try {
      const payload = {
        id: clubId,
        name: editingClub.name,
        location: editingClub.location,
        image: editingClub.image,
        website: editingClub.website,
        email: editingClub.email,
        about: editingClub.about,
        champion_available: editingClub.champion_available
      };
      const response = await updateClub(payload);
      
      setClubs(clubs.map(club => {
        if (club.id === clubId) {
          return {
            ...club,
            ...response.data.data
          };
        }
        return club;
      }));
      
      setEditingClub(null);
    } catch (error) {
      console.error('Error updating club:', error);
    }
  };

  const openDeleteClubConfirm = (clubId) => {
    setDeleteClubId(clubId);
    setDeleteClubDialogOpen(true);
  };

  const closeDeleteClubConfirm = () => {
    if (deleteClubLoading) return;
    setDeleteClubDialogOpen(false);
    setDeleteClubId(null);
  };

  const confirmDeleteClub = async () => {
    if (deleteClubId == null) return;
    setDeleteClubLoading(true);
    try {
      await deleteClub({ id: deleteClubId });
      setClubs(clubs.filter(club => club.id !== deleteClubId));
      setDeleteClubDialogOpen(false);
      setDeleteClubId(null);
    } catch (error) {
      console.error('Error deleting club:', error);
    } finally {
      setDeleteClubLoading(false);
    }
  };

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = clubs.filter(club => 
      (club.name?.toLowerCase() || '').includes(term) ||
      (club.location?.toLowerCase() || '').includes(term)
    );
    
    setFilteredClubs(filtered);
  };

  return (
    <Box sx={{ p: 3 }}>
      <ConfirmDialog
        open={deleteClubDialogOpen}
        title="Delete club"
        message="Are you sure you want to delete this club? This action cannot be undone."
        confirmLabel="Delete"
        onCancel={closeDeleteClubConfirm}
        onConfirm={confirmDeleteClub}
        loading={deleteClubLoading}
      />
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <TextField
          placeholder="Search clubs..."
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
            name="website"
            label="Website"
            fullWidth
            margin="dense"
            value={newClub.website}
            onChange={handleChange}
          />
          <TextField
            name="email"
            label="Email"
            fullWidth
            margin="dense"
            value={newClub.email}
            onChange={handleChange}
          />
          <TextField
            name="about"
            label="About"
            fullWidth
            margin="dense"
            multiline
            rows={4}
            value={newClub.about}
            onChange={handleChange}
          />
          <FormControlLabel
            control={
              <Checkbox
                name="champion_available"
                checked={newClub.champion_available}
                onChange={handleChange}
              />
            }
            label="Champion Available"
            sx={{ mt: 1 }}
          />
          <div style={{ marginTop: 16 }}>
            <input
              type="file"
              onChange={handleImageChange}
              style={{ display: 'none' }}
              id="create-image-upload"
            />
            <label htmlFor="create-image-upload">
              <Button
                component="span"
                variant="outlined"
                fullWidth
              >
                Upload Image
              </Button>
            </label>
            {newClub.image && (
              <Box mt={2}>
                <img 
                  src={newClub.image} 
                  alt="New Club"
                  style={{ height: 100 }}
                />
              </Box>
            )}
          </div>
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
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Website</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>About</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Champion Available</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Image</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredClubs.map((club) => (
              <TableRow
                key={club.id}
                sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
              >
                <TableCell>{club.id}</TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <TextField
                      name="name"
                      value={editingClub?.name}
                      onChange={handleEditChange}
                      size="small"
                    />
                  ) : (
                    <span
                      onClick={() => handleClubClick(club.id,club.campion_available)}
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {club.name}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <TextField
                      name="location"
                      value={editingClub?.location}
                      onChange={handleEditChange}
                      size="small"
                    />
                  ) : (
                    club.location
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <TextField
                      name="website"
                      value={editingClub?.website}
                      onChange={handleEditChange}
                      size="small"
                    />
                  ) : (
                    <a href={club.website} target="_blank" rel="noopener noreferrer">
                      {club.website}
                    </a>
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <TextField
                      name="email"
                      value={editingClub?.email}
                      onChange={handleEditChange}
                      size="small"
                    />
                  ) : (
                    <a href={`mailto:${club.email}`}>{club.email}</a>
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <TextField
                      name="about"
                      value={editingClub?.about}
                      onChange={handleEditChange}
                      size="small"
                      multiline
                      rows={2}
                    />
                  ) : (
                    <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {club.about}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <Checkbox
                      name="champion_available"
                      checked={editingClub?.champion_available}
                      onChange={handleEditChange}
                    />
                  ) : (
                    (club.champion_available || club.campion_available) ? 'Yes' : 'No'
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <div>
                      <input
                        type="file"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                        id={`image-upload-${club.id}`}
                      />
                      <label htmlFor={`image-upload-${club.id}`}>
                        <Button
                          component="span"
                          variant="outlined"
                          size="small"
                          sx={{ mr: 1 }}
                        >
                          Upload Image
                        </Button>
                      </label>
                      {editingClub?.image && (
                        <img 
                          src={editingClub.image} 
                          alt="Club"
                          style={{ height: 50, marginLeft: 10 }}
                        />
                      )}
                    </div>
                  ) : (
                    club?.image && (
                      <img 
                        src={club.image} 
                        alt="Club"
                        style={{ height: 50 }}
                      />
                    )
                  )}
                </TableCell>
                <TableCell>
                  {editingClub?.id === club.id ? (
                    <>
                      <Button 
                        key="edit-save"
                        onClick={() => handleEditSubmit(club.id)} 
                        size="small"
                        sx={{ mr: 1 }}
                      >
                        Save
                      </Button>
                      <Button 
                        key="edit-cancel"
                        onClick={handleEditCancel} 
                        size="small"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        onClick={() => handleEditClick(club)} 
                        size="small"
                        sx={{ mr: 1 }}
                      >
                        Edit
                      </Button>
                      <IconButton 
                        onClick={() => openDeleteClubConfirm(club.id)}
                        size="small"
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Clubs;