"use client";

export default function ReferralError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <p className="text-gray-900 font-medium">Couldn&apos;t load this referral.</p>
      <p className="text-gray-500 text-sm max-w-sm">{error.message || "Something went wrong."}</p>
      <button onClick={() => reset()} className="bg-blue-900 text-white px-4 py-2 rounded-md text-sm">
        Try again
      </button>
    </div>
  );
}