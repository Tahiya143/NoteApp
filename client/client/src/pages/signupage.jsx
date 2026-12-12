import classes from '../styles/signup.module.css'
import {useState} from 'react'
export default function Signup({closeForm}){

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSignup = async (e) => {
        e.preventDefault();

        setMessage("");

        // Frontend validation
        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setMessage("Please fill in all fields.");
            setMessageType("error");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(formData.email)) {
            setMessage("Please enter a valid email address.");
            setMessageType("error");
            return;
        }

        if (formData.password.length < 8) {
            setMessage("Password must contain at least 8 characters.");
            setMessageType("error");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setMessage("Passwords do not match.");
            setMessageType("error");
            return;
        }

        // Send information to Express
        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/signup",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Signup failed.");
            }

            setMessage(result.message);
            setMessageType("success");

        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        }
    };

    return(
        <div className={classes.overlay}>

                <button className={classes.cross} onClick={closeForm}>
                    X
                </button>

                <h2 className={classes.title}>Create Account</h2>

       
        <form onSubmit={handleSignup}>
        <div className={classes.signup}>
            <p className={messageType === "success" ? classes.success : classes.error}> {message}</p>
            <input  type="text" name="name"  placeholder = "username" className={classes.input}   value={formData.name}
             onChange={handleChange}/>
            <input type="email" name="email" placeholder = "email" className={classes.input}   value={formData.email}
             onChange={handleChange}/>
            <input type="password" name="password" placeholder = "password" className={classes.input}   value={formData.password}
             onChange={handleChange}/>
            <input type="password" name="confirmPassword" placeholder = "confirm password" className={classes.input}   value={formData.confirmPassword}
             onChange={handleChange}/>
            <div className={classes.buttoncontainer}>
                  <button type="submit" className={classes.button}>Sign Up</button>
                  <button type="button" className={classes.button} onClick={closeForm}>
                    Cancel
                  </button>
            </div>
           
        </div>
        </form>
         </div>
    )
}