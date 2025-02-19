import React, { useState, useEffect } from 'react';
import { getResults } from '../../../utils/apiServices';
import { useParams } from 'react-router-dom';
import GenericTable from '../../../components/GenericTable';

const Results = () => {
    const { eventId } = useParams();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await getResults(eventId);
                setResults(response.data.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching results:', error);
                setLoading(false);
            }
        };

        fetchResults();
    }, [eventId]);

    const columns = [
        {
            label: 'Position',
            field: 'rank'
        },
        {
            label: 'Horse',
            field: 'horseName'
        },
        {
            label: 'Rider',
            field: 'riderName'
        },
        {
            label: 'Cleared',
            field: 'cleared',
            render: (row) => row.cleared ? 'Yes' : 'No'
        }
    ];

    return (
        <div>
            <h1>Results</h1>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <GenericTable columns={columns} data={results} />
            )}
        </div>
    );
};

export default Results;