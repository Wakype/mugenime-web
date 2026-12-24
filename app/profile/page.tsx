import type { Metadata } from "next";
import ProfileForm from "@/components/account/profileForm";
import PageHeader from "@/components/pageHeader";

export const metadata: Metadata = {
  title: "Pengaturan Profil - Mugenime",
  description: "Atur nama dan foto profil akun Mugenime-mu.",
  robots: { index: false },
};

export default function ProfilePage() {
  return (
    <div className="shell">
      <PageHeader title="Pengaturan profil" />
      <ProfileForm />
    </div>
  );
}
