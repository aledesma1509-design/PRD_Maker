
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { Home } from "@/pages/Home"
import { SidebarProvider } from "@/components/ui/sidebar"
import { PRDDetail } from "@/pages/PRDDetail"
import { NewPRD } from "@/pages/NewPRD"

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<NewPRD />} />
          <Route path="/prd/:id" element={<PRDDetail />} />
          <Route path="/settings" element={<div>Settings (Coming Soon)</div>} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App
