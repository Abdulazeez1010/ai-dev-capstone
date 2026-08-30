export default async function ReferralDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <h1 className="text-2xl font-[family-name:var(--font-lora)]">
      Referral #{id}
    </h1>
  );
}