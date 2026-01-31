import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'  // <--- ESSA É A LINHA QUE O SEU ARQUIVO NÃO TEM!

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)