import { lazy, Suspense } from "react"
import { createBrowserRouter } from "react-router"
import SiteLayout from "@/layouts/SiteLayout"
import Home from "@/pages/Home"
import NotFound from "@/pages/NotFound"
import RouteError from "@/components/route-error"

// Halaman selain beranda dimuat terpisah (code splitting) agar bundle awal kecil.
const Services = lazy(() => import("@/pages/Services"))
const Contact = lazy(() => import("@/pages/Contact"))
const About = lazy(() => import("@/pages/About"))
const Products = lazy(() => import("@/pages/Products"))
const ProjectList = lazy(() => import("@/pages/Projects").then((m) => ({ default: m.ProjectList })))
const ProjectDetail = lazy(() => import("@/pages/Projects").then((m) => ({ default: m.ProjectDetail })))
const BlogList = lazy(() => import("@/pages/Blog").then((m) => ({ default: m.BlogList })))
const BlogPost = lazy(() => import("@/pages/Blog").then((m) => ({ default: m.BlogPost })))
const Portal = lazy(() => import("@/pages/Portal"))

const AdminRoot = lazy(() => import("@/layouts/AdminRoot"))
const RequireAuth = lazy(() => import("@/lib/auth").then((m) => ({ default: m.RequireAuth })))
const RequireAccess = lazy(() => import("@/lib/auth").then((m) => ({ default: m.RequireAccess })))
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"))
const Login = lazy(() => import("@/pages/admin/Login"))
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"))
const Inquiries = lazy(() => import("@/pages/admin/Inquiries"))
const Crm = lazy(() => import("@/pages/admin/Crm"))
const Promo = lazy(() => import("@/pages/admin/Promo"))
const Clients = lazy(() => import("@/pages/admin/Clients"))
const ClientForm = lazy(() => import("@/pages/admin/ClientForm"))
const AdminProjects = lazy(() => import("@/pages/admin/Projects"))
const ProjectForm = lazy(() => import("@/pages/admin/ProjectForm"))
const AdminProjectDetail = lazy(() => import("@/pages/admin/ProjectDetail"))
const Invoices = lazy(() => import("@/pages/admin/Invoices"))
const InvoiceForm = lazy(() => import("@/pages/admin/InvoiceForm"))
const InvoicePrint = lazy(() => import("@/pages/admin/InvoicePrint"))
const Translations = lazy(() => import("@/pages/admin/Translations"))
const Settings = lazy(() => import("@/pages/admin/Settings"))
const Account = lazy(() => import("@/pages/admin/Account"))
const Users = lazy(() => import("@/pages/admin/Users"))
const UserForm = lazy(() => import("@/pages/admin/UserForm"))
const AdminProducts = lazy(() => import("@/pages/admin/Products"))
const ProductForm = lazy(() => import("@/pages/admin/ProductForm"))
const Portfolios = lazy(() => import("@/pages/admin/Portfolios"))
const PortfolioForm = lazy(() => import("@/pages/admin/PortfolioForm"))
const AdminStudio = lazy(() => import("@/pages/admin/Studio"))
const AdminPlanner = lazy(() => import("@/pages/admin/Planner"))
const AdminGameSites = lazy(() => import("@/pages/admin/GameSites"))
const LandingPages = lazy(() => import("@/pages/admin/LandingPages"))
const LandingEditor = lazy(() => import("@/pages/admin/LandingEditor"))
const LandingPage = lazy(() => import("@/pages/LandingPage"))

const Fallback = () => <div className="min-h-[60svh]" aria-busy="true" />
const s = (el) => <Suspense fallback={<Fallback />}>{el}</Suspense>
const izin = (module, el) => s(<RequireAccess module={module}>{el}</RequireAccess>)
const khususAdmin = (el) => s(<RequireAccess admin>{el}</RequireAccess>)

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: "layanan", element: s(<Services />) },
      { path: "kontak", element: s(<Contact />) },
      { path: "tentang", element: s(<About />) },
      { path: "produk", element: s(<Products />) },
      { path: "proyek", element: s(<ProjectList />) },
      { path: "proyek/:slug", element: s(<ProjectDetail />) },
      { path: "blog", element: s(<BlogList />) },
      { path: "blog/:slug", element: s(<BlogPost />) },
      { path: "*", element: <NotFound /> },
    ],
  },
  // Landing page dari builder: tanpa navbar dan footer situs
  { path: "p/:slug", element: s(<LandingPage />), errorElement: <RouteError /> },
  { path: "p/preview/:token", element: s(<LandingPage />), errorElement: <RouteError /> },
  { path: "portal/:token", element: s(<Portal />), errorElement: <RouteError /> },
  {
    path: "admin",
    element: s(<AdminRoot />),
    errorElement: <RouteError />,
    children: [
      { path: "login", element: s(<Login />) },
      // Editor memakai seluruh layar, jadi di luar AdminLayout
      {
        path: "pages/:id",
        element: s(
          <RequireAuth>
            <RequireAccess module="landing-pages">
              <LandingEditor />
            </RequireAccess>
          </RequireAuth>,
        ),
      },
      {
        element: s(
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>,
        ),
        children: [
          { index: true, element: s(<Dashboard />) },
          { path: "inquiries", element: izin("inquiries", <Inquiries />) },
          { path: "crm", element: izin("crm", <Crm />) },
          { path: "promo", element: izin("promo", <Promo />) },
          { path: "clients", element: izin("clients", <Clients />) },
          { path: "clients/new", element: izin("clients", <ClientForm key="new" />) },
          { path: "clients/:id/edit", element: izin("clients", <ClientForm />) },
          { path: "projects", element: izin("projects", <AdminProjects />) },
          { path: "projects/new", element: izin("projects", <ProjectForm key="new" />) },
          { path: "projects/:id", element: izin("projects", <AdminProjectDetail />) },
          { path: "projects/:id/edit", element: izin("projects", <ProjectForm />) },
          { path: "invoices", element: izin("invoices", <Invoices />) },
          { path: "invoices/new", element: izin("invoices", <InvoiceForm key="new" />) },
          { path: "invoices/:id/edit", element: izin("invoices", <InvoiceForm />) },
          { path: "invoices/:id/print", element: izin("invoices", <InvoicePrint />) },
          { path: "products", element: izin("products", <AdminProducts />) },
          { path: "products/new", element: izin("products", <ProductForm key="new" />) },
          { path: "products/:id/edit", element: izin("products", <ProductForm />) },
          { path: "portfolios", element: izin("portfolios", <Portfolios />) },
          { path: "portfolios/new", element: izin("portfolios", <PortfolioForm key="new" />) },
          { path: "portfolios/:id/edit", element: izin("portfolios", <PortfolioForm />) },
          { path: "studio", element: izin("studio", <AdminStudio />) },
          { path: "planner", element: izin("planner", <AdminPlanner />) },
          { path: "landing-pages", element: izin("game-sites", <AdminGameSites />) },
          { path: "pages", element: izin("landing-pages", <LandingPages />) },
          { path: "translations", element: izin("translations", <Translations />) },
          { path: "settings", element: izin("settings", <Settings />) },
          { path: "account", element: s(<Account />) },
          { path: "users", element: khususAdmin(<Users />) },
          { path: "users/new", element: khususAdmin(<UserForm key="new" />) },
          { path: "users/:id/edit", element: khususAdmin(<UserForm />) },
        ],
      },
    ],
  },
])
