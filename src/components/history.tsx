import type { ReactNode } from "react";

/** Jobs and education. The home page and the resume both use these lines. */
export function Jobs() {
  return (
    <>
      <p>
        Full-Stack Software Engineer, <Together>May 2025 to now</Together>
      </p>
      <p>
        Node.js Developer (Internship), <Together>December 2024 to May 2025</Together>
      </p>
    </>
  );
}

export function Education() {
  return (
    <>
      <p>
        B.Tech in Computer Engineering, <Together>CGPA 8.60</Together>
      </p>
      <p>
        Silver Oak University, <Together>January 2021 to April 2025</Together>
      </p>
    </>
  );
}

/** Keeps dates on one line on a narrow phone. */
function Together({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}
