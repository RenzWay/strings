import HomePage from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import { Route, Routes } from "react-router-dom";
import ProfilePage from "./pages/ProfilePage";
import DetailPage from "./pages/DetailPage";
import ExplorePage from "./pages/ExplorePage";

function App() {
  return (
    <section>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/tweet/:id" element={<DetailPage />} />
        </Routes>
      </MainLayout>
    </section>
  );
}

export default App;
