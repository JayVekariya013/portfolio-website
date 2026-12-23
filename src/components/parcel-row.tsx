import { parcelRow, svgUrl, type ParcelState } from "@/lib/parcel-art";

/** Parcels standing on whatever comes below. Decoration, so it has no text. */
export function ParcelRow({ state }: { state: ParcelState }) {
  return (
    <div
      aria-hidden="true"
      className="-mb-[3px] h-14 bg-bottom-left bg-repeat-x sm:h-21 short:h-17 print:hidden"
      style={{
        backgroundImage: `url("${svgUrl(parcelRow(state))}")`,
        backgroundSize: "auto 100%",
      }}
    />
  );
}
