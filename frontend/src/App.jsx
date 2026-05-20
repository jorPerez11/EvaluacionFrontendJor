import { BrowserRouter as Router, Routes, Route } from 'react-router'

import Home from './pages/Home';
import Login from './pages/Login';
import Posts from './pages/Posts';

const App = () => {
  return (
    <>
      <Router>
        <Routes>
          <Route path='/' element={<Login />} />
          <Route path='/home' element={<Home />} />
          <Route path='/posts' element={<Posts />} />
        </Routes>
      </Router>
    </>
  )
};

export default App