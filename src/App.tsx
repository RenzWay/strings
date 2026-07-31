import MainLayout from "./pages/MainLayout";
import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { requestNotificationPermission } from "./utils/notification/requestNotification";
import { useAuth } from "./auth/AuthContext";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import OfflineGamePage from "./pages/OfflineGamePage";
import LoadingClickerGame from "./components/LoadingClickerGame";
import LoginPage from "./auth/loginPage";

const HomePage = lazy(() => import("./pages/Home"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const DetailPage = lazy(() => import("./pages/DetailPage"));
const BookmarkPage = lazy(() => import("./pages/BookmarkPage"));
const TestPage = lazy(() => import("./test/TestPage"));

function App() {
  const { user, loading } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const path = [
    { path: "/", element: <HomePage /> },
    { path: "/profile", element: <ProfilePage /> },
    { path: "/profile/:uid", element: <ProfilePage /> },
    { path: "/explore", element: <ExplorePage /> },
    { path: "/tweet/:id", element: <DetailPage /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/bookmark", element: <BookmarkPage /> },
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

  if (!isOnline) {
    return <OfflineGamePage />;
  }

  if (loading) {
    return <LoadingClickerGame />;
  }

  return (
    <section>
      <MainLayout>
        <Suspense>
          <Routes>
            {path.map((item, index) => (
              <Route key={index} path={item.path} element={item.element} />
            ))}
          </Routes>
        </Suspense>
      </MainLayout>
    </section>
  );
}

export default App;
