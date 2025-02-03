import {
    Box
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import GenericTable from '../../components/GenericTable';
import { getClubs } from '../../utils/apiServices';

const Clubs = () => {
    const [clubs, setClubs] = useState([]);

    useEffect(() => {
        getClubs().then((res) => {
            setClubs(res.data?.data);
        });
    }, []);

    const columns = [
        {
            label: 'Image',
            field: 'image',

            render: (row) => (
                <img
                    src={row.image}
                    alt={row.name}
                    style={{
                        width: '100px',
                        height: '60px',
                        objectFit: 'contain',
                    }}
                />
            )
        },
        {
            label: 'Name',
            field: 'name'
        },
        {
            label: 'Location',
            field: 'location'
        }
    ];

    const mobileConfig = [
        {
            label: 'Image',
            field: 'image',
            renderMobile: (row) => (
                <img
                    src={row.image}
                    alt={row.name}
                    style={{
                        width: '100%',
                        height: '140px',
                        objectFit: 'contain',
                        marginBottom: '8px'
                    }}
                />
            )
        },
        {
            label: 'Name',
            field: 'name'
        },
        {
            label: 'Location',
            field: 'location'
        }
    ];

    return (
        <>
        <Box>
        <GenericTable 
                    columns={columns} 
                    data={clubs} 
                    mobileConfig={mobileConfig}
                />
        </Box>
        </>
    );
};

export default Clubs;