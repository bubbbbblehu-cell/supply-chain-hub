'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { name: 'BI指挥中枢', path: '/' },
  { name: 'BOM配置', path: '/bom' },
  { name: '单据中心', path: '/orders' },
  { name: '甘特图排程', path: '/gantt' }
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold">供应链调度中枢</h1>
        <p className="text-xs text-gray-400 mt-1">Supply Chain Hub</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                className={`block px-4 py-3 rounded-lg transition-colors ${
                  pathname === item.path
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700 text-xs text-gray-400">
        Demo v0.1 · 2026年4月
      </div>
    </div>
  );
}
