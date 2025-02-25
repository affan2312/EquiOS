import { getAllUsers } from '../../Utils/apiServices';
import { useState, useEffect } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  Box
} from '@mui/material';

const Users = () => {
    const [users, setUsers] = useState([]);
    
    useEffect(() => {
        getAllUsers().then((res) => {
            setUsers(res.data.data);
        });
    }, []);

    return (
        <Box sx={{ p: 3 }}>
            <h1>Users</h1>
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
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user) => (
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
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default Users;