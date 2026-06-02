import React from 'react';
import { Navbar } from '../navbar/navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-4 max-w-[1400px] animate-fade-in">
        {children}
      </main>
    </div>
  );
};
