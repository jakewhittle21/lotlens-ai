import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { InventoryProvider } from '@/context/InventoryContext';

export const metadata: Metadata = {
  title: 'LotLens AI',
  description: 'AI-powered inventory intelligence for car dealerships',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <InventoryProvider>
          <div className="app-shell">
            <Sidebar />
            <main className="main-content">{children}</main>
          </div>
        </InventoryProvider>
      </body>
    </html>
  );
}
