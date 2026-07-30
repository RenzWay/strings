import HomePage from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import ProfilePage from "./pages/ProfilePage";
import DetailPage from "./pages/DetailPage";
import ExplorePage from "./pages/ExplorePage";
import LoginPage from "./auth/loginPage";
import { useEffect } from "react";
import { requestNotificationPermission } from "./utils/notification/requestNotification";
import { useAuth } from "./auth/AuthContext";
import BookmarkPage from "./pages/BookmarkPage";
import TestPage from "./test/TestPage";

function App() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const path = [
    { path: "/", element: <HomePage /> },
    { path: "/profile", element: <ProfilePage /> },
    { path: "/profile/:uid", element: <ProfilePage /> },
    { path: "/explore", element: <ExplorePage /> },
    { path: "/tweet/:id", element: <DetailPage /> },
    { path: "/login", element: <LoginPage /> },
    { path: "bookmark", element: <BookmarkPage /> },
    { path: "/test", element: <TestPage /> },
  ];

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    if (loading) return;

    const isLoginPage = location.pathname === "/login";

    if (!user && !isLoginPage) {
      navigate("/login", { replace: true });
    } else if (user && isLoginPage) {
      navigate("/", { replace: true });
    }
  }, [user, loading, location.pathname, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-sm font-medium text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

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
