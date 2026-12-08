export const metadata = {
  title: 'MESGo API Server (Next.js)',
  description: 'Backend API untuk platform e-commerce MESGo'
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: 'Inter, system-ui, sans-serif', background: '#F8F9FB', color: '#0F1729', margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
