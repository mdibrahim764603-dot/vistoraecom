import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin — VISTORA SANITARYWARE',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
