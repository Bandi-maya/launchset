import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { CheckPage } from './dev/CheckPage'
import { DiffPage } from './dev/DiffPage'
import { SimilarPage } from './dev/SimilarPage'
import { DescPage } from './dev/DescPage'
import { PresPage } from './dev/PresPage'
import { ExtractPage } from './dev/ExtractPage'
import { BudgetPage } from './dev/BudgetPage'
import { KitPage } from './dev/KitPage'
import { AllPage } from './dev/AllPage'
import { OnePage } from './dev/OnePage'
import { BoxesPage } from './dev/BoxesPage'
import { TypePage } from './dev/TypePage'
import { StoreProvider } from './state/store'
import { ToastProvider } from './components/ui/ui'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        {window.location.hash === '#/__check' ? (
          <CheckPage />
        ) : window.location.hash === '#/__diff' ? (
          <DiffPage />
        ) : window.location.hash === '#/__similar' ? (
          <SimilarPage />
        ) : window.location.hash === '#/__all' ? (
          <AllPage />
        ) : window.location.hash.startsWith('#/__one') ? (
          <OnePage />
        ) : window.location.hash === '#/__kit' ? (
          <KitPage />
        ) : window.location.hash === '#/__budget' ? (
          <BudgetPage />
        ) : window.location.hash === '#/__extract' ? (
          <ExtractPage />
        ) : window.location.hash === '#/__pres' ? (
          <PresPage />
        ) : window.location.hash === '#/__desc' ? (
          <DescPage />
        ) : window.location.hash === '#/__boxes' ? (
          <BoxesPage />
        ) : window.location.hash === '#/__type' ? (
          <TypePage />
        ) : (
          <App />
        )}
      </ToastProvider>
    </StoreProvider>
  </StrictMode>,
)
