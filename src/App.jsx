import { Link, NavLink, Routes, Route, useNavigate } from 'react-router-dom'
import Nav from "./components/nav"
import Locations from "./components/locations"
import Footer from "./components/Footer"
import Menu from "./components/Menu"
import Advertise from './components/adbar.jsx'
import Orderbar from './components/orderbar.jsx'
import Productstar from './components/productstar.jsx'
import A07 from './components/a07.jsx'
import A08 from './components/a08.jsx'
import A10 from './components/a10.jsx'
import A12 from './components/a12.jsx'
import RecommendSection from './components/RecommendSection.jsx'
import AIChat from './components/AIChat.jsx'
import '../node_modules/bootstrap/dist/css/bootstrap.css'
import '../node_modules/bootstrap/dist/js/bootstrap.bundle.js'
import Admin_login from '../admin/admin_login.jsx'
import Dashboard from '../admin/dashboard.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import Login from './pages/login.jsx'
import Signup from './pages/signup.jsx'
import MenuPage from './pages/MenuPage.jsx'
import Checkout from './pages/Checkout.jsx'
import MyOrders from './pages/MyOrders.jsx'
import Reserve from './pages/Reserve.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'


function HomePage(){
  return(
    <div className="container-fluid" id="A00">

        <Advertise /> {/* a01 PromotionBar */}
        <Nav /> {/* a02 NavigationBar */}
        <Orderbar />  {/* a03 order bar */}
        <Productstar />{/* a04 Product Star */}
        <RecommendSection /> {/* AI 推荐区 */}
        <A07 /> {/* a07 */}
        <A08 /> {/* a08 */}
        <A10 /> {/* a10 */}
        <A12 /> {/* a12 */}

        <Footer />
        <AIChat /> {/* AI 聊天机器人浮窗 */}
    </div>
  )
}


function App() {
  return(
    <CartProvider>
      <AuthProvider>
        <Routes>
        {/* 前台 */}
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<><MenuPage /><AIChat /></>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/reserve" element={<Reserve />} />

        {/* 后台 */}
        <Route path="/admin" element={<Admin_login />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      </Routes>
      </AuthProvider>
    </CartProvider>
  )


}

export default App