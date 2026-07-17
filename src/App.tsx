import { useState } from "react";
import HomePage from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import { Route, Routes } from "react-router-dom";
import ProfilePage from "./pages/ProfilePage";

function App() {
  
  return (
    <section>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </MainLayout>
    </section>
  );
}

export default App;
