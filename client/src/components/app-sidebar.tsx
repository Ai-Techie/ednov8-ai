import { Home, Users, BookOpen, CreditCard, BarChart3, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Edinov8Logo } from "./edinov8-logo";
import { PerplexityAttribution } from "./PerplexityAttribution";

const navItems = [
  { title: "Dashboard", href: "/admin", icon: BarChart3 },
  { title: "Students", href: "/admin/students", icon: Users },
  { title: "Curriculum", href: "/admin/curriculum", icon: BookOpen },
  { title: "Payments", href: "/admin/payments", icon: CreditCard },
];

const publicItems = [
  { title: "Landing Page", href: "/", icon: Home },
  { title: "Enroll", href: "/enroll", icon: FileText },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar data-testid="app-sidebar">
      <SidebarHeader className="p-4">
        <Link href="/admin" className="flex items-center gap-3">
          <Edinov8Logo size={36} />
          <div>
            <div className="font-semibold text-sm" data-testid="text-brand-name">Edinov8</div>
            <div className="text-xs text-muted-foreground">Mentorship Program</div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-active={location === item.href}
                  >
                    <Link href={item.href} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Public Pages</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {publicItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-active={location === item.href}
                  >
                    <Link href={item.href} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <PerplexityAttribution />
      </SidebarFooter>
    </Sidebar>
  );
}
