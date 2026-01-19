import React from 'react';
import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';

export default function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navigation />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <Outlet />
      </main>
      <footer className="py-8 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Final Year Project Management System. Built for excellence.
        </div>
      </footer>
    </div>
  );
}
