import AuthShell from "@/components/auth/AuthShell";
import SetPasswordForm from "@/components/auth/SetPasswordForm";

export default function SetPasswordPage() {
  return (
    <AuthShell title="Set your password" subtitle="Welcome to Happy Paws! Choose a password to activate your account.">
      <SetPasswordForm buttonText="Save password" />
    </AuthShell>
  );
}
