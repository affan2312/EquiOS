import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router } from "react-router-dom";
import MainLayout from './Containers/MainLayout';

function App() {
  return (
    <Router>
     <MainLayout />
    </Router>
  );
}

export default App;
