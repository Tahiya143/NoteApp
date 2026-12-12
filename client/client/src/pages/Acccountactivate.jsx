import classes from "../styles/Accountactivate.module.css";

export default function AccountActivated() {

    return (
        <div className={classes.AccountActivated}>
            <h1>Account Activated Successfully!</h1>

            <p>
                Your email has been verified.
                You can now log in to NoteApp.
            </p>

            <button onClick={() => {
                window.location.href = "/";
            }}>
                Go to Login
            </button>
        </div>
    );
}