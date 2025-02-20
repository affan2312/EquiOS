import React, { useState, useEffect } from 'react';
import { getResults } from '../../../utils/apiServices';
import { useParams, useLocation } from 'react-router-dom';
import GenericTable from '../../../components/GenericTable';

const Results = () => {
    const { eventId } = useParams();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const videoUrl = location.state?.videoUrl;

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
            {videoUrl && (
                <div style={{ 
                    marginTop: '2rem',
                    marginBottom: '2rem',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    backgroundColor: '#000'
                }}>
                    {videoUrl.includes('youtube') ? (
                        <iframe
                            width="100%"
                            height="600"
                            src={videoUrl}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            style={{
                                display: 'block'
                            }}
                        ></iframe>
                    ) : (
                        <video
                            autoPlay
                            loop
                            muted
                            style={{
                                width: '100%',
                                maxHeight: '600px',
                                objectFit: 'cover',
                                backgroundColor: '#000',
                                display: 'block'
                            }}
                        >
                            <source src={videoUrl} type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    )}
                </div>
            )}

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