import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CartProvider } from './components/CartContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import OurStory from './pages/OurStory';
import Recipes from './pages/Recipes';
import RecipeDetails from './pages/RecipeDetails';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import Tracking from './pages/Tracking';
import Auth from './pages/Auth';
import Profile from './pages/Profile';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="story" element={<OurStory />} />
              <Route path="recipes" element={<Recipes />} />
              <Route path="recipes/:slug" element={<RecipeDetails />} />
              <Route path="product/:id" element={<ProductDetails />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="tracking/:orderId" element={<Tracking />} />
              <Route path="login" element={<Auth />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
