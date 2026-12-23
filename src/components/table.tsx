type Props = { caption: string; head: string[]; rows: string[][] };

/** A small table. The first column names each row. */
export function Table({ caption, head, rows }: Props) {
  return (
    <table className="mt-6 w-full max-w-[40rem] border-2 border-ink text-left text-[0.9375rem] sm:text-base">
      <caption className="mb-3 text-left text-grey">{caption}</caption>
      <thead>
        <tr className="bg-card">
          {head.map((title) => (
            <th key={title} scope="col" className="border-2 border-ink px-3 py-2 font-semibold">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row" className="border-2 border-ink px-3 py-2 font-normal">
              {name}
            </th>
            {cells.map((cell) => (
              <td key={cell} className="border-2 border-ink px-3 py-2">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
