import './App.css';
import { BrowserRouter } from "react-router-dom";
import MainLayout from "./containers/Mainlayout";
import { AuthContextProvider } from './context/authContext';
// import { LoadingProvider } from './context/loadingContext';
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
