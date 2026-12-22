const rows = [
  ["Order number", "order_no", "reference"],
  ["Customer", "buyer_name", "ship_to"],
  ["Ready to pack", "PAID", "3"],
  ["On its way", "DISPATCHED", "5"],
];

/** Made-up field names and statuses, to show what the mapping has to solve. */
export function SampleMapping() {
  return (
    <table className="mt-6 w-full max-w-[40rem] border-2 border-ink text-left text-[0.9375rem] sm:text-base">
      <caption className="mb-3 text-left text-grey">
        Sample data, made up for this page: one meaning, two ways to say it.
      </caption>
      <thead>
        <tr className="bg-card">
          {["In one system", "Channel A says", "Channel B says"].map((head) => (
            <th key={head} scope="col" className="border-2 border-ink px-3 py-2 font-semibold">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([meaning, a, b]) => (
          <tr key={meaning}>
            <th scope="row" className="border-2 border-ink px-3 py-2 font-normal">
              {meaning}
            </th>
            <td className="border-2 border-ink px-3 py-2">{a}</td>
            <td className="border-2 border-ink px-3 py-2">{b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
