import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { colours, parcelRow, rowSize, svgUrl, type ParcelState } from "./parcel-art";
import { site } from "./site";

export const previewSize = { width: 1200, height: 630 };

/** The image tool can't read the width axis, so these are two fixed cuts. */
const fonts = join(process.cwd(), "src/assets/fonts");
const heavy = await readFile(join(fonts, "archivo-wide-heavy.ttf"));
const medium = await readFile(join(fonts, "archivo-medium.ttf"));

type Preview = {
  kicker: string;
  title: string;
  titleSize: number;
  parcels: ParcelState;
  ground: "white" | "blue";
  strip: "blue" | "ink";
};

/** The picture people see when a page is shared on LinkedIn or WhatsApp. */
export function previewImage({ kicker, title, titleSize, parcels, ground, strip }: Preview) {
  const row = svgUrl(parcelRow(parcels));
  const height = 118;
  const width = (rowSize.width / rowSize.height) * height;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: colours[ground],
          color: colours.ink,
          fontFamily: "Archivo",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "52px 60px 0" }}>
          <div style={{ fontSize: 30, fontWeight: 500 }}>{kicker}</div>
          <div
            style={{
              marginTop: 14,
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.015em",
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ display: "flex", height, width: 1200, overflow: "hidden", marginBottom: -3 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={row} width={width} height={height} />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={row} width={width} height={height} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 92,
            padding: "0 60px",
            background: colours[strip],
            color: strip === "ink" ? colours.white : colours.ink,
            fontSize: 38,
            fontWeight: 700,
          }}
        >
          {site.name}
        </div>
      </div>
    ),
    {
      ...previewSize,
      fonts: [
        { name: "Archivo", data: heavy, weight: 700, style: "normal" },
        { name: "Archivo", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
