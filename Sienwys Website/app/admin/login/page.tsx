import { LoginForm } from "@/components/LoginForm";

export const metadata = { title: "Admin Login" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#101214] px-5 text-white">
      <LoginForm />
    </main>
  );
}
