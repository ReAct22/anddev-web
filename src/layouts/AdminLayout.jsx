import { NavLink, Outlet, useLocation, useNavigate } from "react-router"
import { LayoutDashboard, Inbox, Users, FolderKanban, Receipt, Settings, LogOut, ExternalLink, ChevronsUpDown } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LogoMark } from "@/components/brand"
import { ThemeToggle } from "@/components/site/chrome"
import { useAuth } from "@/lib/auth"
import { USE_MOCK } from "@/lib/api"
import { initials } from "@/lib/format"

const MENU = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/inquiries", label: "Inquiry", icon: Inbox },
  { to: "/admin/clients", label: "Klien", icon: Users },
  { to: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { to: "/admin/invoices", label: "Invoice", icon: Receipt },
  { to: "/admin/settings", label: "Pengaturan", icon: Settings },
]

function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg">
          <Avatar className="size-8">
            <AvatarFallback>{initials(user?.name)}</AvatarFallback>
          </Avatar>
          <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user?.name}</span>
            <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
          </span>
          <ChevronsUpDown className="ml-auto size-4" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-56">
        <DropdownMenuLabel>Akun</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => navigate("/admin/settings")}>
          <Settings /> Pengaturan
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/" target="_blank" rel="noopener">
            <ExternalLink /> Lihat website
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={async () => {
            await logout()
            navigate("/admin/login")
          }}
        >
          <LogOut /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function AdminLayout() {
  const { pathname } = useLocation()
  const current = [...MENU].reverse().find((m) => (m.end ? pathname === m.to : pathname.startsWith(m.to)))
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild>
                  <NavLink to="/admin">
                    <LogoMark className="size-8" />
                    <span className="grid text-left leading-tight">
                      <span className="font-heading font-bold">AndDev</span>
                      <span className="text-xs text-muted-foreground">Panel admin</span>
                    </span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {MENU.map((m) => (
                    <SidebarMenuItem key={m.to}>
                      <SidebarMenuButton asChild isActive={current?.to === m.to} tooltip={m.label}>
                        <NavLink to={m.to} end={m.end}>
                          <m.icon />
                          <span>{m.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <UserMenu />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mx-1 h-5" />
            <span className="text-sm font-medium">{current?.label}</span>
            <div className="ml-auto flex items-center gap-2">
              {USE_MOCK && (
                <Badge
                  variant="outline"
                  className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  title="VITE_API_URL belum diisi. Data disimpan di localStorage browser ini."
                >
                  Mode demo (mock)
                </Badge>
              )}
              <ThemeToggle />
            </div>
          </header>
          <main id="main" className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
