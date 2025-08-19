import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import { createSearchParams, useNavigate, useSearchParams } from "react-router-dom";
import {BrowserRouter, Route, Routes} from "react-router-dom";
import {Outlet} from "react-router-dom";
import Header from '@/components/Header/Header.jsx';
import Footer from '@/components/Footer/Footer.jsx';
import { ToastContainer } from 'react-toastify';

const GeneralTemplate = () =>{
    return(
        <>
            <ToastContainer position="top-right" />
            <Header/>
            <div className={styles.container}>
                <Outlet/>
                
            </div>
            <Footer/>
        </>
    )
}

export default GeneralTemplate