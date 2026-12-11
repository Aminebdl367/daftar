// Parents' private pages: never listed by search engines.
export const metadata = {
  title: "Suivi · متابعة",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function ParentLayout({ children }) {
  return children;
}
