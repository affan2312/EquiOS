import './App.css';
import MainLayout from './containers/Mainlayout';
import { AuthContextProvider } from './context/authContext';

function App() {
  return (
    <AuthContextProvider>
      <MainLayout />
    </AuthContextProvider>
  );
}

export default App;
