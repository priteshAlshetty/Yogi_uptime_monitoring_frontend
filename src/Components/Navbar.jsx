import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom' // <-- Add useNavigate
import './Navbar.css'
import Setting_icon from '../../public/icon/gear-solid.svg'
import UpDownTime_icon from '../../public/icon/calendar-days-regular.svg'
import Home_icon from '../../public/icon/house-solid.svg'
import User_Pic from '../../public/user_profile.avif'
import logo from '../../public/logo.jpeg'

const Navbar = () => {
    const navigate = useNavigate(); // <-- Initialize navigate

    const handleLogout = () => {
        // Optional: clear tokens or session data here
        // localStorage.removeItem('authToken'); etc.
        alert("You are Successfully Log Out")
        navigate('/login'); // Redirect to /login
    }

    return (
        <div className='sections'>
            <div className="sec1 sec">
                <div className="profile">
                    <img src={User_Pic} alt="" />
                    <h3>admin@mq.com</h3>
                </div>
            </div>
            <div className="sec2 sec">
                <ul>
                    <li>
                        <NavLink to="/summary" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')}>
                            <img src={Setting_icon} alt="Summary" /> Machine Status
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/status-daywise" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')}>
                            <img src={UpDownTime_icon} alt="status-daywise" /> Daywise
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/status-weekwise" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')}>
                            <img src={Setting_icon} alt="report" /> Weekwise
                        </NavLink>
                    </li>


                    <li>
                        <NavLink to="/status-monthwise" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')} end>
                            <img src={Home_icon} alt="Home" />Monthwise
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/status-yearwise" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')} end>
                            <img src={Home_icon} alt="Home" />Yearwise
                        </NavLink>
                    </li>


                    <li>
                        <NavLink to="/excel-reports" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')} end>
                            <img src={Home_icon} alt="Home" />All Excel Reports
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/about" className={({ isActive }) => (isActive ? 'active_link' : 'inactive_link')} end>
                            <img src={Home_icon} alt="about" /> About US
                        </NavLink>
                    </li>

                </ul>
            </div>
            <div className="sec3 sec">
                <div className="logOut">
                    <button id='Log-out' style={{ fontSize: "20px" }} onClick={handleLogout}>
                        Log out
                    </button>
                </div>
                <div className="appversion">
                    <p style={{ fontSize: "10px", color: "#fff" }}>Version 1.1</p>
                </div>
            </div>
        </div>
    )
}

export default Navbar
