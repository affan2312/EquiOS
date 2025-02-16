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

const GenericTable = ({ columns, data, mobileConfig, }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const totalItems = data.length;

    if (isMobile && mobileConfig) {
        return (
            <TableContainer 
                component={Paper} 
                sx={{ 
                    boxShadow: 'none',
                    backgroundColor: 'transparent',
                    '& .MuiTableCell-root': {
                        padding: '6px 8px',
                        fontSize: '0.75rem',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                    },
                }}
            >
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {mobileConfig.map((config, index) => (
                                <TableCell 
                                    key={index}
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.contrastText,
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                        textAlign: 'center',
                                        '&:first-of-type': {
                                            borderTopLeftRadius: 8,
                                        },
                                        '&:last-child': {
                                            borderTopRightRadius: 8,
                                        },
                                    }}
                                >
                                    {config.label}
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
                                        backgroundColor: 'rgba(0, 0, 0, 0.02)',
                                    },
                                    '&:last-child td': {
                                        borderBottom: 0,
                                    },
                                }}
                            >
                                {mobileConfig.map((config, idx) => (
                                    <TableCell 
                                        key={idx}
                                        align="center"
                                        sx={{
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {config.renderMobile ? 
                                            config.renderMobile(row, rowIndex) : 
                                            row[config.field]
                                        }
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        );
    }

    return (
        <>
           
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
                            <TableCell 
                                sx={{
                                    backgroundColor: theme.palette.primary.main,
                                    color: theme.palette.primary.contrastText,
                                    fontWeight: 'bold',
                                }}
                            >
                                S.No
                            </TableCell>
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
                                <TableCell>{rowIndex + 1}</TableCell>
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
        </>
    );
};

export default GenericTable; 