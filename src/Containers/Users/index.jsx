import { getAllUsers, deleteRider, updateUserRole } from '../../Utils/apiServices';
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
    Button
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    
    const fetchUsers = async () => {
        try {
            const res = await getAllUsers();
            setUsers(res.data.data);
            setFilteredUsers(res.data.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            setSnackbar({
                open: true,
                message: 'Error fetching users',
                severity: 'error'
            });
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (userId) => {
        try {
            await deleteRider(userId);
            setSnackbar({
                open: true,
                message: 'User deleted successfully',
                severity: 'success'
            });
            // Refresh users list after deletion
            fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            setSnackbar({
                open: true,
                message: 'Error deleting user',
                severity: 'error'
            });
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
        try {
            await updateUserRole({
                id: userId,
                user_id: userIdNumber
            });
            setSnackbar({
                open: true,
                message: 'User converted to Rider successfully',
                severity: 'success'
            });
            // Refresh users list after conversion
            fetchUsers();
        } catch (error) {
            console.error('Error converting user to rider:', error);
            setSnackbar({
                open: true,
                message: 'Error converting user to rider',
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
                    placeholder="Search users..."
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearch}
                    sx={{ width: '300px' }}
                />
            </div>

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
                                        {user.user_type !== 'Rider' && (
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                color="primary"
                                                startIcon={<PersonAddIcon />}
                                                onClick={() => handleConvertToRider(user.id, user.user_id)}
                                                sx={{
                                                    borderRadius: '8px',
                                                    textTransform: 'none',
                                                    '&:hover': {
                                                        backgroundColor: 'primary.light',
                                                        color: 'primary.main'
                                                    }
                                                }}
                                            >
                                                Convert to Rider
                                            </Button>
                                        )}
                                        <IconButton 
                                            onClick={() => handleDelete(user.id)}
                                            color="error"
                                            size="small"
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

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Users;