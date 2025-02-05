import { useEffect, useState } from "react";
import { getRiderStats } from "../../../utils/apiServices";
import { Box } from '@mui/material';
import GenericTable from '../../../components/GenericTable';

const RiderStats = () => {
    const [riderStats, setRiderStats] = useState([]);

    useEffect(() => {
        getRiderStats().then((res) => {
            setRiderStats(res.data?.data);
        });
    }, []);

    const columns = [
        {
            label: 'Profile Picture',
            field: 'profile_picture',
            render: (row) => (
                <img
                    src={row.profile_picture || '/placeholder-rider.jpg'} 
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
            label: 'Email',
            field: 'email'
        },
        {
            label: 'Age',
            field: 'age'
        },
        {
            label: 'User ID',
            field: 'user_id'
        }
    ];

    const mobileConfig = [
        {
            label: 'Profile Picture',
            field: 'profile_picture',
            renderMobile: (row) => (
                <img
                    src={row.profile_picture || '/placeholder-rider.jpg'}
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
            label: 'Email',
            field: 'email'
        },
        {
            label: 'Age',
            field: 'age'
        },
        {
            label: 'User ID', 
            field: 'user_id'
        }
    ];

    return (
        <Box>
            <GenericTable
                columns={columns}
                data={riderStats}
                mobileConfig={mobileConfig}
            />
        </Box>
    );
};

export default RiderStats;
