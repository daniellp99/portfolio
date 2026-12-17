import { NavBar } from "@/components/nav-bar";
import { getOwnerData } from "@/features/owner/owner-queries";

export default function ProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contactEmail = getOwnerData().email;

  return (
    <>
      <NavBar contactEmail={contactEmail}>{null}</NavBar>
      {children}
    </>
  );
}
