import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delete your account",
  alternates: {
    canonical: "https://sanatan.shivam.click/delete-account",
    languages: {
      hi: "https://sanatan.shivam.click/delete-account/hi",
      en: "https://sanatan.shivam.click/delete-account",
    },
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
