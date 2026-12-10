// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import Dashboard from '../admin/dashboard.jsx'
import Admin_login from '../admin/admin_login.jsx'

import App from './App.jsx'


createRoot(document.getElementById('root')).render(

    <BrowserRouter>
    {/* 前台 */}
      <App />
      {/* 后台 */}
      {/* <Dashboard /> */}
      {/* <Admin_login /> */}
    </BrowserRouter>
  
)


// StrictMode is a tool for highlighting potential problems in an application. Like Fragment, StrictMode does not render any visible UI. It activates additional checks and warnings for its descendants.