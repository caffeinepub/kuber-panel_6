import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  redirect,
} from '@tanstack/react-router';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import Dashboard from './pages/Dashboard';
import BankAccountAddPage from './pages/BankAccountAddPage';
import MyCommissionPage from './pages/MyCommissionPage';
import LiveFundActivityPage from './pages/LiveFundActivityPage';
import WithdrawalPage from './pages/WithdrawalPage';
import ActivationPage from './pages/ActivationPage';
import WithdrawalHistoryPage from './pages/WithdrawalHistoryPage';
import HelpSupportPage from './pages/HelpSupportPage';
import { getSession } from './lib/auth';

// Root layout wraps everything with AuthProvider and the Layout shell (which uses <Outlet/>)
function RootLayout() {
  return (
    <AuthProvider>
      <Layout />
    </AuthProvider>
  );
}

// Auth guard helper
function requireAuth() {
  const session = getSession();
  if (!session) {
    throw redirect({ to: '/login' });
  }
}

// Route definitions
const rootRoute = createRootRoute({ component: RootLayout });

const splashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: SplashScreen,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegistrationPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: requireAuth,
  component: Dashboard,
});

const bankAccountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bank-account',
  beforeLoad: requireAuth,
  component: BankAccountAddPage,
});

const commissionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/commission',
  beforeLoad: requireAuth,
  component: MyCommissionPage,
});

const fundActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund-activity',
  beforeLoad: requireAuth,
  component: LiveFundActivityPage,
});

const withdrawalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal',
  beforeLoad: requireAuth,
  component: WithdrawalPage,
});

const activationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/activation',
  beforeLoad: requireAuth,
  component: ActivationPage,
});

const withdrawalHistoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal-history',
  beforeLoad: requireAuth,
  component: WithdrawalHistoryPage,
});

const helpSupportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/help-support',
  component: HelpSupportPage,
});

const routeTree = rootRoute.addChildren([
  splashRoute,
  loginRoute,
  registerRoute,
  dashboardRoute,
  bankAccountRoute,
  commissionRoute,
  fundActivityRoute,
  withdrawalRoute,
  activationRoute,
  withdrawalHistoryRoute,
  helpSupportRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
