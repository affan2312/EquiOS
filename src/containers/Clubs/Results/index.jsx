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
                // Sort the results before setting state
                const sortedResults = sortResults(response.data.data);
                setResults(sortedResults);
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

    // Add this sorting function
    const sortResults = (data) => {
        return [...data].sort((a, b) => {
            const rankA = parseInt(a.rank);
            const rankB = parseInt(b.rank);
            
            // If both are valid numbers, compare them numerically
            if (!isNaN(rankA) && !isNaN(rankB)) {
                return rankA - rankB;
            }
            
            // If only A is a valid number, A comes first
            if (!isNaN(rankA)) {
                return -1;
            }
            
            // If only B is a valid number, B comes first
            if (!isNaN(rankB)) {
                return 1;
            }
            
            // If neither is a number (e.g., both are 'EL' or null), 
            // maintain their original order or sort alphabetically
            if (a.rank && b.rank) {
                return a.rank.localeCompare(b.rank);
            }
            
            // If one is null/undefined, put it at the end
            if (!a.rank) return 1;
            if (!b.rank) return -1;
            
            return 0;
        });
    };

    const columns = [
        {
            label: 'Rank',
            field: 'rank',
            render: (row) => (
                <div style={{
                    fontWeight: '600',
                    fontSize: '1rem',
                    color: '#1a237e',
                    textAlign: 'center'
                }}>
                    {row.rank || '-'}
                </div>
            )
        },
        {
            label: 'Horse & Rider',
            field: 'combined',
            render: (row) => (
                <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    gap: '8px',
                    padding: '8px 0'
                }}>
                    <div style={{ 
                        fontWeight: '600',
                        fontSize: '0.8rem',
                        color: '#1a237e',
                        textAlign: 'left'
                    }}>
                        {row.riderName}
                    </div>
                    <div style={{ 
                        color: '#455a64',
                        fontSize: '0.75rem',
                        textAlign: 'left',
                        fontStyle: 'italic'
                    }}>
                        {row.horseName}
                    </div>
                </div>
            )
        },
        ...(category === 'Jumping' ? [
            {
                label: 'Penalties/Time',
                field: 'penalties',
                render: (row) => (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        alignItems: 'center'
                    }}>
                        <div style={{
                            display: 'flex',
                            gap: '4px',
                            alignItems: 'center'
                        }}>
                            <span style={{
                                fontWeight: '500',
                                fontSize: '0.95rem',
                                color: row.penality === 0 ? '#2e7d32' : '#d32f2f',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: row.penality === 0 ? '#e8f5e9' : '#ffebee'
                            }}>
                                {row.penality || '0'}
                            </span> - 
                            <span style={{
                                fontWeight: '500',
                                fontSize: '0.95rem',
                                color: row.penalty_2 === 0 ? '#2e7d32' : '#d32f2f',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: row.penalty_2 === 0 ? '#e8f5e9' : '#ffebee'
                            }}>
                                {row.penalty_2 || '0'}
                            </span>
                          
                        </div>
                        <div style={{
                            fontSize: '0.9rem',
                            color: '#666',
                            fontWeight: '500'
                        }}>
                            {row.duration ? `${row.duration}s` : '-'}
                        </div>
                    </div>
                )
            }
        ] : [
            {
                label: 'Score',
                field: 'percentage',
                render: (row) => (
                    <div style={{
                        fontWeight: '500',
                        fontSize: '0.95rem',
                        color: '#1a237e',
                        textAlign: 'center'
                    }}>
                        {`${row.percentage}%`}
                    </div>
                )
            }
        ]),
    ];

    // For mobile view, use the same column configuration
    const mobileConfig = columns;

    return (
        <>
            <BackButton/>
            <div style={{ padding: '16px' }}>
                {videoUrl && (
                    <div style={{ 
                        marginTop: '1rem',
                        marginBottom: '2rem',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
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
                        backgroundColor: '#f8f9fa',
                        borderRadius: '12px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.05)'
                    }}>
                        <h3 style={{ 
                            marginBottom: '1rem',
                            color: '#1a237e',
                            fontSize: '1.5rem',
                            fontWeight: '600'
                        }}>Description</h3>
                        <p style={{
                            lineHeight: '1.8',
                            color: '#455a64',
                            whiteSpace: 'pre-line',
                            fontSize: '1rem'
                        }}>
                            {description.split(';').filter(line => line.trim()).join('\n')}
                        </p>
                    </div>
                )}

                <div id="results-section">
                    <h1 style={{
                        color: '#1a237e',
                        fontSize: '2rem',
                        fontWeight: '600',
                        marginBottom: '1.5rem',
                        borderBottom: '2px solid #e3f2fd',
                        paddingBottom: '0.5rem'
                    }}>Results</h1>
                    
                    {loading ? (
                        <p>Loading...</p>
                    ) : (
                        <div style={{
                            borderRadius: '12px',
                            overflow: 'hidden',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                        }}>
                            <GenericTable 
                                columns={columns} 
                                data={results} 
                                mobileConfig={columns}
                                SNo={false}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Results;