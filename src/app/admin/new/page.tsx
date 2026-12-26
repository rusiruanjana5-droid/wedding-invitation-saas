import Link from "next/link";
import InvitationForm from "../InvitationForm";

export default function NewInvitationPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/admin"
        className="mb-4 inline-block text-sm text-indigo-600 hover:underline"
      >
        ← Back to Invitations
      </Link>
      <h1 className="mb-2 text-2xl font-bold text-slate-900">New Invitation</h1>
      <p className="mb-8 text-sm text-slate-500">
        Fill in the details below. You can preview the invitation once saved.
      </p>
      <InvitationForm />
    </div>
  );
}
