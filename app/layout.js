import "./globals.css";

export const metadata = {
  title: "FlowDesk MVP",
  description: "Client work, projects, and tasks in one place.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
