import AuthShell from "@/components/auth/AuthShell";
import SetPasswordForm from "@/components/auth/SetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Reset your password" subtitle="Choose a new password for your account.">
      <SetPasswordForm buttonText="Reset password" />
    </AuthShell>
  );
}
