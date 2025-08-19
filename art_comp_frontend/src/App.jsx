import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import axios from "axios"
import AppRouter from './routes.jsx'



function App() {
  return (

    <>
    {/* {console.log('=========рендер эпп=========')} */}
    <AppRouter/>
    </>
  )
}

export default App
