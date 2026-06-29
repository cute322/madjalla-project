import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { useEffect } from 'react';
import { supabase } from './config/supabase';
import { useUIStore } from './store/uiStore';
import { useAuthStore } from './store/authStore';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/public/Home';
import Category from './pages/public/Category';
import ArticleDetail from './pages/public/ArticleDetail';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Policy from './pages/public/Policy';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import ArticlesList from './pages/admin/ArticlesList';
import CreateArticle from './pages/admin/CreateArticle';
import EditArticle from './pages/admin/EditArticle';
import UserManagement from './pages/admin/UserManagement';
import Settings from './pages/admin/Settings';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ToastContainer from './components/ui/ToastContainer';

function App() {
  const initTheme = useUIStore((state) => state.initTheme);
  const { setUser, setProfile, setLoading } = useAuthStore();

  useEffect(() => {
    initTheme();

    // Check current session
    const checkUser = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;

      if (user) {
        setUser(user);
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile({
            uid: user.id,
            email: user.email || null,
            displayName: profileData.display_name,
            role: profileData.role,
            permissions: profileData.permissions || [],
          });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user ?? null;
      setUser(user);

      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile({
            uid: user.id,
            email: user.email || null,
            displayName: profileData.display_name,
            role: profileData.role,
            permissions: profileData.permissions || [],
          });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [initTheme, setUser, setProfile, setLoading]);

  return (
    <HelmetProvider>
      <ToastContainer />
      <Router>
        <Routes>
          {/* Auth Routes (standalone, no layout) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="category/:categorySlug" element={<Category />} />
            <Route path="article/:id" element={<ArticleDetail />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="policy" element={<Policy />} />
          </Route>

          {/* Admin Routes (Protected) */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="articles" element={<ArticlesList />} />
              <Route path="articles/new" element={<CreateArticle />} />
              <Route path="articles/edit/:id" element={<EditArticle />} />
              <Route path="settings" element={<Settings />} />

              {/* Only super_admin and admin can manage users */}
              <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin']} />}>
                <Route path="users" element={<UserManagement />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </Router>
    </HelmetProvider>
  );
}

export default App;
