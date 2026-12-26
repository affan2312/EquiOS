import Paper from '@mui/material/Paper';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

// Wrapper for consistent page layout
export const PageWrapper = styled(Box)(({ theme }) => ({
    // width: '100%',
    // minHeight: `calc(100vh - ${theme.spacing(8)})`,
    // display: 'flex',
    // flexDirection: 'column',
}));

// Container for page content
export const ContentContainer = styled(Paper)(({ theme }) => ({
    // flex: 1,
    // padding: theme.spacing(2),
    // margin: 0, // Remove margin
    // borderRadius: 0, // Remove border radius
    // backgroundColor: '#ffffff',
    // boxShadow: 'none', // Remove shadow
    // overflow: 'auto',
}));

