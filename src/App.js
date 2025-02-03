import './App.css';
import { BrowserRouter } from "react-router-dom";
import MainLayout from "./containers/Mainlayout";
import { AuthContextProvider } from './context/authContext';

function App() {
  return (
    <BrowserRouter>
      <AuthContextProvider>
        <MainLayout />
      </AuthContextProvider>
    </BrowserRouter>
  );
}

export default App;
