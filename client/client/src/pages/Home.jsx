import { useState, useEffect } from "react";
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import classes from '../styles/Home.module.css'
import Signup from './signupage'
export default function Home({ user, setUser }){
    const [showSignup,setShowSignup] = useState(false)
    const [notes, setNotes] = useState([]);
    const [loadingNotes, setLoadingNotes] = useState(false);
    const [showAddNote, setShowAddNote] = useState(false)
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [savingNote, setSavingNote] = useState(false)
    async function handleLogout() {
    try {
        const response = await fetch(
            'http://localhost:5000/api/auth/logout',
            {
                method: 'POST',
                credentials: 'include'
            }
        )

        if (!response.ok) {
            throw new Error('Logout failed.')
        }

        // Clear the logged-in user from React state
        setUser(null);
        setNotes([]);

    } catch (error) {
        console.error('Logout error:', error)
        alert('Unable to log out. Please try again.')
    }
}
    
async function handleAddNote(e) {
    e.preventDefault();

    try {
        setSavingNote(true);

        const response = await fetch(
            'http://localhost:5000/api/notes',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    title,
                    content
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        // Fetch the updated notes
        const notesResponse = await fetch(
            'http://localhost:5000/api/notes',
            { credentials: 'include' }
        );

        const notesData = await notesResponse.json();

        if (!notesResponse.ok) {
            throw new Error(notesData.message);
        }

        setNotes(notesData.notes);

        // Reset the form
        setTitle('');
        setContent('');
        setShowAddNote(false);

    } catch (error) {
        console.error('Add note error:', error);
        alert(error.message || 'Unable to save note.');

    } finally {
        setSavingNote(false);
    }
}
async function handleDeleteNote(noteId) {
    const confirmed = window.confirm(
        'Are you sure you want to delete this note?'
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/notes/${noteId}`,
            {
                method: 'DELETE',
                credentials: 'include'
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        setNotes(prevNotes =>
            prevNotes.filter(note => note.id !== noteId)
        );

    } catch (error) {
        console.error('Delete error:', error);
        alert('Unable to delete this note. Please try again.');
    }
}
useEffect(() => {

    if (!user) {
        
        return;
    }

    async function fetchNotes() {
        try {
            setLoadingNotes(true);

            const response = await fetch(
                'http://localhost:5000/api/notes',
                {
                    credentials: 'include'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setNotes(data.notes);

        } catch (error) {
            console.error('Fetch notes error:', error);

        } finally {
            setLoadingNotes(false);
        }
    }

    fetchNotes();

}, [user]);

    return(
        <div className={classes.home}>
             <Navbar onSignupClick={() => setShowSignup(true)} onLogout={handleLogout} user={user}/>
          
            <main className={classes.main}>
              
                    {showSignup && (<Signup closeForm={()=> setShowSignup(false)}/>)}
                <div className={classes.buttonsSeg}>
                     <Button
                        text="add notes"
                        width="150px"
                          onClick={() => setShowAddNote(true)}
                        />
                    
                </div>


{showAddNote && (
    <div className={classes.modalOverlay}>
        <form
            className={classes.addNoteForm}
            onSubmit={handleAddNote}
        >
            <h2>Create a Note</h2>

            <input
                type="text"
                placeholder="Note title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
            />

            <textarea
                placeholder="Write your note..."
                value={content}
                onChange={e => setContent(e.target.value)}
                rows="6"
            />

            <div className={classes.formButtons}>
                <button
                    type="submit"
                    className={classes.saveButton}
                    disabled={savingNote}
                >
                    {savingNote ? 'Saving...' : 'Save Note'}
                </button>

                <button
                    type="button"
                    className={classes.cancelButton}
                    onClick={() => setShowAddNote(false)}
                >
                    Cancel
                </button>
            </div>
        </form>
    </div>
)}



<div className={classes.notesList}>

    <h2>My Notes</h2>

    {loadingNotes && <p>Loading notes...</p>}

    {!loadingNotes && notes.length === 0 && (
        <p>You haven't created any notes yet.</p>
    )}

    {notes.map(note => (
        <>
        <button
        style={{marginRight:'10px'}}
    onClick={() => {
        setEditingNoteId(note.id);
        setTitle(note.title);
        setContent(note.content || '');
        setShowAddNote(true);
    }}
>
    Edit
</button>
<button
    onClick={() => handleDeleteNote(note.id)}
>
    Delete
</button>
        <div key={note.id} className={classes.noteItem}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
        </div>
        </>
    ))}

</div>

              
            </main>
        </div>
    )
}