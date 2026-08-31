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
        <p className="text-[var(--color-muted)] text-sm">
          Patient summary and encounter history will render here (Feature 6
          summarizer output). Not yet wired up.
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