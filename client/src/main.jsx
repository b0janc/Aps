import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { store } from './app/store.js'
import { Provider } from 'react-redux'
import { ClerkProvider } from '@clerk/clerk-react'

// 1. Import Bahasa Indonesia dari library localizations
import { idID } from '@clerk/localizations'

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
     {/* 2. Tambahkan properti localization={idID} di sini */}
     <ClerkProvider 
        publishableKey={PUBLISHABLE_KEY}
        localization={idID}
     >
        <Provider store={store}>
            <App />
        </Provider>
      </ClerkProvider>       
    </BrowserRouter>,
)