import classes from '../styles/Button.module.css'

export default function Button({ text, width, onClick }) {
    return (
        <button
            className={classes.btn}
            style={{ width }}
            onClick={onClick}
        >
            {text}
        </button>
    )
}