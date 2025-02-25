import {
    Box
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import GenericTable from '../../components/GenericTable';
import { getClubs } from '../../utils/apiServices';
import { useNavigate } from 'react-router-dom';
const Clubs = () => {
    const [clubs, setClubs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        getClubs().then((res) => {
            setClubs(res.data?.data);
        });
    }, []);

    // Add search filter function
    const filteredClubs = clubs.filter(club => 
        club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        club.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const columns = [
        {
            label: 'Image',
            field: 'image',
            render: (row) => (
                <div onClick={() => navigate(`/clubs/${row.id}`)}>
                    <img
                        src={row.image}
                        alt={row.name}
                        style={{
                            width: '100px',
                            height: '60px',
                            objectFit: 'contain',
                            cursor: 'pointer'
                        }}
                    />
                </div>
            )
        },
        {
            label: 'Name',
            field: 'name',
            render: (row) => (
                <span
                    onClick={() => navigate(`/clubs/${row.id}`)}
                >
                    {row.name}
                </span>
            )
        },
        {
            label: 'Location',
            field: 'location',
            render: (row) => (
                <span
                    onClick={() => navigate(`/clubs/${row.id}`)}
                    style={{
                        cursor: "pointer"
                    }}
                >
                    {row.location}
                </span>
            )
        }
    ];

    const mobileConfig = [
        {
            label: 'Image',
            field: 'image',
            renderMobile: (row) => (
                <div onClick={() => navigate(`/clubs/${row.id}`)}>
                    <img
                        src={row.image}
                        alt={row.name}
                        style={{
                            width: '100%',
                            height: '140px',
                            objectFit: 'contain',
                            marginBottom: '8px',
                            cursor: 'pointer'
                        }}
                    />
                </div>
            )
        },
        {
            label: 'Name',
            field: 'name',
            renderMobile: (row) => (
                <span
                    onClick={() => navigate(`/clubs/${row.id}`)}
                    style={{
                        cursor: "pointer",
                        color: "#1976d2",
                        textDecoration: "underline",
                    }}
                >
                    {row.name}
                </span>
            )
        },
        {
            label: 'Location',
            field: 'location',
            renderMobile: (row) => (
                <span
                    onClick={() => navigate(`/clubs/${row.id}`)}
                    style={{
                        cursor: "pointer"
                    }}
                >
                    {row.location}
                </span>
            )
        }
    ];

    return (
        <>
        <Box sx={{ mt: 3 }}>
            <Box sx={{ 
                mb: 2, 
                display: 'flex', 
                justifyContent: 'center' 
            }}>
                <input
                    type="text"
                    placeholder="Search clubs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                        marginTop: '20px',
                        width: '100%',
                        padding: '8px 12px',
                        fontSize: '14px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        height: '30px',
                        marginBottom: '16px'
                    }}
                />
            </Box>
            <GenericTable 
                columns={columns} 
                data={filteredClubs} 
                mobileConfig={mobileConfig}
            />
        </Box>
        </>
    );
};

export default Clubs;