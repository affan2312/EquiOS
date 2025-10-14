import { NavLink } from 'react-router-dom';
import { useState } from 'react';

const SideNav = () => {
  const [isOpen, setIsOpen] = useState(true);

  const navStyles = {
    width: isOpen ? '250px' : '60px',
    backgroundColor: '#2c3e50',
    height: '100vh',
    padding: '20px',
    color: 'white',
    boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
    transition: 'width 0.3s ease',
    position: 'relative'
  };

  const linkStyles = {
    padding: '12px 15px',
    borderRadius: '5px',
    display: 'block',
    marginBottom: '8px',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap',
    overflow: 'hidden'
  };

  const toggleButtonStyles = {
    position: 'absolute',
    right: '-12px',
    top: '20px',
    backgroundColor: '#3498db',
    border: 'none',
    color: 'white',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  return (
    <div className="side-nav" style={navStyles}>
      <img src="https://alumnikenverse.blob.core.windows.net/images/logo1.svg" alt="Equios Logo" style={{ height: '40px',minHeight:'100px' }} />
      <button 
        style={toggleButtonStyles}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '←' : '→'}
      </button>
      <nav>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li>
            <NavLink to="/riders" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Riders' : '🏇'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/horse" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Horse' : '🐎'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/clubs" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Clubs' : '♣️'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/calendar" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Calendar' : '📅'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/users" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Users' : '👤'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Dashboard' : '🏠'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/marketplace" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Marketplace' : '🛒'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/analytics" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Analytics' : '📊'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/transactions" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Transactions' : '💳'}
            </NavLink>
          </li>
          <li>
            <NavLink to="/video-analytics" style={({ isActive }) => ({
              ...linkStyles,
              backgroundColor: isActive ? '#3498db' : 'transparent',
              color: isActive ? 'white' : '#ecf0f1',
              textDecoration: 'none'
            })}>
              {isOpen ? 'Video Analytics' : '🎥'}
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default SideNav; 