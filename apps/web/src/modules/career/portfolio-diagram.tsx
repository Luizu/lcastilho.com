type DiagramName =
  | "freight"
  | "latency"
  | "history"
  | "search"
  | "migration"
  | "mentorship"
  | "deploy";
export function PortfolioDiagram({
  name,
  className,
}: {
  readonly name: DiagramName;
  readonly className?: string | undefined;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="0 0 480 174"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    >
      {name === "freight" && (
        <>
          <path
            opacity=".28"
            d="M30 44H175M30 87H175M30 130H175M312 87H453"
            strokeDasharray="3 6"
          />
          <path d="M60 44H165Q185 44 205 65T264 87H395M60 87H395M60 130H165Q185 130 205 109T264 87" />
          <path fill="var(--figure-bg)" d="m348 64 31-17 31 17v38l-31 17-31-17z" />
          <path d="m348 64 31 18 31-18m-31 18v37m-20-60 31 18v9" />
          <circle cx="60" cy="44" r="5" fill="currentColor" />
          <circle cx="60" cy="87" r="5" fill="currentColor" />
          <circle cx="60" cy="130" r="5" fill="currentColor" />
          <circle cx="280" cy="87" r="8" fill="currentColor" />
        </>
      )}
      {name === "latency" && (
        <>
          <path opacity=".28" d="M29 32v110h419M29 70h419M29 104h419M29 137h419" />
          <path
            opacity=".45"
            d="M31 116h33l13-29h34l14 19h56l17-46h54l26 53h43l23-32h37l31 35h36"
          />
          <path strokeWidth="2" d="M31 128h24l11-12h12l12 12h36l16-103h8l16 103h281" />
          <path strokeWidth="2" d="M143 25v111m-7-102 7-9 7 9" strokeDasharray="2 5" />
          <circle cx="143" cy="25" r="5" fill="currentColor" />
        </>
      )}
      {name === "history" && (
        <>
          <path d="M24 24h57v44H24zm0 82h57v44H24zm328-72h90v100h-90z" />
          <path
            opacity=".5"
            d="M35 36h34M35 47h30M35 58h19M35 118h33M35 129h27M35 140h15M369 53h55m-55 15h48m-48 15h51m-51 15h43m-43 15h55"
          />
          <path d="M81 46h86c52 0 43 41 98 41h87M81 128h86c52 0 43-41 98-41" />
          <circle cx="260" cy="87" r="7" fill="currentColor" />
          <circle cx="142" cy="46" r="4" />
          <circle cx="142" cy="128" r="4" />
        </>
      )}
      {name === "search" && (
        <>
          <circle cx="68" cy="75" r="28" />
          <path d="m88 97 28 28m4-38h77m55 0h139m-194-42 13 84m11-84 10 84m12-84 10 84" />
          <path opacity=".45" d="M140 57h302M140 115h302m-97-58 26 58m22-58 26 58" />
          <path d="m392 61 20 12v26l-20 12-20-12V73z" />
          <path d="m383 86 7 7 9-14" />
        </>
      )}
      {name === "migration" && (
        <>
          <path d="M32 48c0-25 89-25 89 0s-89 25-89 0v65c0 25 89 25 89 0V48M32 81c0 25 89 25 89 0" />
          <path d="M121 82h130m-14-9 14 9-14 9m24-48h76v78h-76zm114 0h76v78h-76zm-38 19h38m-38 30h38" />
          <path opacity=".55" d="M262 58h74m-74 17h74m-74 17h74m40-34h74m-74 17h74m-74 17h74" />
          <circle cx="186" cy="82" r="5" fill="currentColor" />
        </>
      )}
      {name === "mentorship" && (
        <>
          <path opacity=".45" d="M31 70v65h419m-319-65v65m106-65v65m106-65v65" />
          <path d="M31 108h98V84h105V59h106V35h110m-17-10 17 10-17 10" />
          <circle cx="129" cy="84" r="6" fill="currentColor" />
          <circle cx="234" cy="59" r="6" fill="currentColor" />
          <circle cx="340" cy="35" r="6" fill="currentColor" />
        </>
      )}
      {name === "deploy" && (
        <>
          <path d="M54 54h96v65H54zm142 0h96v65h-96zm142 0h96v65h-96zM150 87h46m96 0h46" />
          <path
            opacity=".5"
            d="M69 70h64m-64 12h48m-48 15h32m107-27h64m-64 12h48m-48 15h32m107-27h64m-64 12h48m-48 15h32"
          />
          <path d="M392 119v21H105v-21m-6 8 6-8 6 8" strokeDasharray="4 5" />
        </>
      )}
    </svg>
  );
}
