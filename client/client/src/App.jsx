
import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/login'

function App() {

    const [user, setUser] = useState(null)
    const [checkingSession, setCheckingSession] = useState(true)

    useEffect(() => {

        async function checkSession() {

            try {
                const response = await fetch(
                    'http://localhost:5000/api/auth/me',
                    {
                        credentials: 'include'
                    }
                )

                if (response.ok) {
                    const data = await response.json()
                    setUser(data.user)
                } else {
                    setUser(null)
                }

            } catch (error) {
                console.error('Session check failed:', error)
                setUser(null)

            } finally {
                setCheckingSession(false)
            }
        }

        checkSession()

    }, [])

    if (checkingSession) {
        return <p>Checking your session...</p>
    }

    return (
        <Routes>
            <Route
                path="/"
                element={<Home user={user} setUser={setUser} />}
            />

            <Route
                path="/login"
                element={<Login setUser={setUser} />}
            />
        </Routes>
    )
}

export default App


