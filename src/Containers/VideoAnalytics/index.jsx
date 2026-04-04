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
  Snackbar,
  Alert,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { 
  getAllVideoAnalytics, 
  createVideoAnalytics, 
  getVideoAnalyticsByUser,
  deleteVideoAnalytics
} from "../../Utils/apiServices";
import ConfirmDialog from "../../Components/ConfirmDialog";

const VideoAnalytics = () => {
  const [videoAnalytics, setVideoAnalytics] = useState([]);
  const [filteredAnalytics, setFilteredAnalytics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAnalyticId, setSelectedAnalyticId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [newAnalytic, setNewAnalytic] = useState({
    user_id: '',
    ai_response: '',
    video_url: ''
  });

  useEffect(() => {
    fetchAllAnalytics();
  }, []);

  const fetchAllAnalytics = () => {
    getAllVideoAnalytics().then((response) => {
      if (response.data.success) {
        setVideoAnalytics(response.data.data);
        setFilteredAnalytics(response.data.data);
      }
    }).catch((error) => {
      console.error('Error fetching video analytics:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching video analytics',
        severity: 'error'
      });
    });
  };

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = videoAnalytics.filter(analytic => 
      (analytic.user_id?.toLowerCase() || '').includes(term) ||
      (analytic.ai_response?.toLowerCase() || '').includes(term) ||
      (analytic.video_url?.toLowerCase() || '').includes(term)
    );
    
    setFilteredAnalytics(filtered);
  };

  const handleOpen = () => setOpen(true);
  
  const handleClose = () => {
    setOpen(false);
    setNewAnalytic({
      user_id: '',
      ai_response: '',
      video_url: ''
    });
  };

  const handleChange = (e) => {
    setNewAnalytic({
      ...newAnalytic,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      const response = await createVideoAnalytics(newAnalytic);
      
      if (response.data.success) {
        setSnackbar({
          open: true,
          message: 'Video analytics created successfully',
          severity: 'success'
        });
        fetchAllAnalytics();
        handleClose();
      }
    } catch (error) {
      console.error('Error creating video analytics:', error);
      setSnackbar({
        open: true,
        message: 'Error creating video analytics',
        severity: 'error'
      });
    }
  };

  const handleSearchByUser = async () => {
    if (!searchTerm) {
      setSnackbar({
        open: true,
        message: 'Please enter a user ID to search',
        severity: 'warning'
      });
      return;
    }
    
    try {
      const response = await getVideoAnalyticsByUser(searchTerm);
      if (response.data.success) {
        setFilteredAnalytics(response.data.data);
        setSnackbar({
          open: true,
          message: `Found ${response.data.data.length} records for user`,
          severity: 'success'
        });
      }
    } catch (error) {
      console.error('Error searching by user:', error);
      setSnackbar({
        open: true,
        message: 'Error searching by user',
        severity: 'error'
      });
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setFilteredAnalytics(videoAnalytics);
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleDeleteClick = (id) => {
    setSelectedAnalyticId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteClose = () => {
    if (deleteLoading) return;
    setDeleteDialogOpen(false);
    setSelectedAnalyticId(null);
  };

  const handleDeleteConfirm = async () => {
    if (selectedAnalyticId == null) return;
    setDeleteLoading(true);
    try {
      await deleteVideoAnalytics(selectedAnalyticId);
      setSnackbar({
        open: true,
        message: 'Video analytics deleted successfully',
        severity: 'success'
      });
      fetchAllAnalytics();
      setDeleteDialogOpen(false);
      setSelectedAnalyticId(null);
    } catch (error) {
      console.error('Error deleting video analytics:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting video analytics',
        severity: 'error'
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString();
  };

  return (
    <Box sx={{ p: 3 }}>
      <h1 style={{ marginBottom: '20px' }}>Video Analytics</h1>
      
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <TextField
            placeholder="Search by User ID..."
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={handleSearch}
            sx={{ width: '300px' }}
          />
          <Button 
            variant="outlined" 
            onClick={handleSearchByUser}
            size="small"
          >
            Search User
          </Button>
          <Button 
            variant="outlined" 
            onClick={handleClearSearch}
            size="small"
            color="secondary"
          >
            Clear
          </Button>
        </div>
        <Button 
          variant="contained" 
          onClick={handleOpen}
        >
          Add Video Analytics
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create Video Analytics</DialogTitle>
        <DialogContent>
          <TextField
            name="user_id"
            label="User ID"
            fullWidth
            margin="dense"
            value={newAnalytic.user_id}
            onChange={handleChange}
            required
          />
          <TextField
            name="ai_response"
            label="AI Response"
            fullWidth
            margin="dense"
            multiline
            rows={4}
            value={newAnalytic.ai_response}
            onChange={handleChange}
            required
          />
          <TextField
            name="video_url"
            label="Video URL"
            fullWidth
            margin="dense"
            value={newAnalytic.video_url}
            onChange={handleChange}
            placeholder="https://..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={!newAnalytic.user_id || !newAnalytic.ai_response}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirm delete"
        message="Are you sure you want to delete this video analytics record?"
        confirmLabel="Delete"
        onCancel={handleDeleteClose}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
      />

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>AI Response</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Video URL</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Created At</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Updated At</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAnalytics.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  No video analytics found
                </TableCell>
              </TableRow>
            ) : (
              filteredAnalytics.map((analytic) => (
                <TableRow 
                  key={analytic.id}
                  sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
                >
                  <TableCell>{analytic.id}</TableCell>
                  <TableCell>{analytic.user_id}</TableCell>
                  <TableCell>
                    <div style={{ 
                      maxWidth: '300px', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {analytic.ai_response}
                    </div>
                  </TableCell>
                  <TableCell>
                    {analytic.video_url ? (
                      <a 
                        href={analytic.video_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ color: '#1976d2', textDecoration: 'none' }}
                      >
                        View Video
                      </a>
                    ) : (
                      <span style={{ color: '#999' }}>No video</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(analytic.created_at)}</TableCell>
                  <TableCell>{formatDate(analytic.updated_at)}</TableCell>
                  <TableCell>
                    <IconButton 
                      onClick={() => handleDeleteClick(analytic.id)} 
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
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

export default VideoAnalytics;

