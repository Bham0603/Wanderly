import "@fontsource/italiana/latin-400.css";
import "../desert.css";
import "../journeys.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/playfair-display/latin-600.css";
import "../style.css";
import "../discovery.css";
import "../home.css";
import "../pages.css";
import "../themes.css";

export const metadata = {
  title: "Wanderly — Explore India",
  icons: { icon: "/wanderly.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
