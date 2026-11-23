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
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        afterSignOutUrl="/"
        appearance={{
            variables: {
                colorPrimary: '#1E1D1A',
                colorDanger: '#C2334A',
                colorSuccess: '#557F4F',
                colorText: '#1E1D1A',
                colorTextSecondary: '#7D786D',
                colorBackground: '#FFFFFF',
                colorInputBackground: '#FAF9F6',
                fontFamily: "'Instrument Sans', ui-sans-serif, system-ui, sans-serif",
                borderRadius: '0.375rem',
            },
            elements: {
                card: { boxShadow: 'none', border: '1px solid #E6E3DC' },
                headerTitle: { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: '-0.02em' },
            },
        }}
     >
        <Provider store={store}>
            <App />
        </Provider>
      </ClerkProvider>       
    </BrowserRouter>,
)