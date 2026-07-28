import HomePage from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import { Route, Routes, useNavigate } from "react-router-dom";
import ProfilePage from "./pages/ProfilePage";
import DetailPage from "./pages/DetailPage";
import ExplorePage from "./pages/ExplorePage";
import LoginPage from "./auth/loginPage";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/firebase";
import { requestNotificationPermission } from "./utils/notification/requestNotification";

function App() {
  const path = [
    { path: "/", element: <HomePage /> },
    { path: "/profile", element: <ProfilePage /> },
    { path: "/profile/:uid", element: <ProfilePage /> },
    { path: "/explore", element: <ExplorePage /> },
    { path: "/tweet/:id", element: <DetailPage /> },
    { path: "/login", element: <LoginPage /> },
  ];
  const navigate = useNavigate();

  useEffect(() => {
    requestNotificationPermission();
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }
    });
    return unsubscribe();
  }, [navigate]);

  return (
    <section>
      <MainLayout>
        <Routes>
          {path.map((item, index) => (
            <Route key={index} path={item.path} element={item.element} />
          ))}
        </Routes>
      </MainLayout>
    </section>
  );
}

export default App;
