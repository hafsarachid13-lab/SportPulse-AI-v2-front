import { AppLayout } from "@/components/AppLayout";
import { UserCircle, Mail, Shield, Calendar } from "lucide-react";
export default function ProfilePage() {
    return (<AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-heading font-bold">Mon profil</h1>

        <div className="bg-card rounded-lg shadow-card border border-border p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full gradient-accent flex items-center justify-center">
              <UserCircle className="w-8 h-8 text-accent-foreground"/>
            </div>
            <div>
              <h2 className="text-lg font-heading font-bold">Ahmed Benali</h2>
              <p className="text-sm text-muted-foreground">Administrateur</p>
            </div>
          </div>

          <div className="space-y-4">
            {[
            { icon: Mail, label: "Email", value: "ahmed@isic.ma" },
            { icon: Shield, label: "Rôle", value: "Admin" },
            { icon: Calendar, label: "Dernière connexion", value: "16 avril 2026 — 09:30" },
        ].map(item => (<div key={item.label} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
                <item.icon className="w-4 h-4 text-muted-foreground"/>
                <span className="text-sm text-muted-foreground w-40">{item.label}</span>
                <span className="text-sm font-medium">{item.value}</span>
              </div>))}
          </div>
        </div>

        <div className="bg-card rounded-lg shadow-card border border-border p-6">
          <h3 className="font-heading font-bold mb-3">Préférences de veille</h3>
          <div className="flex flex-wrap gap-2">
            {["Football", "Tennis", "Basketball"].map(s => (<span key={s} className="bg-accent/10 text-accent px-3 py-1.5 rounded-full text-xs font-semibold">{s}</span>))}
          </div>
        </div>
      </div>
    </AppLayout>);
}
