import React, { useState, useEffect } from 'react';
import { getResults } from '../../../utils/apiServices';
import { useParams, useLocation } from 'react-router-dom';
import GenericTable from '../../../components/GenericTable';
import BackButton from '../../../components/BackButton';

const Results = () => {
    const { eventId, category } = useParams();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const videoUrl = location.state?.videoUrl;
    const description = location.state?.description;

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await getResults(eventId);
                setResults(response.data.data);
                setLoading(false);
                // Smooth scroll to results section after data loads
                const resultsSection = document.getElementById('results-section');
                if (resultsSection) {
                    resultsSection.scrollIntoView({ behavior: 'smooth' });
                }
            } catch (error) {
                console.error('Error fetching results:', error);
                setLoading(false);
            }
        };

        fetchResults();
    }, [eventId]);

    const columns = [
        {
            label: 'Rank',
            field: 'rank'
        },
        {
            label: 'Horse & Rider',
            field: 'combined',
            render: (row) => (
                <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    gap: '4px'
                }}>
                    <div style={{ 
                        fontWeight: '500',
                        fontSize: '0.9rem'
                    }}>
                        {row.riderName}
                    </div>
                    <div style={{ 
                        color: '#666',
                        fontSize: '0.85rem'
                    }}>
                        {row.horseName}
                    </div>
                </div>
            )
        },
        ...(category === 'Jumping' ? [
            {
                label: 'Cleared',
                field: 'cleared',
                render: (row) => row.cleared ? 'Yes' : 'No'
            },
            {
                label: 'Penalty',
                field: 'penality'
            }
        ] : [
            {
                label: 'Score',
                field: 'percentage',
                render: (row) => `${row.percentage}%`
            }
        ]),
    ];

    // For mobile view, use the same column configuration
    const mobileConfig = columns;

    return (
        <>
            <BackButton/>
            <div>
                {videoUrl && (
                    <div style={{ 
                        marginTop: '1rem',
                        marginBottom: '1rem',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        backgroundColor: '#000',
                        position: 'relative',
                        paddingTop: '56.25%', // 16:9 aspect ratio
                        width: '100%'
                    }}>
                        {videoUrl.includes('youtube') ? (
                            <iframe
                                width="100%"
                                height="100%"
                                src={`${videoUrl}?enablejsapi=1&controls=1&autoplay=0&mute=0`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                allowFullScreen
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%'
                                }}
                            ></iframe>
                        ) : (
                            <video
                                controls
                                playsInline
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                }}
                                controlsList="nodownload"
                            >
                                <source src={videoUrl} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        )}
                    </div>
                )}

                {description && (
                    <div style={{
                        margin: '2rem 0',
                        padding: '1.5rem',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                    }}>
                        <h3 style={{ 
                            marginBottom: '1rem',
                            color: '#2c3e50'
                        }}>Description</h3>
                        <p style={{
                            lineHeight: '1.6',
                            color: '#333',
                            whiteSpace: 'pre-line' // This will preserve line breaks
                        }}>
                            {description.split(';').filter(line => line.trim()).join('\n')}
                        </p>
                    </div>
                )}

                <div id="results-section">
                    <h1>Results</h1>
                    {loading ? (
                        <p>Loading...</p>
                    ) : (
                        <GenericTable 
                            columns={columns} 
                            data={results} 
                            mobileConfig={mobileConfig}
                        />
                    )}
                </div>
            </div>
        </>
    );
};

export default Results;