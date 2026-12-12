import { Link } from "react-router-dom";
import classes from "../styles/Nav.module.css";

export default function Navbar({ onSignupClick  , user,
    onLogout }) {
    return (
        <nav className={classes.navbar}>
            <div className={classes.brandName}>
                NoteBook
            </div>

            <ul className={classes.navlist}>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              {!user ? (
    <>
        <li>
            <a href="/login">Login</a>
        </li>

        <li>
            <button
                className={classes.signupBtn}
                onClick={onSignupClick}
            >
                Sign Up
            </button>
        </li>
    </>
) : (
    <>
        <li>
            <span className={classes.userName}>
                Welcome, {user.name}
            </span>
        </li>

        <li>
            <button
                className={classes.signupBtn}
                onClick={onLogout}
            >
                Logout
            </button>
        </li>
        </>
   
)}
            </ul>
        </nav>
    );
}