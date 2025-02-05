import React, { useEffect, useState } from 'react';
import { getHorseStats } from '../../../utils/apiServices';
import { Box } from '@mui/material';
import GenericTable from '../../../components/GenericTable';

const HorseStats = () => {
    const [horseStats, setHorseStats] = useState([]);

    useEffect(() => {
        getHorseStats().then((res) => {
            setHorseStats(res.data?.data);
        });
    }, []);

    const columns = [
        {
            label: 'Image',
            field: 'image',
            render: (row) => (
                <img
                    src={row.image || '/placeholder-horse.jpg'}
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
            label: 'Breed',
            field: 'breed'
        },
        {
            label: 'Age',
            field: 'age'
        },
        {
            label: 'Gender',
            field: 'gender',
            render: (row) => (row.gender ? 'Male' : 'Female')
        }
    ];

    const mobileConfig = [
        {
            label: 'Image',
            field: 'image',
            renderMobile: (row) => (
                <img
                    src={row.image || '/placeholder-horse.jpg'}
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
            label: 'Breed',
            field: 'breed'
        },
        {
            label: 'Age',
            field: 'age'
        },
        {
            label: 'Gender',
            field: 'gender',
            render: (row) => (row.gender ? 'Male' : 'Female')
        }
    ];

    return (
        <Box>
            <GenericTable 
                columns={columns}
                data={horseStats}
                mobileConfig={mobileConfig}
            />
        </Box>
    );
};

export default HorseStats;
