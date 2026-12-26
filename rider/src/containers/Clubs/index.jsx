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
                            width: "60px",
                            height: "60px",
                            objectFit: "cover",
                            marginBottom: "8px",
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
                justifyContent: 'flex-end',
                px: 2  // Added padding on x-axis
            }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <input
                        type="text"
                        placeholder="Search clubs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px 36px 10px 12px', // Added padding for search icon
                            fontSize: '14px',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            height: '40px',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                        }}
                    />
                    {/* Search icon */}
                    <svg
                        style={{
                            position: 'absolute',
                            right: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '16px',
                            height: '16px',
                            color: '#666'
                        }}
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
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