import { PatientChat } from "@/components/PatientChat";

export default async function ReferralDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-[family-name:var(--font-lora)]">
        Referral #{id}
      </h1>

      {/* Placeholder for the structured summary + raw encounter view — Feature 4 core content, not part of this assignment */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <p className="text-gray-500 text-sm">
          Structured patient summary — planned for a future version. Use the chat below to ask about this patient&apos;s recorded history.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-[family-name:var(--font-lora)] mb-2">
          Ask about this patient
        </h2>
        <PatientChat referralId={id} />
      </div>
    </div>
  );
}