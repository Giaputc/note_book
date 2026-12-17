import './globals.css';

export const metadata = {
  title: 'NoteBook',
  description: 'Workspace, notebook, page notes app',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
