import { getAllUsers, deleteRider, updateUserRole, updateRider, uploadImage } from '../../Utils/apiServices';
import { useState, useEffect } from 'react';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Paper,
    Box,
    TextField,
    IconButton,
    Snackbar,
    Alert,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/Edit';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import ConfirmDialog from '../../Components/ConfirmDialog';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editUser, setEditUser] = useState({
        id: '',
        name: '',
        user_id: '',
        dob: null,
        user_type: '',
        email: '',
        profile_picture: ''
    });
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [deleteUserId, setDeleteUserId] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({
            open: true,
            message,
            severity,
        });
    };

    const fetchUsers = async () => {
        setPageLoading(true);
        try {
            const res = await getAllUsers();
            setUsers(res.data.data);
            setFilteredUsers(res.data.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            showSnackbar('Error fetching users', 'error');
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const openDeleteUserConfirm = (userId) => {
        setDeleteUserId(userId);
        setDeleteDialogOpen(true);
    };

    const closeDeleteUserConfirm = () => {
        if (loading) return;
        setDeleteDialogOpen(false);
        setDeleteUserId(null);
    };

    const confirmDeleteUser = async () => {
        if (deleteUserId == null) return;
        setLoading(true);
        try {
            await deleteRider(deleteUserId);
            showSnackbar('User deleted successfully');
            setDeleteDialogOpen(false);
            setDeleteUserId(null);
            fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            showSnackbar('Error deleting user', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (event) => {
        const term = event.target.value.toLowerCase();
        setSearchTerm(term);
        
        const filtered = users.filter(user => 
            (user.name?.toLowerCase() || '').includes(term) ||
            (user.user_id?.toLowerCase() || '').includes(term) ||
            (user.email?.toLowerCase() || '').includes(term) ||
            (user.user_type?.toLowerCase() || '').includes(term)
        );
        
        setFilteredUsers(filtered);
    };

    const handleConvertToRider = async (userId, userIdNumber) => {
        setLoading(true);
        try {
            await updateUserRole({
                id: userId,
                user_id: userIdNumber
            });
            showSnackbar('User converted to Rider successfully');
            fetchUsers();
        } catch (error) {
            console.error('Error converting user to rider:', error);
            showSnackbar('Error converting user to rider', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user) => {
        setIsEditing(true);
        setEditUser({
            id: user.id,
            name: user.name,
            user_id: user.user_id,
            dob: user.dob ? new Date(user.dob) : null,
            user_type: user.user_type,
            email: user.email,
            profile_picture: user.profile_picture
        });
        handleOpen();
    };

    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setIsEditing(false);
        setEditUser({
            id: '',
            name: '',
            user_id: '',
            dob: null,
            user_type: '',
            email: '',
            profile_picture: ''
        });
    };

    const handleChange = (e) => {
        setEditUser({
            ...editUser,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await uploadImage(formData);
            setEditUser({
                ...editUser,
                profile_picture: response.data.file[0]
            });
        } catch (error) {
            console.error('Error uploading image:', error);
            setSnackbar({
                open: true,
                message: 'Error uploading image',
                severity: 'error'
            });
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const userData = {
                id: editUser.id,
                name: editUser.name,
                user_id: editUser.user_id,
                dob: editUser.dob,
                user_type: editUser.user_type,
                email: editUser.email,
                profile_picture: editUser.profile_picture
            };

            await updateRider(userData);
            showSnackbar('User updated successfully');
            handleClose();
            fetchUsers();
        } catch (error) {
            console.error('Error updating user:', error);
            showSnackbar('Error updating user', 'error');
        } finally {
            setLoading(false);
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
                    placeholder="Search users..."
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearch}
                    sx={{ width: '300px' }}
                />
            </div>

            <ConfirmDialog
                open={deleteDialogOpen}
                title="Delete user"
                message="Are you sure you want to delete this user? This action cannot be undone."
                confirmLabel="Delete"
                onCancel={closeDeleteUserConfirm}
                onConfirm={confirmDeleteUser}
                loading={loading}
            />

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle>{isEditing ? 'Edit User' : 'User Details'}</DialogTitle>
                <DialogContent>
                    <TextField
                        name="user_id"
                        label="User ID"
                        fullWidth
                        margin="dense"
                        value={editUser.user_id}
                        onChange={handleChange}
                    />
                    <TextField
                        name="dob"
                        label="Date of Birth"
                        type="date"
                        fullWidth
                        margin="dense"
                        value={editUser.dob ? new Date(editUser.dob).toISOString().split('T')[0] : ''}
                        onChange={(e) => {
                            setEditUser({
                                ...editUser,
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
                        value={editUser.name}
                        onChange={handleChange}
                    />
                    <TextField
                        name="email"
                        label="Email"
                        fullWidth
                        margin="dense"
                        value={editUser.email}
                        onChange={handleChange}
                    />
                    <TextField
                        name="profile_picture"
                        label="Profile Picture"
                        fullWidth
                        margin="dense"
                        type="file"
                        onChange={handleImageChange}
                        InputLabelProps={{
                            shrink: true,
                        }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button 
                        onClick={handleClose} 
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleSubmit} 
                        variant="contained"
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} /> : null}
                    >
                        {loading ? 'Updating...' : 'Update'}
                    </Button>
                </DialogActions>
            </Dialog>

            {pageLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: 'primary.main' }}>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User ID</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>User Type</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date of Birth</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Created At</TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredUsers.map((user) => (
                                <TableRow 
                                    key={user.id}
                                    sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
                                >
                                    <TableCell>{user.id}</TableCell>
                                    <TableCell>{user.user_id}</TableCell>
                                    <TableCell>{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{user.user_type}</TableCell>
                                    <TableCell>
                                        {user.dob ? new Date(user.dob).toLocaleDateString() : ''}
                                    </TableCell>
                                    <TableCell>
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <IconButton 
                                                onClick={() => handleEdit(user)} 
                                                color="primary"
                                                size="small"
                                                disabled={loading}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                            {user.user_type !== 'Rider' && (
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    color="primary"
                                                    startIcon={loading ? <CircularProgress size={20} /> : <PersonAddIcon />}
                                                    onClick={() => handleConvertToRider(user.id, user.user_id)}
                                                    disabled={loading}
                                                    sx={{
                                                        borderRadius: '8px',
                                                        textTransform: 'none',
                                                        '&:hover': {
                                                            backgroundColor: 'primary.light',
                                                            color: 'primary.main'
                                                        }
                                                    }}
                                                >
                                                    {loading ? 'Converting...' : 'Convert to Rider'}
                                                </Button>
                                            )}
                                            <IconButton 
                                                onClick={() => openDeleteUserConfirm(user.id)}
                                                color="error"
                                                size="small"
                                                disabled={loading}
                                                sx={{
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(211, 47, 47, 0.04)'
                                                    }
                                                }}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    severity={snackbar.severity}
                    elevation={6}
                    variant="filled"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

            <Backdrop
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
                open={loading}
            >
                <CircularProgress color="inherit" />
            </Backdrop>
        </Box>
    );
};

export default Users;