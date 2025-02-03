import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Card,
    CardContent,
    Typography,
    Box,
    useMediaQuery,
    useTheme,
} from '@mui/material';

const GenericTable = ({ columns, data, mobileConfig }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    if (isMobile && mobileConfig) {
        return (
            <Box sx={{ display: 'grid', gap: 2 }}>
                {data.map((row, index) => (
                    <Card key={index} sx={{ '&:hover': { boxShadow: 6 } }}>
                        <CardContent>
                            {mobileConfig.map((config, idx) => (
                                <Box key={idx} sx={{ mb: 1 }}>
                                    {config.renderMobile ? (
                                        config.renderMobile(row)
                                    ) : (
                                        <Typography variant="body2">
                                            <strong>{config.label}:</strong> {row[config.field]}
                                        </Typography>
                                    )}
                                </Box>
                            ))}
                        </CardContent>
                    </Card>
                ))}
            </Box>
        );
    }

    return (
        <TableContainer 
            component={Paper} 
            sx={{ 
                boxShadow: 2,
                '& .MuiTableCell-root': {
                    padding: '16px',
                },
            }}
        >
            <Table>
                <TableHead>
                    <TableRow>
                        {columns.map((column, index) => (
                            <TableCell 
                                key={index}
                                sx={{
                                    backgroundColor: theme.palette.primary.main,
                                    color: theme.palette.primary.contrastText,
                                    fontWeight: 'bold',
                                }}
                            >
                                {column.label}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.map((row, rowIndex) => (
                        <TableRow 
                            key={rowIndex}
                            sx={{
                                '&:nth-of-type(odd)': {
                                    backgroundColor: theme.palette.action.hover,
                                },
                                '&:hover': {
                                    backgroundColor: theme.palette.action.selected,
                                },
                            }}
                        >
                            {columns.map((column, colIndex) => (
                                <TableCell key={colIndex}>
                                    {column.render ? column.render(row) : row[column.field]}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default GenericTable; 