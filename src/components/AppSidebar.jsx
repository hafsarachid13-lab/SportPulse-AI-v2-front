import { Home, LogIn, UserPlus, LayoutDashboard, Newspaper, Archive, Search, UserCircle, Database, Users, Clock, FileText, BarChart3, Zap } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar, } from "@/components/ui/sidebar";
const mainNav = [
    { title: "Accueil", url: "/", icon: Home },
    { title: "Tableau de bord", url: "/dashboard", icon: LayoutDashboard },
    { title: "Revue de presse", url: "/revue", icon: Newspaper },
    { title: "Archives", url: "/archives", icon: Archive },
    { title: "Recherche", url: "/search", icon: Search },
    { title: "Statistiques", url: "/stats", icon: BarChart3 },
];
const adminNav = [
    { title: "Sources", url: "/admin/sources", icon: Database },
    { title: "Utilisateurs", url: "/admin/users", icon: Users },
    { title: "Planification", url: "/admin/scheduler", icon: Clock },
    { title: "Logs système", url: "/admin/logs", icon: FileText },
];
const userNav = [
    { title: "Profil", url: "/profile", icon: UserCircle },
    { title: "Connexion", url: "/login", icon: LogIn },
    { title: "Inscription", url: "/register", icon: UserPlus },
];
export function AppSidebar() {
    const { state } = useSidebar();
    const collapsed = state === "collapsed";
    const location = useLocation();
    const isActive = (path) => location.pathname === path;
    const renderGroup = (label, items) => (<SidebarGroup>
      {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest font-body">{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (<SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild>
                <NavLink to={item.url} end={item.url === "/"} className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors" activeClassName="bg-sidebar-accent text-sidebar-primary font-semibold">
                  <item.icon className="w-4 h-4 shrink-0"/>
                  {!collapsed && <span>{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>);
    return (<Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
            <Zap className="w-4 h-4 text-accent-foreground"/>
          </div>
          {!collapsed && (<div>
              <h1 className="font-heading text-sm font-bold text-sidebar-foreground">SportVeille</h1>
              <p className="text-[10px] text-sidebar-foreground/50 font-body">Agent IA — ISIC</p>
            </div>)}
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2">
        {renderGroup("Navigation", mainNav)}
        {renderGroup("Administration", adminNav)}
        {renderGroup("Compte", userNav)}
      </SidebarContent>
    </Sidebar>);
}
